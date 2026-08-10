import { Link } from "react-router";
import type { Route } from "./+types/404";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import "~/styling/404.css";

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "ভদ্রলোক — Page Not Found" },
    { name: "description", content: "Premium Bengali print-on-demand apparel" },
  ];
}

export default function NotFound() {
  return (
    <div className="not-found-page">
      <NavBar page="NotFound" />

      <main className="not-found-main">
        <div className="not-found-inner">
          <span className="not-found-code">404</span>
          <p>
            Looks like you’ve taken a wrong turn.
            <br />
            Let's get you back to where you belong.
          </p>

          <Link to="/" className="not-found-btn">
            Go to home page <span>↗</span>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}