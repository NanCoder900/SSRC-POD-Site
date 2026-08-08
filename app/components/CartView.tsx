/**
 * CartView — the actual cart contents (items list + summary), extracted so
 * it can be rendered both on the standalone /cart page and inside the
 * account page's "Cart" tab without duplicating markup.
 *
 * All fetcher.Form elements explicitly target action="/cart" so they work
 * correctly no matter which route this component is rendered from — a form
 * with no `action` submits to whatever route it's currently mounted in,
 * and only /cart's `action` function knows how to handle these intents.
 */

import { Link, useFetcher } from "react-router";
import "~/styling/Store.css"

type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  selectedSize?: string | null;
  sku?: string | null;
  imageUrl?: string | null;
};

type Cart = { items: CartItem[] };

export default function CartView({ cart, total }: { cart: Cart; total: number }) {
  const fetcher = useFetcher();

  if (cart.items.length === 0) {
    return (
      <div className="cart-empty">
        <h1>Your cart is empty</h1>
        <p>Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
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
              <fetcher.Form method="post" action="/cart">
                <input type="hidden" name="intent" value="update_qty" />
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

              <fetcher.Form method="post" action="/cart">
                <input type="hidden" name="intent" value="remove" />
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

        <fetcher.Form method="post" action="/cart">
          <input type="hidden" name="intent" value="checkout" />
          <button type="submit" className="checkout-btn">
            Proceed to Checkout
          </button>
        </fetcher.Form>

        <fetcher.Form method="post" action="/cart" className="clear-cart-form">
          <input type="hidden" name="intent" value="clear" />
          <button type="submit" className="clear-cart-btn">Clear Cart</button>
        </fetcher.Form>
      </div>
    </div>
  );
}