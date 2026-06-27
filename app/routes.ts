import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("shop", "routes/shop.tsx"),
	route("product/:slug", "routes/product.tsx"),
	route("api/cashfree-webhook", "routes/webhooks.cashfree.ts"),
	route("api/qikink-webhook", "routes/webhooks.qikink.ts"),


] satisfies RouteConfig;
