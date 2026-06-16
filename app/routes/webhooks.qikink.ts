import type { ActionFunctionArgs } from "react-router";
import { prisma } from "~/lib/db.server";
import {
  verifyQikinkWebhook,
  type QikinkWebhookEvent,
} from "../services/qikink.server";

// ─── Block non-POST ───────────────────────────────────────────────────────────

export function loader() {
  return new Response("Method Not Allowed", { status: 405 });
}

// ─── Webhook handler ──────────────────────────────────────────────────────────

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  // Read raw body before any parsing — required for signature verification
  const rawBody = await request.text();

  // Confirm exact header name from your Qikink dashboard
  const signature = request.headers.get("x-qikink-signature") ?? "";

  if (!verifyQikinkWebhook(rawBody, signature)) {
    console.warn("[qikink webhook] Invalid signature — rejected");
    return new Response("Unauthorized", { status: 401 });
  }

  let event: QikinkWebhookEvent;
  try {
    event = JSON.parse(rawBody) as QikinkWebhookEvent;
  } catch {
    return new Response("Bad Request: invalid JSON", { status: 400 });
  }

  console.log(`[qikink webhook] ${event.event}`, {
    order_id: event.order_id,
    reference_id: event.reference_id,
  });

  try {
    await handleEvent(event);
  } catch (err) {
    console.error("[qikink webhook] Handler error:", err);
    // Return 200 anyway — prevents Qikink retrying a valid event that hit
    // a transient DB error. Add a job queue here if you need guarantees.
  }

  return new Response("OK", { status: 200 });
}

// ─── Event router ─────────────────────────────────────────────────────────────

async function handleEvent(event: QikinkWebhookEvent) {
  // reference_id is the order ID you passed in createQikinkOrder()
  const order = await prisma.order.findUnique({
    where: { id: event.reference_id },
  });

  if (!order) {
    // Could be a test ping from Qikink — safe to ignore
    console.warn(`[qikink webhook] No order found for reference_id: ${event.reference_id}`);
    return;
  }

  switch (event.event) {
    case "order.shipped":
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "shipped",
          trackingNumber: event.tracking_number ?? null,
          courier: event.courier ?? null,
          shippedAt: new Date(event.timestamp),
        },
      });
      // TODO: send shipping email/SMS to customer
      break;

    case "order.delivered":
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "delivered",
          deliveredAt: new Date(event.timestamp),
        },
      });
      // TODO: send delivery confirmation + review request
      break;

    case "order.cancelled":
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "cancelled" },
      });
      // TODO: trigger Cashfree refund if payment was captured
      break;

    case "order.returned":
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "returned" },
      });
      // TODO: notify customer, decide on refund or reship
      break;

    default:
      console.log(`[qikink webhook] Unhandled event: ${event.event}`);
  }
}