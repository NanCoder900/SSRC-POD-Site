/**
 * /product/:slug — Product detail page.
 * Data sourced from VarYar Ecommerce (read-only).
 */

import { useLoaderData, Link, useFetcher, useNavigation, useLocation } from "react-router";
import { data } from "react-router";
import { useState } from "react";
import { ShieldCheck, Truck, PackageCheck, RotateCcw, Minus, Plus } from "lucide-react";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { getSession, commitSession, getCart, setCart, addToCart } from "~/lib/cart.server";
import { getProductReviews, createReview } from "~/lib/reviews.server";
import { sendTelemetry, parseUA, resolveSessionId, classifyReferrer } from "~/lib/telemetry.server";
import type { Route } from "./+types/product";
import NavBar from "~/components/NavBar";

import Footer from "~/components/Footer";
import TelemetryProvider from "~/components/TelemetryProvider";
import { AddonSpecList, SizePicker } from "~/components/MarketplaceAddons";
import { getProductAddons, getProductSizeOptions, type VyProductWithAddons } from "~/lib/marketplace-fields";
import ProductReviews from "~/components/ProductReviews";
import "~/styling/Shop.css";

const vy = new VyEssentials();

export function meta({ data: loaderData }: Route.MetaArgs) {
  const p = (loaderData as { product: { name: string; short_desc: string | null } } | null)?.product;
  return [
    { title: p ? `${p.name} — ভদ্রলোক` : "Product — ভদ্রলোক" },
    { name: "description", content: p?.short_desc ?? "Premium Bengali print-on-demand product" },
  ];
}

export function headers(_: Route.HeadersArgs) {
  return {
    "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
  };
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { slug } = params;

  // Fetch the product and the (cached) full category list in parallel instead
  // of awaiting the product first and then making a second sequential
  // round-trip for its category — this was doubling network latency on
  // every product page load.
  await vy.ensureFreshCache();
  const product = vy.getLocalProducts().find(p => p.slug === slug) ?? null;
  const categories = vy.getLocalCategories();
  if (!product) throw data(null, { status: 404 });

  const category = product.category_id
    ? categories.find((c) => c.id === product.category_id) ?? null
    : null;

  const { reviews, stats } = await getProductReviews(product.id);

  // Telemetry
  const ua = request.headers.get("user-agent") ?? "";
  const ref = request.headers.get("referer");
  const sid = resolveSessionId(request);
  // Fire both page_view (for funnel analytics) and product_view (for dwell tracking)
  sendTelemetry({
    event_type: "page_view",
    anon_session_id: sid,
    product_id: product.id,
    category_id: product.category_id ?? undefined,
    page_path: `/product/${slug}`,
    page_title: `${product.name} — ভদ্রলোক`,
    referrer_type: classifyReferrer(ref),
    ...parseUA(ua),
  });
  sendTelemetry({
    event_type: "product_view",
    anon_session_id: sid,
    product_id: product.id,
    category_id: product.category_id ?? undefined,
    page_path: `/product/${slug}`,
    page_title: `${product.name} — ভদ্রলোক`,
    ...parseUA(ua),
  });

  return { product, category, reviews, reviewStats: stats };
}

export async function action({ request, params }: Route.ActionArgs) {
  const { slug } = params;
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "add_to_cart") {
    const productId = String(formData.get("productId"));
    const name = String(formData.get("name"));
    const price = Number(formData.get("price"));
    const currency = String(formData.get("currency") ?? "INR");
    const imageUrl = formData.get("imageUrl") as string | null;
    const sku = formData.get("sku") as string | null;
    const qty = Math.max(1, Number(formData.get("quantity") ?? 1));
    const selectedSize = (formData.get("selectedSize") as string | null)?.trim() || null;

    // Re-check whether this product actually requires a size, and if so,
    // make sure one was supplied — never trust the client alone.
    const product = await vy.getProductBySlug(slug);
    const sizeOptions = product ? getProductSizeOptions(product as VyProductWithAddons) : [];
    if (sizeOptions.length > 0 && (!selectedSize || !sizeOptions.includes(selectedSize))) {
      return data({ ok: false, error: "Please select a size before adding to cart." }, { status: 422 });
    }

    const session = await getSession(request.headers.get("Cookie"));
    const cart = getCart(session);
    const updated = addToCart(cart, {
      productId, slug, name, price, currency, imageUrl, sku,
      selectedSize,
      quantity: qty,
    });
    setCart(session, updated);

    sendTelemetry({
      event_type: "add_to_cart",
      anon_session_id: resolveSessionId(request),
      product_id: productId,
      page_path: `/product/${slug}`,
      page_title: `${name} — ভদ্রলোক`,
      ...parseUA(request.headers.get("user-agent") ?? ""),
    });

    return data(
      { ok: true, cartCount: updated.items.reduce((s, i) => s + i.quantity, 0) },
      { headers: { "Set-Cookie": await commitSession(session) } },
    );
  }

  if (intent === "submit_review") {
    const product = await vy.getProductBySlug(slug);
    if (!product) return data({ok: false, error: "Product not found."}, {status: 404});

    // currently being setup for case without auth, will change later.
    const result = await createReview({
      productId: product.id,
      productSlug: slug!,
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      rating: Number(formData.get("rating") ?? 0),
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      honeypot: String(formData.get("company") ?? ""),
    });

    // sendTelemetry({
    //   event_type: "review_submit",
    //   anon_session_id: resolveSessionId(request),
    //   product_id: product.id,
    //   page_path: `/product/${slug}`,
    //   page_title:   `${product.name} - ভদ্রলোক`,
    //   ...parseUA(request.headers.get("user-agent") ?? ""),
    // });

    return data(result, { status: result.ok ? 200 : 422 })
  }

  return data({ ok: false, error: "Unknown intent" }, { status: 400 });
}

function ProductDetailSkeleton() {
  return (
    <main className="product-detail-page" aria-hidden="true">
      <div className="product-breadcrumbs">
        <span className="skeleton-line" style={{ width: 220, height: 14 }} />
      </div>
      <div className="product-detail-container">
        <div className="product-gallery">
          <div className="product-main-image skeleton-block" />
          <div className="product-thumbnails">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-block" style={{ width: 72, height: 72, borderRadius: 8 }} />
            ))}
          </div>
        </div>
        <div className="product-info">
          <div className="skeleton-line" style={{ width: 100, height: 14 }} />
          <div className="skeleton-line" style={{ width: "80%", height: 32 }} />
          <div className="skeleton-line" style={{ width: 140, height: 28 }} />
          <div className="skeleton-line" style={{ width: "100%", height: 60 }} />
          <div className="skeleton-line" style={{ width: "100%", height: 52, borderRadius: 12 }} />
        </div>
      </div>
    </main>
  );
}

export default function ProductPage() {
  const { product, category, reviews, reviewStats } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const navigation = useNavigation();
  const location = useLocation();

  // Only show this page's own skeleton while ITS data is what's actually
  // loading (e.g. clicking from one product straight to another, or a
  // fresh cold-start entry into /product/:slug) — not for unrelated
  // navigations elsewhere in the app.
  const isRouteLoading =
    navigation.state === "loading" &&
    (navigation.location?.pathname ?? location.pathname) === location.pathname;

  const isAdding = fetcher.state !== "idle";
  const addedOk = fetcher.data && "ok" in fetcher.data && fetcher.data.ok;
  const addError = fetcher.data && "error" in fetcher.data ? fetcher.data.error : null;

  const images = product.images.length ? product.images : ["https://placehold.co/600x600"];
  const [activeImage, setActiveImage] = useState(0);
  const mainImage = images[Math.min(activeImage, images.length - 1)];

  const addons = getProductAddons(product as VyProductWithAddons);
  const sizeOptions = getProductSizeOptions(product as VyProductWithAddons);
  const [selectedSize, setSelectedSize] = useState<string | null>(
    sizeOptions.length === 1 ? sizeOptions[0] : null,
  );
  const sizeRequiredButMissing = sizeOptions.length > 0 && !selectedSize;

  const [quantity, setQuantity] = useState(1);
  const maxQty = Math.max(product.stock || 10, 10);
  const inStock = product.stock > 0 || product.stock_policy === "allow";
  const discountPct =
    product.compare_price && product.compare_price > product.price
      ? Math.round((1 - product.price / product.compare_price) * 100)
      : 0;

  if (isRouteLoading) {
    return (
      <TelemetryProvider>
        <NavBar />
        <ProductDetailSkeleton />
        <Footer />
      </TelemetryProvider>
    );
  }

  return (
    <TelemetryProvider productId={product.id} categoryId={product.category_id ?? undefined}>
      <NavBar />
      <main className="product-detail-page">
        <nav className="product-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/shop">Shop</Link>
          <span aria-hidden="true">/</span>
          {category ? (
            <>
              <Link to={`/shop?category=${category.id}`}>{category.name}</Link>
              <span aria-hidden="true">/</span>
            </>
          ) : null}
          <span className="product-breadcrumb-current">{product.name}</span>
        </nav>

        <div className="product-detail-container">
          {/* Image gallery */}
          <div className="product-gallery">
            <div className="product-main-image">
              {discountPct > 0 && <span className="product-image-badge">-{discountPct}%</span>}
              <img src={mainImage} alt={product.name} />
            </div>
            {images.length > 1 && (
              <div className="product-thumbnails">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`product-thumb-btn${i === activeImage ? " selected" : ""}`}
                    onClick={() => setActiveImage(i)}
                    aria-label={`View image ${i + 1} of ${product.name}`}
                    aria-current={i === activeImage}
                  >
                    <img src={img} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info + sticky buy box */}
          <div className="product-info">
            {category && (
              <Link to={`/shop?category=${category.id}`} className="product-category-badge">
                {category.name}
              </Link>
            )}

            <h1 className="product-title">{product.name}</h1>

            {product.sku && <p className="product-sku">SKU: {product.sku}</p>}

            <div className="product-pricing">
              <span className="product-price">₹{product.price.toLocaleString("en-IN")}</span>
              {discountPct > 0 && (
                <>
                  <span className="product-compare-price">
                    ₹{product.compare_price!.toLocaleString("en-IN")}
                  </span>
                  <span className="product-discount-badge">{discountPct}% OFF</span>
                </>
              )}
            </div>
            <p className="product-tax-note">Inclusive of all taxes</p>

            {product.short_desc && (
              <p className="product-short-desc">{product.short_desc}</p>
            )}

            <div className="product-stock">
              {inStock ? (
                <span className="in-stock">
                  <PackageCheck size={16} strokeWidth={2.5} />
                  In Stock{product.stock > 0 && ` — ${product.stock} left`}
                </span>
              ) : (
                <span className="out-of-stock">Out of Stock</span>
              )}
            </div>

            {product.tags.length > 0 && (
              <div className="product-tags">
                {product.tags.map((tag) => (
                  <span key={tag} className="product-tag">{tag}</span>
                ))}
              </div>
            )}

            <AddonSpecList addons={addons} />

            <div className="buy-box">
              <SizePicker sizes={sizeOptions} selected={selectedSize} onSelect={setSelectedSize} />

              <fetcher.Form method="post" className="add-to-cart-form">
                <input type="hidden" name="intent" value="add_to_cart" />
                <input type="hidden" name="productId" value={product.id} />
                <input type="hidden" name="name" value={product.name} />
                <input type="hidden" name="price" value={product.price} />
                <input type="hidden" name="currency" value={product.currency} />
                <input type="hidden" name="imageUrl" value={product.images[0] ?? ""} />
                <input type="hidden" name="sku" value={product.sku ?? ""} />
                <input type="hidden" name="selectedSize" value={selectedSize ?? ""} />
                <input type="hidden" name="quantity" value={quantity} />

                {addError && <div className="checkout-error">{addError}</div>}

                <div className="qty-row">
                  <span className="qty-label">Qty</span>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      className="qty-step-btn"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="qty-value" aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      className="qty-step-btn"
                      onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                      disabled={quantity >= maxQty}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="add-to-cart-btn"
                  disabled={
                    isAdding ||
                    sizeRequiredButMissing ||
                    (product.stock === 0 && product.stock_policy === "block")
                  }
                >
                  {isAdding
                    ? "Adding…"
                    : addedOk
                    ? "✓ Added to Cart"
                    : sizeRequiredButMissing
                    ? "Select a size"
                    : "Add to Cart"}
                </button>
              </fetcher.Form>

              <Link to="/cart" className="view-cart-link">View Cart →</Link>

              <ul className="trust-badges">
                <li><ShieldCheck size={18} strokeWidth={1.75} /> Secure Checkout</li>
                <li><PackageCheck size={18} strokeWidth={1.75} /> Made to Order</li>
                <li><Truck size={18} strokeWidth={1.75} /> Pan-India Delivery</li>
                <li><RotateCcw size={18} strokeWidth={1.75} /> Print Quality Guaranteed</li>
              </ul>
            </div>
          </div>
        </div>

        {product.description && (
          <div className="product-description-section">
            <h2>About this product</h2>
            <p>{product.description}</p>
          </div>
        )}
        <ProductReviews reviews={reviews} stats={reviewStats} />
      </main>
      <Footer />
    </TelemetryProvider>
  );
}