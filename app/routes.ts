import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  // Storefront
  index("routes/home.tsx"),
  route("shop",               "routes/shop.tsx"),
  route("categories",         "routes/categories.tsx"),
  route("product/:slug",      "routes/product.tsx"),
  route("cart",               "routes/cart.tsx"),
  route("checkout",           "routes/checkout.tsx"),
  route("checkout/success",   "routes/checkout.success.tsx"),
  route("account",            "routes/account.tsx"),
  route("cancellation-policy","routes/cancellation-policy.tsx"),
  route("return-policy","routes/return-policy.tsx"),

  // API routes
  route("api/suggestions",          "routes/api.suggestions.ts"),
  route("api/telemetry-relay",      "routes/api.telemetry-relay.ts"),
  route("api/cashfree-webhook",     "routes/webhooks.cashfree.ts"),
  route("api/qikink-webhook",       "routes/webhooks.qikink.ts"),

  // Catch-all — must stay last so it only matches unmatched paths
  route("*", "routes/404.tsx"),
] satisfies RouteConfig;
  