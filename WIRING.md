# VarYar × POD Site — Full Wiring Guide

This document describes every API connection between the POD storefront and
VarYar Ecommerce, what was changed, and how to configure it all.

---

## Architecture overview

```
VarYar Ecommerce ()
  │
  │  READ — no auth needed (public business endpoints)
  ├─ GET /api/business/{uid}/products            ← shop.tsx, home.tsx
  ├─ GET /api/business/{uid}/products/{id}       ← product.tsx
  ├─ GET /api/business/{uid}/categories          ← categories.tsx, shop.tsx
  ├─ GET /api/business/{uid}/categories/{id}     ← product.tsx (category badge)
  │
  │  WRITE — X-VarYar-Key required
  ├─ POST  /api/inbound/bills                    ← checkout.tsx (create bill)
  ├─ PATCH /api/inbound/bills                    ← checkout.success.tsx, webhooks.cashfree.ts
  └─ POST  /api/inbound/telemetry                ← via /api/telemetry-relay (proxy route)

POD Storefront (bhodrolok.com)
  │
  │  Local DB (Prisma/Neon) — fulfillment tracking only
  └─ Order + OrderItem tables
       ↑ created at checkout
       ↑ updated by Cashfree & Qikink webhooks
```

---

## What was wired / fixed

### 1. Collections pull from VarYar Categories
- `app/routes/categories.tsx` — fetches `GET /api/business/{uid}/categories` via
  `getCategories()` in `varyar.server.ts`. Enriches each category with a live
  product count. Zero hardcoded data.
- `app/routes/shop.tsx` — category filter pills come from the same API call;
  products are filtered client-side by `category_id`.

### 2. Products pull from VarYar Products
- `app/routes/shop.tsx` — calls `getProducts({ pageSize: 100 })`.
- `app/routes/product.tsx` — calls `getProductBySlug(slug)` for the detail page.
- `app/routes/home.tsx` — calls `getFeaturedProducts(6)` for the hero section.
- `app/routes/api.suggestions.ts` — live search autocomplete from VarYar products
  and categories.

### 3. Billing system — creates real VarYar bills on checkout
- `app/routes/checkout.tsx`
  - On form submit: calls `createBill()` → `POST /api/inbound/bills`.
  - VarYar bill is created with `payment_status: "pending"` and all line items.
  - On success: redirects to Cashfree payment page with `vy_bill=<id>` in URL.
- `app/routes/checkout.success.tsx`
  - Cashfree redirects here after payment.
  - Calls `updateBillStatus({ bill_id, payment_status: "paid", order_status: "confirmed" })`.
- `app/routes/webhooks.cashfree.ts`
  - Handles `payment.success`, `payment.failed`, `refund.success` Cashfree events.
  - Updates VarYar bill status on each event.

### 4. Continuous telemetry — sends data to VarYar in real time

#### Server-side (per request)
Every server loader fires fire-and-forget events via `sendTelemetry()`:

| Route         | Events sent                         |
|---------------|-------------------------------------|
| `/`           | `page_view`                         |
| `/shop`       | `page_view` (+ `search_query` if active) |
| `/categories` | `page_view`                         |
| `/product/:slug` | `page_view`, `product_view`      |
| `/checkout`   | `checkout_start` (loader)           |
| `/checkout`   | `purchase` (action, on submit)      |
| `/checkout/success` | `purchase` (loader)           |
| `/api/suggestions` | `search` (on every query)       |
| Add to cart action | `add_to_cart`                  |

Event type mismatch fixed: the original code sent `"view"` but VarYar
expects `"page_view"`. All routes updated.

#### Client-side (continuous — NEW)
`app/lib/telemetry.client.ts` + `app/components/TelemetryProvider.tsx`:

- **session_start** — fires once when a page mounts
- **scroll** — fires on each new scroll depth milestone (throttled)
- **scroll_stop** — fires 1.5 s after user stops scrolling
- **page_view** heartbeat — fires every 30 seconds with current scroll depth and dwell_ms
- **session_end** — fires on tab hide / page unload via `visibilitychange` + `pagehide`
  (uses `navigator.sendBeacon` for reliability during unload)

Product pages get a `TelemetryProvider` with `productId` + `categoryId` context
so VarYar can compute per-product dwell time, scroll depth, and conversion rates.

`app/routes/api.telemetry-relay.ts` — same-origin proxy route (`POST /api/telemetry-relay`)
that forwards client events to VarYar with the API key injected server-side.
The API key never touches the browser.

#### VarYar Trends dashboard
With this telemetry wired you get live data in:
- Session depth funnel
- Scroll depth by product
- Time-to-purchase (impulse vs researcher buyers)
- Return visitor rate
- Device and browser conversion rates
- Geographic breakdown
- Top search terms + unfulfilled searches

---

## Environment variables

Copy `.env.example` to `.env`:

```
VARYAR_BASE_URL=https://ecommerce.varyar.in
VARYAR_BUSINESS_UID=biz_xxxxxxxxxxxx
VARYAR_INBOUND_API_KEY=ivk_xxxxxxxxxxxx
VARYAR_TELEMETRY_URL=https://ecommerce.varyar.in/api/inbound/telemetry
SESSION_SECRET=<random 32+ char string>
SITE_URL=https://bhodrolok.com
CASHFREE_APP_ID=...
CASHFREE_SECRET_KEY=...
CASHFREE_ENV=sandbox
CASHFREE_WEBHOOK_SECRET=...
DATABASE_URL=postgresql://...
QIKINK_CLIENT_ID=...
QIKINK_CLIENT_SECRET=...
QIKINK_ENV=sandbox
```

---

## New / changed files

| File | What changed |
|------|-------------|
| `app/lib/telemetry.server.ts` | Added `sendTelemetryBatch()`, `resolveSessionId()`, typed `TelemetryEventType`, fixed `classifyReferrer` return type |
| `app/lib/telemetry.client.ts` | **NEW** — continuous scroll/dwell/heartbeat/session_end tracking |
| `app/components/TelemetryProvider.tsx` | **NEW** — React wrapper that inits client telemetry per route |
| `app/routes/api.telemetry-relay.ts` | **NEW** — server proxy so API key stays server-side |
| `app/routes.ts` | Added `api/telemetry-relay` route |
| `app/root.tsx` | Wrapped `<Outlet>` with `<TelemetryProvider>` |
| `app/routes/home.tsx` | `"view"` → `"page_view"`, use `resolveSessionId()` |
| `app/routes/shop.tsx` | `"view"` → `"page_view"`, use `resolveSessionId()` |
| `app/routes/categories.tsx` | `"view"` → `"page_view"`, use `resolveSessionId()` |
| `app/routes/product.tsx` | `"view"` → `"page_view"`, added `product_view`, per-page `TelemetryProvider`, use `resolveSessionId()` |
| `app/routes/checkout.tsx` | Added `checkout_start` telemetry in loader, use `resolveSessionId()` |
| `app/routes/api.suggestions.ts` | Use `resolveSessionId()` |
| `.env.example` | Added `VARYAR_TELEMETRY_URL` |

---

## How VarYar reads it all back

VarYar Ecommerce dashboard routes:
- `/business/{uid}/trends` — all telemetry analytics
- `/business/{uid}/bills`  — all bills from the POD site
- `/business/{uid}/products` — products (read-only from POD site's perspective)
- `/business/{uid}/categories` — categories (same)

The VarYar `GET /api/business/{uid}/telemetry` route aggregates all incoming
events into the Trends dashboard. With continuous telemetry active you'll see
live per-product scroll depth, dwell time, device split, geo breakdown, and
full session funnel within minutes of the first visitor.
