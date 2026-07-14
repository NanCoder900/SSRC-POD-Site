/**
 * /checkout — Collect address, create VarYar bill, initiate Cashfree payment.
 *
 * On submit:
 *   1. Read cart from cookie
 *   2. POST /api/inbound/bills on VarYar Ecommerce  ← ONLY write to VarYar
 *   3. Create Cashfree order for payment
 *   4. Save Order to local Prisma DB (for Qikink fulfilment tracking)
 *   5. Redirect to Cashfree payment page
 */

import { useLoaderData, useFetcher, Link } from "react-router";
import { data, redirect } from "react-router";
import { getSession, getCart, cartTotal } from "~/lib/cart.server";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { sendTelemetry, parseUA, resolveSessionId } from "~/lib/telemetry.server";
import { prisma } from "~/lib/db.server";
import type { Route } from "./+types/checkout";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";

const vy = new VyEssentials();

export function meta() {
  return [{ title: "Checkout — ভদ্রলোক" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request.headers.get("Cookie"));
  const cart = getCart(session);
  if (cart.items.length === 0) throw redirect("/cart");
  // Fire checkout_start telemetry
  const ua = request.headers.get("user-agent") ?? "";
  sendTelemetry({
    event_type: "checkout_start",
    anon_session_id: resolveSessionId(request),
    page_path: "/checkout",
    page_title: "Checkout — ভদ্রলোক",
    ...parseUA(ua),
  });

  return { cart, total: cartTotal(cart) };
}

export async function action({ request }: Route.ActionArgs) {
  const session = await getSession(request.headers.get("Cookie"));
  const cart = getCart(session);

  if (cart.items.length === 0) {
    return data({ error: "Cart is empty" }, { status: 400 });
  }

  const formData = await request.formData();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const addressLine1 = String(formData.get("addressLine1") ?? "").trim();
  const addressLine2 = String(formData.get("addressLine2") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const pincode = String(formData.get("pincode") ?? "").trim();

  if (!name || !email || !phone || !addressLine1 || !city || !state || !pincode) {
    return data({ error: "All required fields must be filled." }, { status: 422 });
  }

  const total = cartTotal(cart);
  const clientId = `pod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // ── 1. Create VarYar bill ─────────────────────────────────────────────────
  let vyBillId: string;
  try {
    const billResult = await vy.createBill({
      client_order_id: clientId,
      total_amount: total,
      subtotal: total,
      currency: "INR",
      payment_status: "pending",
      order_status: "placed",
      payment_method: "cashfree",
      line_items: cart.items.map((item) => ({
        product_id: item.productId,
        sku: item.selectedSize ? `${item.sku ?? item.productId}-${item.selectedSize}` : item.sku ?? undefined,
        name: item.selectedSize ? `${item.name} (Size: ${item.selectedSize})` : item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
        currency: item.currency,
      })),
      meta: {
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        shipping_city: city,
        shipping_state: state,
        source: "pod_site",
      },
    });
    vyBillId = billResult.bill_id;
  } catch (err) {
    console.error("[checkout] VarYar bill creation failed:", err);
    return data({ error: "Could not record your order. Please try again." }, { status: 502 });
  }

  // ── 2. Save Order to local DB for Qikink fulfillment tracking ────────────
  let localOrderId: string;
  try {
    const order = await prisma.order.create({
      data: {
        id: clientId,
        email,
        customerName: name,
        customerPhone: phone,
        addressLine1,
        addressLine2: addressLine2 || null,
        city,
        state,
        countryCode: "IN",
        pincode,
        total,
        status: "pending",
        paymentMethod: "cashfree",
        vyBillId,
        items: {
          create: cart.items.map((item) => ({
            // Size is encoded into the fulfillment SKU (e.g. "TEE001-M") since
            // that's what Qikink needs to print/ship the correct size.
            qikinkSku: item.selectedSize ? `${item.sku ?? "N/A"}-${item.selectedSize}` : item.sku ?? "N/A",
            quantity: item.quantity,
            price: item.price,
            productId: item.productId,
          })),
        },
      },
    });
    localOrderId = order.id;
  } catch (err) {
    console.error("[checkout] Local order creation failed:", err);
    // Non-fatal — VarYar bill was created; we can still proceed to payment.
    // Log it and continue. The Cashfree webhook will retry later.
    localOrderId = clientId;
  }

  // ── 3. Telemetry ──────────────────────────────────────────────────────────
  sendTelemetry({
    event_type: "purchase",
    anon_session_id: resolveSessionId(request),
    page_path: "/checkout",
    page_title: "Checkout — ভদ্রলোক",
    ...parseUA(request.headers.get("user-agent") ?? ""),
  });

  // ── 4. Initiate Cashfree payment ─────────────────────────────────────────
  // Cashfree order creation — import lazily so missing keys don't crash the loader
  try {
    const { Cashfree } = await import("cashfree-pg");
    const cfEnv = process.env.CASHFREE_ENV ?? "sandbox";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (Cashfree as any).XClientId = process.env.CASHFREE_APP_ID!;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (Cashfree as any).XClientSecret = process.env.CASHFREE_SECRET_KEY!;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (Cashfree as any).XEnvironment = cfEnv === "production"
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (Cashfree as any).Environment?.PRODUCTION
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      : (Cashfree as any).Environment?.SANDBOX;

    const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cfRes = await (Cashfree as any).PGCreateOrder("2023-08-01", {
      order_id: localOrderId,
      order_amount: total,
      order_currency: "INR",
      customer_details: {
        customer_id: email.replace(/[^a-z0-9]/gi, "_").slice(0, 50),
        customer_email: email,
        customer_phone: phone,
        customer_name: name,
      },
      order_meta: {
        return_url: `${siteUrl}/checkout/success?order_id=${localOrderId}&vy_bill=${vyBillId}`,
        notify_url: `${siteUrl}/api/cashfree-webhook`,
      },
    });

    const paymentSessionId = cfRes?.data?.payment_session_id;
    if (!paymentSessionId) throw new Error("No payment_session_id from Cashfree");

    const { destroySession } = await import("~/lib/cart.server");
    const destroyCookie = await destroySession(session);
    return redirect(
      `https://payments${cfEnv === "production" ? "" : "-test"}.cashfree.com/order/#${paymentSessionId}`,
      { headers: { "Set-Cookie": destroyCookie } },
    );
  } catch (err) {
    console.error("[checkout] Cashfree order creation failed:", err);
    return data({
      error: "Payment gateway error. Your order reference is " + localOrderId + ". Please contact support.",
      orderId: localOrderId,
      vyBillId,
    }, { status: 502 });
  }
}

export default function CheckoutPage() {
  const { cart, total } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const isSubmitting = fetcher.state !== "idle";
  const err = fetcher.data && "error" in fetcher.data ? fetcher.data.error : null;

  return (
    <>
      <NavBar />
      <main className="checkout-page">
        <h1 className="checkout-title">Checkout</h1>

        <div className="checkout-layout">
          {/* Shipping form */}
          <fetcher.Form method="post" className="checkout-form">
            <h2>Shipping Details</h2>

            {err && <div className="checkout-error">{err}</div>}

            <div className="form-row">
              <label>Full Name *
                <input name="name" type="text" required placeholder="Rahul Das" />
              </label>
            </div>

            <div className="form-row two-col">
              <label>Email *
                <input name="email" type="email" required placeholder="rahul@email.com" />
              </label>
              <label>Phone *
                <input name="phone" type="tel" required placeholder="9876543210" />
              </label>
            </div>

            <div className="form-row">
              <label>Address Line 1 *
                <input name="addressLine1" type="text" required placeholder="123, Park Street" />
              </label>
            </div>

            <div className="form-row">
              <label>Address Line 2
                <input name="addressLine2" type="text" placeholder="Flat / Floor (optional)" />
              </label>
            </div>

            <div className="form-row two-col">
              <label>City *
                <input name="city" type="text" required placeholder="Kolkata" />
              </label>
              <label>State *
                <input name="state" type="text" required placeholder="West Bengal" />
              </label>
            </div>

            <div className="form-row">
              <label>PIN Code *
                <input name="pincode" type="text" required placeholder="700001" maxLength={6} />
              </label>
            </div>

            <button type="submit" className="pay-btn" disabled={isSubmitting}>
              {isSubmitting ? "Processing…" : `Pay ₹${total} via Cashfree`}
            </button>

            <p className="checkout-note">
              By placing this order you agree to our terms. Payments secured by Cashfree.
            </p>
          </fetcher.Form>

          {/* Order summary */}
          <div className="checkout-summary">
            <h2>Order Summary</h2>
            {cart.items.map((item) => (
              <div className="checkout-item" key={`${item.productId}-${item.selectedSize ?? ""}`}>
                <img
                  src={item.imageUrl ?? "https://placehold.co/60x60"}
                  alt={item.name}
                  className="checkout-item-img"
                />
                <div className="checkout-item-info">
                  <p className="checkout-item-name">{item.name}</p>
                  {item.selectedSize && <p className="checkout-item-size">Size: {item.selectedSize}</p>}
                  <p className="checkout-item-qty">Qty: {item.quantity}</p>
                </div>
                <span className="checkout-item-price">₹{item.price * item.quantity}</span>
              </div>
            ))}
            <div className="checkout-total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>
            <Link to="/cart" className="edit-cart-link">← Edit Cart</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}