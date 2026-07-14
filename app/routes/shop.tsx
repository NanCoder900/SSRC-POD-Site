/**
 * /shop — Product listing page.
 * Data sourced entirely from VarYar Ecommerce (read-only).
 * No product data is stored in the POD site's database.
 */

import { useLoaderData, Link, useSearchParams } from "react-router";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { sendTelemetry, parseUA, resolveSessionId, classifyReferrer } from "~/lib/telemetry.server";
import type { Route } from "./+types/shop";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import "~/styling/Shop.css";

const vy = new VyEssentials();

export function meta({ data }: Route.MetaArgs) {
  const loaderData = data as { categories: { id: string; name: string }[]; categoryId?: string } | null;
  const activeCategory = loaderData?.categories?.find(c => c.id === loaderData?.categoryId);
  const title = activeCategory
    ? `${activeCategory.name} — ভদ্রলোক`
    : "Shop — ভদ্রলোক";
  return [
    { title },
    { name: "description", content: "Premium Bengali print-on-demand apparel" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const categoryId = url.searchParams.get("category") ?? undefined;
  const search = (url.searchParams.get("q") ?? "").toLowerCase().trim();

  const [{ products }, categories] = await Promise.all([
    vy.getProducts({ pageSize: 100 }),
    vy.getCategories(),
  ]);

  let filtered = products;
  if (categoryId) filtered = filtered.filter((p) => p.category_id === categoryId);
  if (search) filtered = filtered.filter((p) =>
    p.name.toLowerCase().includes(search) ||
    (p.short_desc ?? "").toLowerCase().includes(search) ||
    p.tags.some((t) => t.toLowerCase().includes(search)),
  );

  // Telemetry — fire and forget
  const ua = request.headers.get("user-agent") ?? "";
  const ref = request.headers.get("referer");
  const activeCategory = categoryId ? categories.find(c => c.id === categoryId) : undefined;
  const pageTitle = activeCategory ? `${activeCategory.name} — ভদ্রলোক` : "Shop — ভদ্রলোক";
  sendTelemetry({
    event_type: "page_view",
    anon_session_id: resolveSessionId(request),
    page_path: "/shop",
    page_title: pageTitle,
    search_query: search || undefined,
    category_id: categoryId,
    referrer_type: classifyReferrer(ref),
    ...parseUA(ua),
  });

  return { products: filtered, categories, categoryId, search };
}

export default function Shop() {
  const { products, categories, categoryId, search } = useLoaderData<typeof loader>();
  const [, setSearchParams] = useSearchParams();

  function setCategory(id: string | null) {
    setSearchParams((prev) => {
      if (id) prev.set("category", id); else prev.delete("category");
      return prev;
    });
  }

  return (
    <>
      <NavBar />
      <div className="products-page">
        <div className="hero">
          <h1>Print-on-Demand Store</h1>
          <p>Discover unique designs and premium quality products.</p>
        </div>

        {/* Search bar */}
        <div className="shop-search-row">
          <input
            className="shop-search-input"
            placeholder="Search products…"
            defaultValue={search}
            onChange={(e) => {
              const v = e.target.value;
              setSearchParams((prev) => {
                if (v) prev.set("q", v); else prev.delete("q");
                return prev;
              });
            }}
          />
        </div>

        {/* Category filter pills */}
        {categories.length > 0 && (
          <div className="category-pills">
            <button
              className={`pill ${!categoryId ? "active" : ""}`}
              onClick={() => setCategory(null)}
            >
              All
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={`pill ${categoryId === c.id ? "active" : ""}`}
                onClick={() => setCategory(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        {products.length === 0 ? (
          <p className="no-results">No products found. Try a different search or category.</p>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <Link
                to={`/product/${product.slug}`}
                className="product-card"
                key={product.id}
              >
                <div className="product-image">
                  <img
                    src={product.images[0] ?? "https://placehold.co/600x600"}
                    alt={product.name}
                    loading="lazy"
                  />
                  {product.is_featured && (
                    <span className="featured-badge">Featured</span>
                  )}
                </div>
                <div className="product-content">
                  <h2>{product.name}</h2>
                  <p className="product-description">
                    {product.short_desc ?? product.description ?? "Premium quality product crafted for everyday use."}
                  </p>
                  <div className="product-footer">
                    <div className="price-group">
                      <span className="price">₹{product.price}</span>
                      {product.compare_price && product.compare_price > product.price && (
                        <span className="compare-price">₹{product.compare_price}</span>
                      )}
                    </div>
                    <span className="buy-btn">View Product</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}