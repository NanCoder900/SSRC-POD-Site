/**
 * /cart — Shopping cart.
 * Cart state lives in a signed cookie — no DB writes for cart operations.
 * The only DB write happens at checkout when a VarYar bill is created.
 */

import { useLoaderData } from "react-router";
import { data, redirect } from "react-router";
import {
  getSession, commitSession, getCart, setCart,
  removeFromCart, updateQty, cartTotal, cartCount,
} from "~/lib/cart.server";
import type { Route } from "./+types/cart";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import CartView from "~/components/CartView";
import "~/styling/Store.css"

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

  return (
    <>
      <NavBar />
      <main className="cart-page">
        <h1 className="cart-title">Your Cart</h1>
        <CartView cart={cart} total={total} />
      </main>
      <Footer />
    </>
  );
}