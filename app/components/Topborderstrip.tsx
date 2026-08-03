import { useMemo } from "react";
import "~/styling/Topborderstrip.css";

const BORDER_CHARS =
  "অ আ ই ঈ উ ঊ ঋ এ ঐ ও ঔ ক খ গ ঘ ঙ চ ছ জ ঝ ঞ ট ঠ ড ঢ ণ ত থ দ ধ ন প ফ ব ভ ম য র ল শ ষ স হ ০ ১ ২ ৩ ৪ ৫ ৬ ৭ ৮ ৯";

export default function TopBorderStrip() {
  const lineContent = useMemo(
    () => Array.from({ length: 6 }).map(() => BORDER_CHARS).join("   "),
    []
  );

  return (
    <div className="top-strip">
      <div className="top-strip__corner" aria-hidden="true">
        ✺
      </div>

      <div className="top-strip__track">
        <p className="top-strip__text">{lineContent}</p>
      </div>

      <div className="top-strip__corner" aria-hidden="true">
        ✺
      </div>
    </div>
  );
}