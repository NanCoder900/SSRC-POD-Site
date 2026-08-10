/**
 * app/lib/cart.server.ts
 *
 * Lightweight cart stored in a signed JSON cookie.
 * No database — the cart is ephemeral and lives in the browser.
 * On checkout, line items are taken from the cookie and a VarYar bill is created.
 */

import { createCookieSessionStorage } from "react-router";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  price: number;        // in smallest currency unit (paise for INR)
  currency: string;
  quantity: number;
  imageUrl: string | null;
  sku: string | null;
  // Customer-chosen size (e.g. "M"), null for products without a size dimension.
  // Two lines with the same productId but different selectedSize are kept separate.
  selectedSize: string | null;
};

export type Cart = {
  items: CartItem[];
};

const { getSession, commitSession, destroySession } = createCookieSessionStorage({
  cookie: {
    name: "__pod_cart",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    secrets: [process.env.SESSION_SECRET ?? "pod-cart-secret-change-me"],
  },
});

export { getSession, commitSession, destroySession };

export function getCart(session: Awaited<ReturnType<typeof getSession>>): Cart {
  return session.get("cart") ?? { items: [] };
}

export function setCart(session: Awaited<ReturnType<typeof getSession>>, cart: Cart): void {
  session.set("cart", cart);
}

export function cartTotal(cart: Cart): number {
  const totalPaise = cart.items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0
  );

  return totalPaise / 100;
}
export function cartCount(cart: Cart): number {
  return cart.items.reduce((sum, item) => sum + item.quantity, 0);
}

// A cart line is uniquely identified by product + chosen size, so the same
// product in two different sizes stays as two separate lines instead of
// being merged into one (which would lose which size was ordered).
function sameLine(a: { productId: string; selectedSize: string | null }, b: { productId: string; selectedSize: string | null }): boolean {
  return a.productId === b.productId && (a.selectedSize ?? null) === (b.selectedSize ?? null);
}

export function addToCart(cart: Cart, item: CartItem): Cart {
  const existing = cart.items.find((i) => sameLine(i, item));
  if (existing) {
    return {
      items: cart.items.map((i) =>
        sameLine(i, item)
          ? { ...i, quantity: i.quantity + item.quantity }
          : i,
      ),
    };
  }
  return { items: [...cart.items, item] };
}

export function removeFromCart(cart: Cart, productId: string, selectedSize: string | null = null): Cart {
  return { items: cart.items.filter((i) => !sameLine(i, { productId, selectedSize })) };
}

export function updateQty(cart: Cart, productId: string, quantity: number, selectedSize: string | null = null): Cart {
  if (quantity <= 0) return removeFromCart(cart, productId, selectedSize);
  return {
    items: cart.items.map((i) =>
      sameLine(i, { productId, selectedSize }) ? { ...i, quantity } : i,
    ),
  };
}
