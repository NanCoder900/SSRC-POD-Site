/**
 * GET /api/suggestions?q=<query>
 *
 * Real-time search suggestions for the storefront search bar.
 * Fetches product names from VarYar Ecommerce and filters locally.
 * Returns up to 8 matching products.
 *
 * Also fires a search telemetry event (fire-and-forget).
 */

import { data } from "react-router";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { sendTelemetry, parseUA, resolveSessionId } from "~/lib/telemetry.server";
import type { Route } from "./+types/api.suggestions";

const vy = new VyEssentials();

export async function loader({ request }: Route.LoaderArgs) {
  const url   = new URL(request.url);
  const query = (url.searchParams.get("q") ?? "").toLowerCase().trim();

  if (!query || query.length < 2) {
    return data({ suggestions: [] });
  }

  const [{ products }, categories] = await Promise.all([
    vy.getProducts({ pageSize: 200 }),
    vy.getCategories(),
  ]);

  // Match products
  const productMatches = products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query)) ||
        (p.short_desc ?? "").toLowerCase().includes(query),
    )
    .slice(0, 6)
    .map((p) => ({
      type: "product" as const,
      id:   p.id,
      label: p.name,
      href:  `/product/${p.slug}`,
      image: p.images[0] ?? null,
      price: p.price,
      currency: p.currency,
    }));

  // Match categories
  const categoryMatches = categories
    .filter((c) => c.name.toLowerCase().includes(query))
    .slice(0, 2)
    .map((c) => ({
      type: "category" as const,
      id:   c.id,
      label: c.name,
      href:  `/shop?category=${c.id}`,
      image: c.image_url ?? null,
      price: null,
      currency: null,
    }));

  const suggestions = [...categoryMatches, ...productMatches].slice(0, 8);

  // Telemetry — fire and forget
  sendTelemetry({
    event_type:      "search",
    anon_session_id: resolveSessionId(request),
    page_path:       url.pathname,
    search_query:    query,
    ...parseUA(request.headers.get("user-agent") ?? ""),
  });

  return data({ suggestions });
}

// Reject non-GET
export async function action() {
  return data({ error: "Method not allowed" }, { status: 405 });
}
