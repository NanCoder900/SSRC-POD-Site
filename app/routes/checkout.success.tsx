/**
 * /checkout/success — Post-payment confirmation page.
 * Cashfree redirects here after payment. We update the VarYar bill status.
 */

import { useLoaderData, Link } from "react-router";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { prisma } from "~/lib/db.server";
import { sendTelemetry, parseUA, resolveSessionId } from "~/lib/telemetry.server";
import type { Route } from "./+types/checkout.success";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";

const vy = new VyEssentials();

export function meta() {
  return [{ title: "Order Confirmed — ভদ্রলোক" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const orderId = url.searchParams.get("order_id");
  const vyBillId = url.searchParams.get("vy_bill");

  if (vyBillId && orderId) {
    // Update VarYar bill to paid (fire and forget is fine here too)
    vy.updateBillStatus({
      bill_id: vyBillId,
      payment_status: "paid",
      order_status: "confirmed",
    }).catch((e) => console.error("[success] VarYar bill update failed:", e));

    // Update local order
    if (orderId) {
      prisma.order.updateMany({
        where: { id: orderId },
        data: { status: "confirmed", paidAt: new Date() },
      }).catch((e) => console.error("[success] Local order update failed:", e));
    }

    sendTelemetry({
      event_type: "purchase",
      anon_session_id: resolveSessionId(request),
      page_path: "/checkout/success",
      page_title: "Order Confirmed — ভদ্রলোক",
      ...parseUA(request.headers.get("user-agent") ?? ""),
    });
  }

  return { orderId, vyBillId };
}

export default function CheckoutSuccess() {
  const { orderId } = useLoaderData<typeof loader>();

  return (
    <>
      <NavBar />
      <main className="success-page">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h1>Order Confirmed!</h1>
          <p>Thank you for your purchase. Your order has been placed successfully.</p>
          {orderId && (
            <p className="order-ref">Order Reference: <strong>{orderId}</strong></p>
          )}
          <p className="success-note">
            You'll receive a confirmation email shortly. Your custom print will be prepared and shipped within 3–5 business days.
          </p>
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}