import type { Route } from "./+types/home";
import { useLoaderData } from "react-router";
import Banner from "~/components/Banner";
import Categories from "~/components/Categories";
import HowItWorks from "~/components/HowItWorks";
import NavBar from "~/components/NavBar";
import Footer from "~/components/Footer";
import { VyEssentials } from "@varyar/vy-ecom-core";
import { getSession, getCart, cartCount } from "~/lib/cart.server";
import { sendTelemetry, parseUA, resolveSessionId, classifyReferrer } from "~/lib/telemetry.server";
import { Link } from "react-router";
import Vision from "~/components/Vision";
import BanglaChoritro from "~/components/BanglaChoritro";

const vy = new VyEssentials();

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "ভদ্রলোক — Wear your roots" },
    { name: "description", content: "Premium Bengali print-on-demand apparel" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  const [featured, categories, session] = await Promise.all([
    vy.getFeaturedProducts(6).catch(() => []),
    vy.getCategories().catch(() => []),
    getSession(request.headers.get("Cookie")),
  ]);

  const cart = getCart(session);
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
    <header>
      <NavBar cartCount={count} />
      <Banner />
      <Vision />
      <BanglaChoritro />
      <Categories categories={categories} />

      {featured.length > 0 && (
        <section className="px-8 py-12">
          <p className="text-l tracking-[0.25em] uppercase mb-6">Featured Products</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {featured.map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.slug}`}
                className="product-card"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="product-image">
                  <img
                    src={p.images[0] ?? "https://placehold.co/400x400"}
                    alt={p.name}
                    loading="lazy"
                  />
                </div>
                <div className="product-content">
                  <h2 style={{ fontSize: "1rem" }}>{p.name}</h2>
                  <div className="product-footer">
                    <span className="price">₹{p.price}</span>
                    <span className="buy-btn" style={{ fontSize: "0.85rem", padding: "0.6rem 1rem" }}>
                      View
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <HowItWorks />
      <Footer />
    </header>
  );
}