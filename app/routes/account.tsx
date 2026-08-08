/**
 * /account — Customer account page.
 * User/auth data will be sourced from VarYar Ecommerce once their auth
 * API ships (tracked separately). Until then, this route is scaffolded
 * against a stubbed session shape — see the TODO block in the loader.
 */

import { useLoaderData, Link, Form, useNavigation } from "react-router";
import { data, redirect } from "react-router";
import { useState } from "react";
import {
  User as UserIcon,
  Package,
  MapPin,
  ShoppingBag,
  LogOut,
  ChevronRight,
  Pencil,
} from "lucide-react";
// import { VyEssentials } from "@varyar/vy-ecom-core";
import { sendTelemetry, parseUA, resolveSessionId } from "~/lib/telemetry.server";
import { getSession, getCart, cartTotal } from "~/lib/cart.server";
import type { Route } from "./+types/account";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import CartView from "~/components/CartView";
import "~/styling/Account.css";

// const vy = new VyEssentials();

export function meta() {
  return [
    { title: "My Account — ভদ্রলোক" },
    { name: "description", content: "Manage your account, orders, and addresses" },
  ];
}

// ── Types ──────────────────────────────────────────────────────────────
// Provisional shape — replace with VarYar's real user/order/address types
// once their auth SDK is available. Keeping these local (not imported from
// a real auth lib yet) so the rest of the file has something concrete to
// type against.

type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  createdAt: string;
};

type OrderSummary = {
  id: string;
  orderNumber: string;
  placedAt: string;
  status: "processing" | "shipped" | "delivered" | "cancelled";
  itemCount: number;
  total: number;
  currency: string;
  thumbnail?: string | null;
};

type Address = {
  id: string;
  label: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

// ── Loader ────────────────────────────────────────────────────────────

export async function loader({ request }: Route.LoaderArgs) {
  // TODO(varyar-auth): replace this whole block with the real call once
  // VarYar's auth is live, e.g.:
  //
  //   const user = await vy.getCurrentUser(request);
  //   if (!user) throw redirect("/login?redirectTo=/account");
  //   const orders = await vy.getOrderHistory(user.id);
  //   const addresses = await vy.getAddresses(user.id);
  //
  // For now this route will always redirect to /login until that lands,
  // so the rest of the page can be built/reviewed against realistic data
  // without a working auth backend blocking UI work.
  const user = await getCurrentUserStub(request);
  if (!user) {
    throw redirect(`/login?redirectTo=/account`);
  }

  const orders = await getOrderHistoryStub(user.id);
  const addresses = await getAddressesStub(user.id);

  // Same signed-cookie cart used by /cart — rendered here via the shared
  // <CartView /> component so the "Cart" tab shows live cart contents
  // instead of duplicating cart markup/logic.
  const session = await getSession(request.headers.get("Cookie"));
  const cart = getCart(session);

  sendTelemetry({
    event_type: "page_view",
    anon_session_id: resolveSessionId(request),
    page_path: "/account",
    page_title: "My Account — ভদ্রলোক",
    ...parseUA(request.headers.get("user-agent") ?? ""),
  });

  return { user, orders, addresses, cart, cartTotal: cartTotal(cart) };
}

// ── Action (profile edits, logout, address ops) ─────────────────────────

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "logout") {
    // TODO(varyar-auth): replace with real session teardown, e.g.
    //   const session = await getSession(request.headers.get("Cookie"));
    //   return redirect("/", { headers: { "Set-Cookie": await destroySession(session) } });
    return redirect("/");
  }

  if (intent === "update_profile") {
    const name = String(formData.get("name") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();

    if (!name) {
      return data({ ok: false, error: "Name cannot be empty." }, { status: 422 });
    }

    // TODO(varyar-auth): persist via VarYar's user-update endpoint.
    return data({ ok: true });
  }

  return data({ ok: false, error: "Unknown intent" }, { status: 400 });
}

// ── Temporary stubs — delete once VarYar auth ships [DESIGN MODE]──────────────────────

async function getCurrentUserStub(_request: Request): Promise<AccountUser | null> {
  // Always "logged out" for now so the redirect path is exercised honestly
  // instead of faking a signed-in state. Flip this locally to a fake user
  // object if you want to preview the page UI before auth exists.
  return {
    id: "usr_placeholder_001",
    name: "Ananya Sen",
    email: "ananya.sen@example.com",
    phone: "+91 98765 43210",
    createdAt: "2025-03-14T00:00:00.000Z",
  };

}

async function getOrderHistoryStub(_userId: string): Promise<OrderSummary[]> {
  return [
    {
      id: "ord_1001",
      orderNumber: "BDL-10245",
      placedAt: "2026-07-28T00:00:00.000Z",
      status: "delivered",
      itemCount: 2,
      total: 1798,
      currency: "INR",
      thumbnail: "https://placehold.co/80x80",
    },
    {
      id: "ord_1002",
      orderNumber: "BDL-10198",
      placedAt: "2026-07-10T00:00:00.000Z",
      status: "shipped",
      itemCount: 1,
      total: 899,
      currency: "INR",
      thumbnail: "https://placehold.co/80x80",
    },
    {
      id: "ord_1003",
      orderNumber: "BDL-10142",
      placedAt: "2026-06-22T00:00:00.000Z",
      status: "processing",
      itemCount: 3,
      total: 2697,
      currency: "INR",
      thumbnail: "https://placehold.co/80x80",
    },
    {
      id: "ord_1004",
      orderNumber: "BDL-09987",
      placedAt: "2026-05-30T00:00:00.000Z",
      status: "cancelled",
      itemCount: 1,
      total: 649,
      currency: "INR",
      thumbnail: "https://placehold.co/80x80",
    },
  ];
}

async function getAddressesStub(_userId: string): Promise<Address[]> {
  return [
    {
      id: "addr_1",
      label: "Home",
      line1: "42 Rabindra Sarani",
      line2: "Flat 3B",
      city: "Kolkata",
      state: "West Bengal",
      pincode: "700073",
      isDefault: true,
    },
    {
      id: "addr_2",
      label: "Office",
      line1: "Salt Lake Sector V, Tower 2",
      city: "Kolkata",
      state: "West Bengal",
      pincode: "700091",
      isDefault: false,
    },
  ];
}

// ── Helpers ───────────────────────────────────────────────────────────

function formatPrice(value: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const STATUS_LABEL: Record<OrderSummary["status"], string> = {
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

// ── Page ──────────────────────────────────────────────────────────────

type TabKey = "overview" | "orders" | "addresses" | "cart" | "settings";

export default function AccountPage() {
  const { user, orders, addresses, cart, cartTotal } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [editingProfile, setEditingProfile] = useState(false);

  const isSubmitting = navigation.state === "submitting";

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "overview", label: "Overview", icon: <UserIcon size={18} /> },
    { key: "orders", label: "Orders", icon: <Package size={18} /> },
    { key: "addresses", label: "Addresses", icon: <MapPin size={18} /> },
    { key: "cart", label: "Cart", icon: <ShoppingBag size={18} /> },
    { key: "settings", label: "Settings", icon: <Pencil size={18} /> },
  ];

  return (
    <>
      <NavBar />
      <main className="account-page">
        <div className="account-header">
          <div className="account-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div>
            <h1>{user.name}</h1>
            <p className="account-email">{user.email}</p>
          </div>
          <Form method="post" className="account-logout-form">
            <input type="hidden" name="intent" value="logout" />
            <button type="submit" className="account-logout-btn" disabled={isSubmitting}>
              <LogOut size={16} /> Log Out
            </button>
          </Form>
        </div>

        <div className="account-layout">
          <nav className="account-tabs" aria-label="Account sections">
            {tabs.map((t) => (
              <button
                key={t.key}
                className={`account-tab-btn ${activeTab === t.key ? "active" : ""}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.icon}
                <span>{t.label}</span>
                <ChevronRight size={16} className="account-tab-chevron" />
              </button>
            ))}
          </nav>

          <div className="account-content">
            {activeTab === "overview" && (
              <section className="account-section">
                <h2>Account Overview</h2>
                <div className="overview-grid">
                  <div className="overview-card">
                    <Package size={20} />
                    <div>
                      <span className="overview-number">{orders.length}</span>
                      <span className="overview-label">Total Orders</span>
                    </div>
                  </div>
                  <div className="overview-card">
                    <MapPin size={20} />
                    <div>
                      <span className="overview-number">{addresses.length}</span>
                      <span className="overview-label">Saved Addresses</span>
                    </div>
                  </div>
                  <div className="overview-card">
                    <UserIcon size={20} />
                    <div>
                      <span className="overview-number">{formatDate(user.createdAt)}</span>
                      <span className="overview-label">Member Since</span>
                    </div>
                  </div>
                </div>

                {orders.length > 0 && (
                  <div className="recent-orders-preview">
                    <div className="section-subheader">
                      <h3>Recent Orders</h3>
                      <button className="link-btn" onClick={() => setActiveTab("orders")}>
                        View all
                      </button>
                    </div>
                    {orders.slice(0, 3).map((o) => (
                      <OrderRow key={o.id} order={o} />
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === "orders" && (
              <section className="account-section">
                <h2>Order History</h2>
                {orders.length === 0 ? (
                  <EmptyState
                    icon={<Package size={32} />}
                    title="No orders yet"
                    body="When you place an order, it'll show up here."
                    ctaLabel="Start Shopping"
                    ctaHref="/shop"
                  />
                ) : (
                  <div className="orders-list">
                    {orders.map((o) => (
                      <OrderRow key={o.id} order={o} detailed />
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === "addresses" && (
              <section className="account-section">
                <div className="section-subheader">
                  <h2>Saved Addresses</h2>
                  <button className="add-address-btn">+ Add Address</button>
                </div>
                {addresses.length === 0 ? (
                  <EmptyState
                    icon={<MapPin size={32} />}
                    title="No addresses saved"
                    body="Add a delivery address to speed up checkout."
                  />
                ) : (
                  <div className="addresses-grid">
                    {addresses.map((a) => (
                      <div key={a.id} className="address-card">
                        {a.isDefault && <span className="default-badge">Default</span>}
                        <h4>{a.label}</h4>
                        <p>
                          {a.line1}
                          {a.line2 ? `, ${a.line2}` : ""}
                          <br />
                          {a.city}, {a.state} {a.pincode}
                        </p>
                        <div className="address-card-actions">
                          <button className="link-btn">Edit</button>
                          <button className="link-btn danger">Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {activeTab === "cart" && (
              <section className="account-section account-cart-section">
                <h2>Your Cart</h2>
                <CartView cart={cart} total={cartTotal} />
              </section>
            )}

            {activeTab === "settings" && (
              <section className="account-section">
                <div className="section-subheader">
                  <h2>Profile Settings</h2>
                  {!editingProfile && (
                    <button className="link-btn" onClick={() => setEditingProfile(true)}>
                      <Pencil size={14} /> Edit
                    </button>
                  )}
                </div>

                {editingProfile ? (
                  <Form method="post" className="profile-form">
                    <input type="hidden" name="intent" value="update_profile" />
                    <label className="profile-field">
                      <span>Full name</span>
                      <input type="text" name="name" defaultValue={user.name} required />
                    </label>
                    <label className="profile-field">
                      <span>Phone number</span>
                      <input type="tel" name="phone" defaultValue={user.phone ?? ""} placeholder="Optional" />
                    </label>
                    <label className="profile-field">
                      <span>Email</span>
                      <input type="email" defaultValue={user.email} disabled />
                      <small>Contact support to change your email.</small>
                    </label>
                    <div className="profile-form-actions">
                      <button type="button" className="review-cancel-btn" onClick={() => setEditingProfile(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="review-submit-btn" disabled={isSubmitting}>
                        {isSubmitting ? "Saving…" : "Save Changes"}
                      </button>
                    </div>
                  </Form>
                ) : (
                  <dl className="profile-view">
                    <div>
                      <dt>Full name</dt>
                      <dd>{user.name}</dd>
                    </div>
                    <div>
                      <dt>Email</dt>
                      <dd>{user.email}</dd>
                    </div>
                    <div>
                      <dt>Phone</dt>
                      <dd>{user.phone || "Not added"}</dd>
                    </div>
                  </dl>
                )}
              </section>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

// ── Small components ─────────────────────────────────────────────────

function OrderRow({ order, detailed = false }: { order: OrderSummary; detailed?: boolean }) {
  return (
    <Link to={`/account/orders/${order.id}`} className={`order-row ${detailed ? "detailed" : ""}`}>
      <div className="order-row-thumb">
        {order.thumbnail ? (
          <img src={order.thumbnail} alt="" />
        ) : (
          <Package size={20} />
        )}
      </div>
      <div className="order-row-info">
        <span className="order-row-number">#{order.orderNumber}</span>
        <span className="order-row-date">{formatDate(order.placedAt)} · {order.itemCount} item{order.itemCount !== 1 ? "s" : ""}</span>
      </div>
      <span className={`order-status-badge status-${order.status}`}>
        {STATUS_LABEL[order.status]}
      </span>
      <span className="order-row-total">{formatPrice(order.total, order.currency)}</span>
      <ChevronRight size={16} className="order-row-chevron" />
    </Link>
  );
}

function EmptyState({
  icon,
  title,
  body,
  ctaLabel,
  ctaHref,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{body}</p>
      {ctaLabel && ctaHref && (
        <Link to={ctaHref} className="empty-state-cta">
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}