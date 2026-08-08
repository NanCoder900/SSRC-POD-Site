/**
 * /shop — Product listing page.
 * Data sourced entirely from VarYar Ecommerce (read-only).
 * No product data is stored in the POD site's database.
 */

import { useLoaderData, Link, useSearchParams, useNavigation, useLocation } from "react-router";
import { useMemo, useState } from "react";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { sendTelemetry, parseUA, resolveSessionId, classifyReferrer } from "~/lib/telemetry.server";
import type { Route } from "./+types/shop";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import "~/styling/Shop.css";

const vy = new VyEssentials();

type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

export function headers(_: Route.HeadersArgs) {
  return {
    "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
  };
}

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
  const sort = (url.searchParams.get("sort") ?? "featured") as SortKey;

  await vy.ensureFreshCache();
  const categories = vy.getLocalCategories();
  const products = vy.getLocalProducts();

  let filtered = products;
  if (categoryId) filtered = filtered.filter((p) => p.category_id === categoryId);
  if (search) filtered = filtered.filter((p) =>
    p.name.toLowerCase().includes(search) ||
    (p.short_desc ?? "").toLowerCase().includes(search) ||
    p.tags.some((t) => t.toLowerCase().includes(search)),
  );

  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "newest":
        return (b.created_at ?? "").localeCompare(a.created_at ?? "");
      default:
        return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
    }
  });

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

  return { products: filtered, categories, categoryId, search, sort };
}

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function ProductSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <div className="product-image skeleton-block" />
      <div className="product-content">
        <div className="skeleton-line skeleton-line--title" />
        <div className="skeleton-line skeleton-line--text" />
        <div className="skeleton-line skeleton-line--price" />
      </div>
    </div>
  );
}

export default function Shop() {
  const { products, categories, categoryId, search, sort } = useLoaderData<typeof loader>();
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const location = useLocation();
  // navigation.state is "loading" for ANY in-flight navigation across the
  // whole app — including the one that's about to take the user AWAY from
  // /shop (e.g. clicking into a product). Without the pathname check below,
  // that made the entire product grid flash back to skeleton cards the
  // instant a product link was clicked, and again on browser back/forward,
  // even though /shop's own data wasn't actually reloading.
  const isLoading =
    navigation.state === "loading" &&
    (navigation.location?.pathname ?? location.pathname) === location.pathname;

  const activeCategory = categories.find((c) => c.id === categoryId);

  // ── Client-side refinement filters (sidebar) ─────────────────────────────
  // These narrow the already-fetched/sorted `products` list further, purely
  // in the UI — they never touch the loader, so server-side data-fetching,
  // caching and telemetry are untouched.
  const priceBounds = useMemo(() => {
    if (products.length === 0) return { min: 0, max: 0 };
    const prices = products.map((p) => p.price);
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
  }, [products]);

  const [priceMin, setPriceMin] = useState<number | "">("");
  const [priceMax, setPriceMax] = useState<number | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const refinedProducts = useMemo(() => {
    return products.filter((p) => {
      if (priceMin !== "" && p.price < priceMin) return false;
      if (priceMax !== "" && p.price > priceMax) return false;
      if (inStockOnly && !(p.stock > 0 || p.stock_policy === "allow")) return false;
      if (onSaleOnly && !(p.compare_price && p.compare_price > p.price)) return false;
      return true;
    });
  }, [products, priceMin, priceMax, inStockOnly, onSaleOnly]);

  const refinementsActive =
    priceMin !== "" || priceMax !== "" || inStockOnly || onSaleOnly;

  function resetRefinements() {
    setPriceMin("");
    setPriceMax("");
    setInStockOnly(false);
    setOnSaleOnly(false);
  }

  function setCategory(id: string | null) {
    setSearchParams((prev) => {
      if (id) prev.set("category", id); else prev.delete("category");
      return prev;
    });
  }

  function setSort(value: SortKey) {
    setSearchParams((prev) => {
      if (value && value !== "featured") prev.set("sort", value); else prev.delete("sort");
      return prev;
    });
  }

  function clearSearch() {
    setSearchParams((prev) => {
      prev.delete("q");
      return prev;
    });
  }

  function clearAll() {
    setSearchParams(new URLSearchParams());
    resetRefinements();
  }

  const sidebar = (
    <aside className="shop-sidebar" aria-label="Product filters">
      <div className="sidebar-block">
        <h3 className="sidebar-heading">Category</h3>
        <ul className="sidebar-category-list">
          <li>
            <button
              className={`sidebar-category-item ${!categoryId ? "active" : ""}`}
              onClick={() => setCategory(null)}
              aria-current={!categoryId}
            >
              All Products
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                className={`sidebar-category-item ${categoryId === c.id ? "active" : ""}`}
                onClick={() => setCategory(c.id)}
                aria-current={categoryId === c.id}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="sidebar-block">
        <h3 className="sidebar-heading">Price Range</h3>
        <div className="price-range-inputs">
          <label className="price-input-wrap">
            <span>Min</span>
            <input
              type="number"
              min={0}
              placeholder={String(priceBounds.min || 0)}
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </label>
          <span className="price-range-sep">–</span>
          <label className="price-input-wrap">
            <span>Max</span>
            <input
              type="number"
              min={0}
              placeholder={String(priceBounds.max || 0)}
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </label>
        </div>
      </div>

      <div className="sidebar-block">
        <h3 className="sidebar-heading">Availability</h3>
        <label className="sidebar-checkbox">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
          />
          In stock only
        </label>
        <label className="sidebar-checkbox">
          <input
            type="checkbox"
            checked={onSaleOnly}
            onChange={(e) => setOnSaleOnly(e.target.checked)}
          />
          On sale
        </label>
      </div>

      {(refinementsActive || categoryId || search) && (
        <button className="sidebar-clear-btn" onClick={clearAll}>
          Clear all filters
        </button>
      )}
    </aside>
  );

  return (
    <>
          
      <div style={{overflow: "visible", position: "sticky", zIndex: "20", top: "1rem"}}>
      <NavBar />
      </div>
      <div className="products-page">
        <div className="shop-hero">
          {/* <span className="hero-eyebrow">Print-on-Demand Store</span> */}
          {/* <h1>{activeCategory ? activeCategory.name : "The ভদ্রলোক Collections"}</h1> */}
          <h1>The <span className="brand">ভদ্রলোক</span> Collections</h1>
          <p>Each piece carries a story — from Bengal's streets, literature, and soul, made for everyday wear.</p>
        </div>

        <div className="shop-toolbar">
          <div className="shop-search-row">
            <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              className="shop-search-input"
              placeholder="Search products…"
              defaultValue={search}
              aria-label="Search products"
              onChange={(e) => {
                const v = e.target.value;
                setSearchParams((prev) => {
                  if (v) prev.set("q", v); else prev.delete("q");
                  return prev;
                });
              }}
            />
          </div>

          <button
            type="button"
            className="mobile-filter-toggle"
            onClick={() => setMobileFiltersOpen(true)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
            Filters
          </button>

          <label className="sort-select-wrap">
            <span className="sort-label">Sort by</span>
            <select
              className="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>

        <div className="shop-layout">
          {sidebar}

          <div className="shop-main">
            <div className="shop-meta-row">
              <p className="results-count">
                {isLoading
                  ? "Loading products…"
                  : `${refinedProducts.length} ${refinedProducts.length === 1 ? "product" : "products"}`}
              </p>
              <div className="active-filter-chips">
                {search && (
                  <button className="active-filter-chip" onClick={clearSearch}>
                    “{search}” <span aria-hidden="true">✕</span>
                  </button>
                )}
                {priceMin !== "" && (
                  <button className="active-filter-chip" onClick={() => setPriceMin("")}>
                    Min {formatPrice(Number(priceMin))} <span aria-hidden="true">✕</span>
                  </button>
                )}
                {priceMax !== "" && (
                  <button className="active-filter-chip" onClick={() => setPriceMax("")}>
                    Max {formatPrice(Number(priceMax))} <span aria-hidden="true">✕</span>
                  </button>
                )}
                {inStockOnly && (
                  <button className="active-filter-chip" onClick={() => setInStockOnly(false)}>
                    In stock <span aria-hidden="true">✕</span>
                  </button>
                )}
                {onSaleOnly && (
                  <button className="active-filter-chip" onClick={() => setOnSaleOnly(false)}>
                    On sale <span aria-hidden="true">✕</span>
                  </button>
                )}
              </div>
            </div>

            {isLoading ? (
              <div className="products-grid">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : refinedProducts.length === 0 ? (
              <div className="no-results">
                <h3>No products found</h3>
                <p>Try a different search term, category, or adjust your filters.</p>
                {(search || categoryId || refinementsActive) && (
                  <button className="reset-filters-btn" onClick={clearAll}>
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="products-grid">
                {refinedProducts.map((product) => {
                  const onSale = product.compare_price && product.compare_price > product.price;
                  const discountPct = onSale
                    ? Math.round(100 - (product.price / product.compare_price!) * 100)
                    : 0;

                  return (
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
                        <div className="badge-row">
                          {product.is_featured && (
                            <span className="badge badge--featured">Featured</span>
                          )}
                          {onSale && (
                            <span className="badge badge--sale">-{discountPct}%</span>
                          )}
                        </div>
                      </div>
                      <div className="product-content">
                        <h2>{product.name}</h2>
                        <p className="product-description">
                          {product.short_desc ?? product.description ?? "Premium quality product crafted for everyday use."}
                        </p>
                        <div className="product-footer">
                          <div className="price-group">
                            <span className="price">{formatPrice(product.price)}</span>
                            {onSale && (
                              <span className="compare-price">{formatPrice(product.compare_price!)}</span>
                            )}
                          </div>
                          <span className="buy-btn">View Product</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="mobile-filter-overlay" role="dialog" aria-modal="true">
          <div className="mobile-filter-panel">
            <div className="mobile-filter-panel-header">
              <h2>Filters</h2>
              <button
                className="mobile-filter-close"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>
            {sidebar}
            <button
              className="mobile-filter-apply-btn"
              onClick={() => setMobileFiltersOpen(false)}
            >
              Show {refinedProducts.length} results
            </button>
          </div>
          <button
            className="mobile-filter-scrim"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
          />
        </div>
      )}

      <Footer />
    </>
  );
}
