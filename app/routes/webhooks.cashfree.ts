/**
 * POST /api/cashfree-webhook
 *
 * Handles Cashfree payment events and keeps VarYar Ecommerce bills in sync.
 *
 * On payment.success → update VarYar bill to paid + update local Order
 * On payment.failed  → update VarYar bill to failed
 * On refund.success  → update VarYar bill to refunded
 */

import { data } from "react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { prisma } from "~/lib/db.server";

const vy = new VyEssentials();
const CASHFREE_WEBHOOK_SECRET = process.env.CASHFREE_WEBHOOK_SECRET ?? "";

function getSignature(request: Request): string | null {
  return (
    request.headers.get("x-webhook-signature") ||
    request.headers.get("x-cf-webhook-signature") ||
    request.headers.get("signature")
  );
}

function verifyCashfreeSignature(payload: string, signature: string | null): boolean {
  if (!CASHFREE_WEBHOOK_SECRET || !signature) return false;
  const expected = createHmac("sha256", CASHFREE_WEBHOOK_SECRET)
    .update(payload, "utf8")
    .digest("hex");
  try {
    return timingSafeEqual(Buffer.from(signature, "utf8"), Buffer.from(expected, "utf8"));
  } catch {
    return false;
  }
}

export async function loader() {
  return data({ error: "Method not allowed" }, { status: 405 });
}

export async function action({ request }: { request: Request }) {
  const payloadText = await request.text();
  const signature = getSignature(request);

  if (!verifyCashfreeSignature(payloadText, signature)) {
    return data({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(payloadText);
  } catch {
    return data({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = String(payload.event ?? payload.type ?? "unknown");

  // Cashfree embeds order_id in data.order.order_id
  const orderId =
    (payload.data as Record<string, unknown>)?.["order"]
      ? ((payload.data as Record<string, Record<string, unknown>>)["order"]["order_id"] as string)
      : (payload.order_id as string | undefined);

  console.info("[cashfree-webhook]", { event: eventType, orderId });

  if (orderId) {
    let paymentStatus: "paid" | "failed" | "refunded" | "pending" | undefined;
    let orderStatus: "confirmed" | "cancelled" | undefined;

    if (eventType === "PAYMENT_SUCCESS" || eventType === "payment.success") {
      paymentStatus = "paid";
      orderStatus = "confirmed";
    } else if (eventType === "PAYMENT_FAILED" || eventType === "payment.failed") {
      paymentStatus = "failed";
      orderStatus = "cancelled";
    } else if (eventType === "REFUND_SUCCESS" || eventType === "refund.success") {
      paymentStatus = "refunded";
    }

    if (paymentStatus) {
      const cfPaymentId = String(
        (payload.data as Record<string, Record<string, unknown>>)?.["payment"]?.["cf_payment_id"] ?? orderId,
      );

      // 1. Update local order
      try {
        await prisma.order.updateMany({
          where: { id: orderId },
          data: {
            status: orderStatus ?? "pending",
            paidAt: paymentStatus === "paid" ? new Date() : undefined,
            cashfreeOrderId: cfPaymentId,
          },
        });
      } catch (e) {
        console.error("[cashfree-webhook] local order update failed:", e);
      }

      // 2. Look up vyBillId and sync VarYar bill status
      try {
        const order = await prisma.order.findUnique({
          where: { id: orderId },
          select: { vyBillId: true },
        });
        if (order?.vyBillId) {
          await vy.updateBillStatus({
            bill_id: order.vyBillId,
            payment_status: paymentStatus,
            ...(orderStatus ? { order_status: orderStatus } : {}),
          });
          console.info("[cashfree-webhook] VarYar bill updated:", order.vyBillId, paymentStatus);
        } else {
          console.warn("[cashfree-webhook] No vyBillId found for order:", orderId);
        }
      } catch (e) {
        console.error("[cashfree-webhook] VarYar bill update failed:", e);
      }
    }
  }

  return data({ received: true });
}