import { data } from "react-router";
import { createHmac, timingSafeEqual } from "crypto";

const CASHFREE_WEBHOOK_SECRET = process.env.CASHFREE_WEBHOOK_SECRET ?? "";



function getSignature(request: Request): string | null {
  return (
    request.headers.get("x-webhook-signature") ||
    request.headers.get("x-cf-webhook-signature") ||
    request.headers.get("signature")
  );
}

function verifyCashfreeSignature(payload: string, signature: string | null): boolean {
  if (!CASHFREE_WEBHOOK_SECRET || !signature) {
    return false;
  }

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
  return data(
    { error: "Method not allowed" },
    { status: 405 }
  );
};

export async function action({ request }: { request: Request }) {
  const payloadText = await request.text();
  const signature = getSignature(request);

  if (!verifyCashfreeSignature(payloadText, signature)) {
    return data({ error: "Invalid webhook signature" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(payloadText);
  } catch {
    return data({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType =
    typeof payload === "object" && payload !== null && "event" in payload
      ? (payload as { event: string }).event
      : "unknown";

  console.info("Cashfree webhook received", { event: eventType, payload });

  // Handle known Cashfree events here.
  // Example: payment.success, refund.initiated, etc.

  return data({ status: "received" });
};
