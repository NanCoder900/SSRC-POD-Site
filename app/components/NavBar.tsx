import { useState } from "react";
// import { useNavScroll } from "../hooks/useNavScroll";
import { Search, User, ShoppingBag } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useFetcher } from "react-router";
import { useRouteLoaderData } from "react-router";
import "~/styling/NavBar.css";

type Suggestion = {
  type: "product" | "category";
  id: string;
  label: string;
  href: string;
  image: string | null;
  price: number | null;
  currency: string | null;
};

const NAV_LINKS = [
  { label: "Shop",        href: "/shop" },
  { label: "Collections", href: "/categories" },
  { label: "About",       href: "/about" },
  { label: "Contact",  href: "/contact" },
];

const ICONS: Record<string, LucideIcon> = {
  search: Search,
  cart: ShoppingBag,
  account: User,
};

export default function NavBar({ page }: { page?: "home" | "shop" | "cart" | "account" | "NotFound" }) {
  // const visible = useNavScroll();
  const visible = true;
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const fetcher = useFetcher<{ suggestions: Suggestion[] }>();
  const rootData = useRouteLoaderData<{ cartCount: number }>("root");
  const cartCount = rootData?.cartCount ?? 0;

  const suggestions: Suggestion[] = fetcher.data?.suggestions ?? [];

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const q = e.target.value;
    setQuery(q);
    if (q.length >= 2) {
      fetcher.load(`/api/suggestions?q=${encodeURIComponent(q)}`);
    }
  }

  function closeSearch() {
    setShowSearch(false);
    setQuery("");
  }

  return (
    <>
      <nav className={`navbar ${visible ? "visible" : "hidden"} ${page}`}>
        <div className="navbar-container">
          {/* Hamburger — mobile left, hidden on md+ */}
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`hamburger ${menuOpen ? "open" : ""}`}
          >
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </button>

          {/* Logo */}
          <Link to="/" className="logo">ভদ্রলোক</Link>

          {/* Desktop nav links */}
          <ul className="desktop-nav">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link to={href} className="nav-link">{label}</Link>
              </li>
            ))}
          </ul>

          {/* Desktop icons */}
          <ul className="desktop-icons">
            <li>
              <button
                className="icon-btn"
                aria-label="search"
                onClick={() => setShowSearch((v) => !v)}
              >
                <ICONS.search size={18} />
              </button>
            </li>
            <li>
              <Link to="/cart" className="icon-btn cart-icon-btn" aria-label="cart">
                <ICONS.cart size={18} />
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </Link>
            </li>
            <li>
                <Link to="/account" className="icon-btn account-icon-btn" aria-label="account">
                  <ICONS.account size={18} />
                </Link>
            </li>
          </ul>

          {/* Mobile search trigger */}
          <button
            className="mobile-search"
            aria-label="Search"
            onClick={() => setShowSearch((v) => !v)}
          >
            <ICONS.search size={18} />
          </button>
        </div>

        {/* Search dropdown */}
        {showSearch && (
          <div className="search-dropdown">
            <input
              autoFocus
              type="text"
              className="search-dropdown-input"
              placeholder="Search products…"
              value={query}
              onChange={handleSearchChange}
              onKeyDown={(e) => {
                if (e.key === "Escape") closeSearch();
              }}
            />
            {suggestions.length > 0 && (
              <ul className="search-suggestions">
                {suggestions.map((s) => (
                  <li key={s.id}>
                    <Link to={s.href} className="suggestion-item" onClick={closeSearch}>
                      {s.image && (
                        <img src={s.image} alt={s.label} className="suggestion-img" />
                      )}
                      <span className="suggestion-label">
                        <span className="suggestion-type">{s.type}</span>
                        {s.label}
                      </span>
                      {s.price != null && (
                        <span className="suggestion-price">₹{s.price}</span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Mobile drawer */}
        <div className={`mobile-drawer ${menuOpen ? "open" : ""}`}>
          <ul className="mobile-drawer-content">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <Link to={href} onClick={() => setMenuOpen(false)} className="mobile-link">
                  {label}
                </Link>
              </li>
            ))}
            <li className="mobile-actions">
              <Link to="/cart" className="mobile-action-btn" onClick={() => setMenuOpen(false)}>
                <ICONS.cart size={18} />
                <span>Cart{cartCount > 0 ? ` (${cartCount})` : ""}</span>
              </Link>
              <Link to="/account" className="mobile-action-btn" aria-label="account">
                <ICONS.account size={18} />
                <span>Account</span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Backdrops */}
      {menuOpen && <div className="backdrop" onClick={() => setMenuOpen(false)} />}
      {showSearch && !menuOpen && <div className="backdrop" onClick={closeSearch} />}
    </>
  );
}