
import { useMemo } from "react";
import "~/styling/Banner.css";

// Decorative frame content: repeating Bengali vowels, consonants, and numerals.
// Duplicated so the strip tiles seamlessly regardless of viewport size.
const BORDER_CHARS =
  "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ ০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯";

function BorderStrip({ orientation }: { orientation: "horizontal" | "vertical" }) {
  // Horizontal strips scroll as one continuous line of text.
  const lineContent = useMemo(
    () => Array.from({ length: 3 }).map(() => BORDER_CHARS).join(" "),
    []
  );

  // Vertical strips stack individual glyphs top-to-bottom, upright —
  // avoids rendering Bengali conjuncts sideways via writing-mode, which
  // breaks complex script shaping.
  const tokens = useMemo(
    () => Array.from({ length: 5 }).flatMap(() => BORDER_CHARS.split(" ")),
    []
  );

  if (orientation === "horizontal") {
    return (
      <div className="border-strip border-strip--horizontal">
        <p className="border-strip__text">{lineContent}</p>
      </div>
    );
  }

  return (
    <div className="border-strip border-strip--vertical">
      <div className="border-strip__column">
        {tokens.map((char, i) => (
          <span className="border-strip__glyph" key={i}>
            {char}
          </span>
        ))}
      </div>
    </div>
  );
}

function CornerOrnament() {
  return (
    <div className="corner-ornament" aria-hidden="true">
      ✺
    </div>
  );
}

function HeritageBadge() {
  return (
    <div className="badge" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="badge__ring">
        <defs>
          <path
            id="badge-circle-path"
            d="M 100, 100 m -78, 0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0"
          />
        </defs>
        <text className="badge__ring-text">
          <textPath href="#badge-circle-path" startOffset="0%">
            ROOTED IN HERITAGE &#8226; MADE FOR TODAY &#8226;
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 48 48" className="badge__flower">
        <path
          d="M24 6c3 6 3 10 0 14 -3-4-3-8 0-14Z
             M24 42c-3-6-3-10 0-14 3 4 3 8 0 14Z
             M6 24c6-3 10-3 14 0 -4 3-8 3-14 0Z
             M42 24c-6 3-10 3-14 0 4-3 8-3 14 0Z
             M11 11c5 1 8 4 10 8 -5 0-8-3-10-8Z
             M37 37c-5-1-8-4-10-8 5 0 8 3 10 8Z
             M11 37c5-1 8-4 10-8 -5 0-8 3-10 8Z
             M37 11c-5 1-8 4-10 8 5 0 8-3 10-8Z"
          fill="currentColor"
        />
        <circle cx="24" cy="24" r="3.5" fill="currentColor" />
      </svg>
    </div>
  );
}

export default function Banner() {
  return (
    <div className="frame">
      {/* Corners */}
      {/* <div className="frame__corner frame__corner--tl">
        <CornerOrnament />
      </div>
      <div className="frame__corner frame__corner--tr">
        <CornerOrnament />
      </div> */}
      <div className="frame__corner frame__corner--bl">
        <CornerOrnament />
      </div>
      <div className="frame__corner frame__corner--br">
        <CornerOrnament />
      </div>

      {/* Edges */}
      {/* <div className="frame__edge frame__edge--top">
        <BorderStrip orientation="horizontal" />
      </div> */}
      <div className="frame__edge frame__edge--bottom">
        <BorderStrip orientation="horizontal" />
      </div>
      <div className="frame__edge frame__edge--left">
        <BorderStrip orientation="vertical" />
      </div>
      <div className="frame__edge frame__edge--right">
        <BorderStrip orientation="vertical" />
      </div>

      {/* Content */}
      <div className="frame__content">

        <main className="hero">
          <div className="hero__copy">
            <span className="hero__watermark" aria-hidden="true">
              অ
            </span>

            <h1 className="hero__heading">
              <span className="hero__heading-line hero__heading-line--dark">
                Wear<br/>your
              </span>
              <span className="hero__heading-line hero__heading-line--accent">
                Roots.
              </span>
            </h1>

            <span className="hero__rule" aria-hidden="true" />

            <div className="banner-subtext">
				<div>
				<p className="hero__subheading">
				  Premium apparel celebrating
				  <br />
				  Bengali culture, art &amp; language.
				</p>
				<div className="hero__actions">
				  <a href="/shop" className="btn btn--solid">
					Shop Now
				  </a>
				  <a href="/collections" className="btn btn--outline">
					Explore Collections
				  </a>
				</div>
				</div>
				<HeritageBadge />
			</div>
          </div>

          <div className="hero__media">
            {/* Circular color-wash accent behind the portrait */}
            <div className="hero__media-wash" aria-hidden="true" />

            {/*
              PLACEHOLDER — replace the image below with the real photograph.
              Keep the wrapper's aspect ratio / object-fit so the crop matches
              the reference (portrait orientation, subject off-center right).
            */}
            <div className="hero__media-frame">
              <img
                src="/images/hero-portrait.jpg"
                alt="Image"
                className="hero__media-img"
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}