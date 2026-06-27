import { useState } from "react"
import { useNavScroll } from "../hooks/useNavScroll"
import { Search, User, ShoppingCart } from "lucide-react"
import { Link } from "react-router";
import type { LucideIcon } from "lucide-react"
import "../styling/NavBar.css"

export default function NavBar() {
  const visible = useNavScroll();
  const [menuOpen, setMenuOpen] = useState(false);

  const icons: Record<string, LucideIcon> = {
    search: Search,
    cart: ShoppingCart,
    account: User,
  }

  return (
    <>
      <nav className={`navbar ${visible ? "visible" : "hidden"}`}>
        <div className="navbar-container">
          {/* Hamburger — mobile left, hidden on md+ */}
          <button
            onClick={() => setMenuOpen(prev => !prev)}
            className={`hamburger ${menuOpen ? "open" : ""}`}
          >
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </button>

          {/* Logo — centered on mobile via absolute, normal flow on md+ */}
          <div className="logo">
            BanglaPrint
          </div>

          {/* Desktop nav links */}

          <ul className="desktop-nav">
            <li><Link to="/shop" className="nav-link">Shop</Link></li>
            <li><Link to="#categories" className="nav-link">Categories</Link></li>
            <li><Link to="/about" className="nav-link">About</Link></li>
            <li><Link to="/contact" className="nav-link">Contact Us</Link></li>
          </ul>

          {/* Desktop icons — FIX 1: render icon components as JSX */}
          <ul className="desktop-icons">
            {["search", "cart", "account"].map((key) => {
              const Icon = icons[key]
              return (
                <li key={key}>
                  <button className="icon-btn" aria-label={key}>
                    <Icon size={18} />
                  </button>
                </li>
              )
            })}
          </ul>

          {/* Mobile: Search icon on the right — FIX 3: render icon instead of text */}
          <button
            className="mobile-search"
            aria-label="Search"
          >
            <Search size={18} />
          </button>

        </div>

        {/* Mobile dropdown drawer */}
        <div className={`
          mobile-drawer ${menuOpen ? "open" : ""}
        `}>
          <ul className="mobile-drawer-content">
            {["Shop", "Categories", "About", "Contact Us"].map((link) => (
              <li key={link}>
                <a
                  href={`#${link.split(" ")[0]}`}
                  onClick={() => setMenuOpen(false)}
                  className="mobile-link"
                >
                  {link}
                </a>
              </li>
            ))}
            <li className="mobile-actions">
              {/* FIX 1 (mobile): render icon components as JSX */}
              {["cart", "account"].map((key) => {
                const Icon = icons[key]
                return (
                  <button
                    key={key}
                    className="mobile-action-btn"
                    aria-label={key}
                  >
                    <Icon size={18} />
                    <span>{key}</span>
                  </button>
                )
              })}
            </li>
          </ul>
        </div>
      </nav>

      {/* Backdrop — closes menu on outside tap */}
      {menuOpen && (
        <div
          className="backdrop"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  )
}