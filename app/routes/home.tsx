import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";
import Banner from "~/components/Banner";
import NavBar from "~/components/NavBar";
import Categories from "~/components/Categories";
// import HowItWorks from "~/components/HowItWorks";
import Footer from "~/components/Footer";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { getSession, getCart, cartCount } from "~/lib/cart.server";
import { sendTelemetry, parseUA, resolveSessionId, classifyReferrer } from "~/lib/telemetry.server";
import { Link } from "react-router";
import Vision from "~/components/Vision";
import "~/styling/Featured.css";
import TopBorderStrip from "~/components/Topborderstrip";

const vy = new VyEssentials();

export function headers(_: Route.HeadersArgs) {
  return {
    "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
  };
}

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "ভদ্রলোক — Wear your roots" },
    { name: "description", content: "Premium Bengali print-on-demand apparel" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  // Load cache, products, categories and session separately to avoid circular initializer typing
  await vy.ensureFreshCache();
  const products = vy.getLocalProducts();
  const categories = vy.getLocalCategories();
  const session = getSession(request.headers.get("Cookie"));

  const featured = products.filter((p: any) => p.is_featured).slice(0, 6);

  const cart = getCart(await session);
  const count = cartCount(cart);

  const ua = request.headers.get("user-agent") ?? "";
  const ref = request.headers.get("referer");
  sendTelemetry({
    event_type: "page_view",
    anon_session_id: resolveSessionId(request),
    page_path: "/",
    page_title: "ভদ্রলোক — Wear your roots",
    referrer_type: classifyReferrer(ref),
    ...parseUA(ua),
  });

  return { featured, categories, cartCount: count };
}

export default function Home() {
  const { featured, categories, cartCount: count } = useLoaderData<typeof loader>();

  return (
    <>
      <TopBorderStrip />
      <div style={{height: "0", overflow: "visible", position: "sticky", zIndex: "20", top: "1rem"}}>
        <NavBar cartCount={count} page="home" />
      </div>
      <Banner />
      <Vision />
      {/* <Categories categories={categories} /> */}
      <Categories />

      {featured.length > 0 && (
        <section className="featured-section">
          <span className="featured-eyebrow">Handpicked</span>
          <h2 className="featured-heading">Featured Products</h2>
          <div className="featured-grid">
            {featured.map((p) => {
              const onSale = p.compare_price && p.compare_price > p.price;
              const discountPct = onSale
                ? Math.round(100 - (p.price / p.compare_price!) * 100)
                : 0;
              return (
                <Link key={p.id} to={`/product/${p.slug}`} className="featured-card">
                  <div className="featured-card-image">
                    <img
                      src={p.images[0] ?? "https://placehold.co/400x400"}
                      alt={p.name}
                      loading="lazy"
                    />
                    {onSale && <span className="featured-card-badge">-{discountPct}%</span>}
                  </div>
                  <div className="featured-card-body">
                    <h3>{p.name}</h3>
                    <div className="featured-card-price-row">
                      <span className="featured-card-price">₹{p.price.toLocaleString("en-IN")}</span>
                      {onSale && (
                        <span className="featured-card-compare">
                          ₹{p.compare_price!.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
          <Link to="/shop" className="featured-view-all">Explore the full collection →</Link>
        </section>
      )}

      <Footer />
    </>
  );
}