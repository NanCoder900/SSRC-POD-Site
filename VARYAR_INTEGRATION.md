# VarYar × POD Site Integration

## Data Flow

```
VarYar Ecommerce (source of truth)
        │
        │  READ (no auth needed on public routes)
        ├─── GET /api/business/[uid]/products      → shop page, product detail, home featured
        ├─── GET /api/business/[uid]/categories    → categories page, filter pills
        └─── GET /api/business/[uid]/products/[id] → product detail
        │
        │  WRITE (X-VarYar-Key required)
        └─── POST /api/inbound/bills               → on checkout
             PATCH /api/inbound/bills              → on payment confirmed (Cashfree webhook)

POD Site (storefront only)
        │
        │  Local DB (Prisma/Neon) — Qikink fulfilment only
        └─── Order + OrderItem   → created at checkout, updated by webhooks

Telemetry (fire-and-forget)
        └─── POST VARYAR_TELEMETRY_URL             → page views, add_to_cart, purchases, search
             (disabled until VarYar adds POST /api/inbound/telemetry)
```

## The Rule
**The POD site NEVER pushes products or categories to VarYar.**
It only reads them. The merchant manages catalog from the VarYar Ecommerce dashboard.

## New Files

| File | Purpose |
|------|---------|
| `app/lib/varyar.server.ts` | Typed API client — reads products/categories, writes bills |
| `app/lib/telemetry.server.ts` | Fire-and-forget telemetry sender + UA/referrer helpers |
| `app/lib/cart.server.ts` | Cookie-based cart (no DB) |
| `app/routes/categories.tsx` | `/categories` — lists VarYar categories |
| `app/routes/product.tsx` | `/product/:slug` — full product detail + add-to-cart |
| `app/routes/cart.tsx` | `/cart` — view/update/remove items |
| `app/routes/checkout.tsx` | `/checkout` — address form → VarYar bill → Cashfree |
| `app/routes/checkout.success.tsx` | `/checkout/success` — updates bill to paid |
| `app/routes/api.suggestions.ts` | `GET /api/suggestions?q=` — real-time search suggestions |
| `app/styling/Store.css` | Styles for all new pages |

## Environment Variables

Copy `.env.example` to `.env` and fill in:

```
VARYAR_BASE_URL=https://ecommerce.varyar.in
VARYAR_BUSINESS_UID=biz_xxxxxxxxxxxx
VARYAR_INBOUND_API_KEY=ivk_xxxxxxxxxxxx
VARYAR_TELEMETRY_URL=              # leave blank until ecommerce adds POST /api/inbound/telemetry

SESSION_SECRET=some-random-string  # for signing the cart cookie
SITE_URL=https://bhodrolok.com    # used in Cashfree return_url
CASHFREE_APP_ID=...
CASHFREE_SECRET_KEY=...
CASHFREE_ENV=sandbox               # or production
CASHFREE_WEBHOOK_SECRET=...
DATABASE_URL=postgresql://...
QIKINK_CLIENT_ID=...
QIKINK_CLIENT_SECRET=...
QIKINK_ENV=sandbox
```

## Suggestions API

`GET /api/suggestions?q=<query>` returns up to 8 matches:
```json
{
  "suggestions": [
    { "type": "category", "id": "...", "label": "Best Seller", "href": "/shop?category=..." },
    { "type": "product",  "id": "...", "label": "Tagore Tee", "href": "/product/tagore-tee", "price": 699 }
  ]
}
```

The NavBar uses this via `useFetcher` on every keystroke (debounced by React Router).

## Telemetry Events Sent

| Event | Where |
|-------|-------|
| `view` | Home, /shop, /product/:slug, /categories |
| `search` | `/api/suggestions` (every search query) |
| `add_to_cart` | Product detail page action |
| `purchase` | Checkout action + checkout/success loader |

All events include `device_type`, `browser_family`, `os_family`, `referrer_type` derived
server-side from request headers — no client-side tracking JS required.

## VarYar Bill Schema (what we send)

```ts
{
  business_uid:    "biz_xxx",         // from env
  client_order_id: "pod_1234_abc",    // unique per checkout
  total_amount:    1399,              // cart total
  currency:        "INR",
  payment_status:  "pending",         // → "paid" after Cashfree confirms
  order_status:    "placed",          // → "confirmed" after payment
  payment_method:  "cashfree",
  line_items: [
    { product_id, sku, name, quantity, unit_price, total_price, currency }
  ],
  meta: { customer_name, customer_email, shipping_city, source: "pod_site" }
}
```

## TODO — when VarYar adds POST /api/inbound/telemetry

Set `VARYAR_TELEMETRY_URL=https://ecommerce.varyar.in/api/inbound/telemetry`
in `.env`. The `sendTelemetry()` calls are already in place — they just need
the URL to start firing.
