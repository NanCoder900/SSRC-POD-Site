/**
 * /cart — Shopping cart.
 * Cart state lives in a signed cookie — no DB writes for cart operations.
 * The only DB write happens at checkout when a VarYar bill is created.
 */

import { useLoaderData, Link, useFetcher } from "react-router";
import { data, redirect } from "react-router";
import {
  getSession, commitSession, getCart, setCart,
  removeFromCart, updateQty, cartTotal, cartCount,
} from "~/lib/cart.server";
import type { Route } from "./+types/cart";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";

export function meta() {
  return [{ title: "Cart — ভদ্রলোক" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await getSession(request.headers.get("Cookie"));
  const cart    = getCart(session);
  return { cart, total: cartTotal(cart), count: cartCount(cart) };
}

export async function action({ request }: Route.ActionArgs) {
  const session  = await getSession(request.headers.get("Cookie"));
  const cart     = getCart(session);
  const formData = await request.formData();
  const intent   = formData.get("intent");

  let updated = cart;

  const selectedSize = (formData.get("selectedSize") as string | null) || null;

  if (intent === "remove") {
    updated = removeFromCart(cart, String(formData.get("productId")), selectedSize);
  } else if (intent === "update_qty") {
    updated = updateQty(
      cart,
      String(formData.get("productId")),
      Number(formData.get("quantity")),
      selectedSize,
    );
  } else if (intent === "clear") {
    updated = { items: [] };
  } else if (intent === "checkout") {
    if (cart.items.length === 0) {
      return data({ error: "Cart is empty" }, { status: 400 });
    }
    return redirect("/checkout", {
      headers: { "Set-Cookie": await commitSession(session) },
    });
  }

  setCart(session, updated);
  return data(
    { ok: true, count: cartCount(updated) },
    { headers: { "Set-Cookie": await commitSession(session) } },
  );
}

export default function CartPage() {
  const { cart, total } = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  if (cart.items.length === 0) {
    return (
      <>
        <NavBar />
        <main className="cart-page">
          <div className="cart-empty">
            <h1>Your cart is empty</h1>
            <p>Looks like you haven't added anything yet.</p>
            <Link to="/shop" className="btn-primary">Browse Products</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <NavBar />
      <main className="cart-page">
        <h1 className="cart-title">Your Cart</h1>

        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => (
              <div className="cart-item" key={`${item.productId}-${item.selectedSize ?? ""}`}>
                <div className="cart-item-image">
                  <img
                    src={item.imageUrl ?? "https://placehold.co/100x100"}
                    alt={item.name}
                  />
                </div>

                <div className="cart-item-info">
                  <Link to={`/product/${item.slug}`} className="cart-item-name">
                    {item.name}
                  </Link>
                  {item.selectedSize && <p className="cart-item-size">Size: {item.selectedSize}</p>}
                  {item.sku && <p className="cart-item-sku">SKU: {item.sku}</p>}
                  <p className="cart-item-price">₹{item.price} each</p>
                </div>

                <div className="cart-item-controls">
                  <fetcher.Form method="post">
                    <input type="hidden" name="intent"    value="update_qty" />
                    <input type="hidden" name="productId" value={item.productId} />
                    <input type="hidden" name="selectedSize" value={item.selectedSize ?? ""} />
                    <input
                      type="number"
                      name="quantity"
                      min={1}
                      defaultValue={item.quantity}
                      className="cart-qty-input"
                      onChange={(e) => {
                        const f = e.target.form;
                        if (f) fetcher.submit(f);
                      }}
                    />
                  </fetcher.Form>

                  <fetcher.Form method="post">
                    <input type="hidden" name="intent"    value="remove" />
                    <input type="hidden" name="productId" value={item.productId} />
                    <input type="hidden" name="selectedSize" value={item.selectedSize ?? ""} />
                    <button type="submit" className="cart-remove-btn" aria-label="Remove">✕</button>
                  </fetcher.Form>
                </div>

                <div className="cart-item-subtotal">
                  ₹{item.price * item.quantity}
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className="summary-note">Calculated at checkout</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>₹{total}</span>
            </div>

            <fetcher.Form method="post">
              <input type="hidden" name="intent" value="checkout" />
              <button type="submit" className="checkout-btn">
                Proceed to Checkout
              </button>
            </fetcher.Form>

            <fetcher.Form method="post" className="clear-cart-form">
              <input type="hidden" name="intent" value="clear" />
              <button type="submit" className="clear-cart-btn">Clear Cart</button>
            </fetcher.Form>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
