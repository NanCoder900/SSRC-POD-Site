/**
 * /categories — All categories sourced from VarYar Ecommerce.
 */

import { useLoaderData, Link } from "react-router";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { sendTelemetry, parseUA, resolveSessionId } from "~/lib/telemetry.server";
import type { Route } from "./+types/categories";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import { AddonBadgeRow } from "~/components/MarketplaceAddons";
import { getCategoryAddons, type VyCategoryWithAddons } from "~/lib/marketplace-fields";

const vy = new VyEssentials();

export function meta() {
  return [
    { title: "Collections — ভদ্রলোক" },
    { name: "description", content: "Browse all Bengali print-on-demand collections" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const [categories, { products }] = await Promise.all([
    vy.getCategories(),
    vy.getProducts({ pageSize: 200 }),
  ]);

  // Count products per category
  const countMap: Record<string, number> = {};
  for (const p of products) {
    if (p.category_id) countMap[p.category_id] = (countMap[p.category_id] ?? 0) + 1;
  }

  const enriched = categories.map((c) => ({ ...c, productCount: countMap[c.id] ?? 0 }));

  sendTelemetry({
    event_type: "page_view",
    anon_session_id: resolveSessionId(request),
    page_path: "/categories",
    page_title: "Collections — ভদ্রলোক",
    ...parseUA(request.headers.get("user-agent") ?? ""),
  });

  return { categories: enriched };
}

export default function CategoriesPage() {
  const { categories } = useLoaderData<typeof loader>();

  return (
    <>
      <NavBar />
      <main className="categories-page">
        <div className="categories-hero">
          <h1>Shop by Collection</h1>
          <p>Explore our curated Bengali print-on-demand collections</p>
        </div>

        <div className="categories-grid">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="category-card"
            >
              <div className="category-image-wrap">
                {cat.image_url ? (
                  <img src={cat.image_url} alt={cat.name} loading="lazy" />
                ) : (
                  <div className="category-placeholder">
                    <span>{cat.name.slice(0, 2).toUpperCase()}</span>
                  </div>
                )}
              </div>
              <div className="category-info">
                <h2 className="category-name">{cat.name}</h2>
                {cat.description && (
                  <p className="category-desc">{cat.description}</p>
                )}
                <AddonBadgeRow addons={getCategoryAddons(cat as VyCategoryWithAddons)} />
                <span className="category-count">
                  {cat.productCount} product{cat.productCount !== 1 ? "s" : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}