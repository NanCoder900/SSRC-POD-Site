/**
 * /product/:slug — Product detail page.
 * Data sourced from VarYar Ecommerce (read-only).
 */

import { useLoaderData, Link, useFetcher } from "react-router";
import { data } from "react-router";
import { useState } from "react";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { getSession, commitSession, getCart, setCart, addToCart } from "~/lib/cart.server";
import { sendTelemetry, parseUA, resolveSessionId, classifyReferrer } from "~/lib/telemetry.server";
import type { Route } from "./+types/product";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import TelemetryProvider from "~/components/TelemetryProvider";
import { AddonSpecList, SizePicker } from "~/components/MarketplaceAddons";
import { getProductAddons, getProductSizeOptions, type VyProductWithAddons } from "~/lib/marketplace-fields";

const vy = new VyEssentials();

export function meta({ data: loaderData }: Route.MetaArgs) {
  const p = (loaderData as { product: { name: string; short_desc: string | null } } | null)?.product;
  return [
    { title: p ? `${p.name} — ভদ্রলোক` : "Product — ভদ্রলোক" },
    { name: "description", content: p?.short_desc ?? "Premium Bengali print-on-demand product" },
  ];
}

export async function loader({ request, params }: Route.LoaderArgs) {
  const { slug } = params;
  const product = await vy.getProductBySlug(slug);
  if (!product) throw data(null, { status: 404 });

  const category = product.category_id
    ? await vy.getCategoryById(product.category_id).catch(() => null)
    : null;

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

  return { product, category };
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

  return data({ ok: false, error: "Unknown intent" }, { status: 400 });
}

export default function ProductPage() {
  const { product, category } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();

  const isAdding = fetcher.state !== "idle";
  const addedOk = fetcher.data && "ok" in fetcher.data && fetcher.data.ok;
  const addError = fetcher.data && "error" in fetcher.data ? fetcher.data.error : null;
  const mainImage = product.images[0] ?? "https://placehold.co/600x600";
  const addons = getProductAddons(product as VyProductWithAddons);
  const sizeOptions = getProductSizeOptions(product as VyProductWithAddons);
  const [selectedSize, setSelectedSize] = useState<string | null>(
    sizeOptions.length === 1 ? sizeOptions[0] : null,
  );
  const sizeRequiredButMissing = sizeOptions.length > 0 && !selectedSize;

  return (
    <TelemetryProvider productId={product.id} categoryId={product.category_id ?? undefined}>
      <NavBar />
      <main className="product-detail-page">
        <div className="product-detail-container">
          {/* Image gallery */}
          <div className="product-gallery">
            <div className="product-main-image">
              <img src={mainImage} alt={product.name} />
            </div>
            {product.images.length > 1 && (
              <div className="product-thumbnails">
                {product.images.map((img, i) => (
                  <img key={i} src={img} alt={`${product.name} ${i + 1}`} />
                ))}
              </div>
            )}
          </div>

          {/* Info panel */}
          <div className="product-info">
            {category && (
              <Link to={`/shop?category=${category.id}`} className="product-category-badge">
                {category.name}
              </Link>
            )}

            <h1 className="product-title">{product.name}</h1>

            <div className="product-pricing">
              <span className="product-price">₹{product.price}</span>
              {product.compare_price && product.compare_price > product.price && (
                <>
                  <span className="product-compare-price">₹{product.compare_price}</span>
                  <span className="product-discount-badge">
                    {Math.round((1 - product.price / product.compare_price) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            {product.short_desc && (
              <p className="product-short-desc">{product.short_desc}</p>
            )}

            <div className="product-stock">
              {product.stock > 0 || product.stock_policy === "allow" ? (
                <span className="in-stock">✓ In Stock{product.stock > 0 && ` (${product.stock} left)`}</span>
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

              {addError && <div className="checkout-error">{addError}</div>}

              <div className="qty-row">
                <label htmlFor="quantity" className="qty-label">Qty</label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min={1}
                  max={Math.max(product.stock, 10)}
                  defaultValue={1}
                  className="qty-input"
                />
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
          </div>
        </div>

        {product.description && (
          <div className="product-description-section">
            <h2>About this product</h2>
            <p>{product.description}</p>
          </div>
        )}
      </main>
      <Footer />
    </TelemetryProvider>
  );
}