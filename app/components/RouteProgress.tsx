import { useEffect, useState } from "react";
import { useNavigation } from "react-router";

/**
 * Slim top-of-viewport progress bar shown for the duration of ANY
 * client-side navigation (route change, loader revalidation, or action
 * submission) — the same idea as GitHub/YouTube's top bar.
 *
 * This exists so individual pages don't have to invent their own
 * "am I currently navigating" logic (which is what caused the shop
 * grid to render skeleton cards while navigating *away* to a product
 * page, or on unrelated navigations). Pages can still show localized
 * skeletons for their *own* data loading, but app-wide navigation
 * feedback belongs here, once, for every route including the very
 * first client-side navigation of a session ("cold start").
 */
export default function RouteProgress() {
  const navigation = useNavigation();
  const isNavigating = navigation.state !== "idle";
  const [visible, setVisible] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let growTimer: ReturnType<typeof setInterval> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    if (isNavigating) {
      setVisible(true);
      setPct(12);
      growTimer = setInterval(() => {
        setPct((p) => (p >= 88 ? p : p + (88 - p) * 0.15));
      }, 180);
    } else {
      setPct(100);
      hideTimer = setTimeout(() => {
        setVisible(false);
        setPct(0);
      }, 250);
    }

    return () => {
      if (growTimer) clearInterval(growTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [isNavigating]);

  if (!visible) return null;

  return (
    <div className="route-progress-track" aria-hidden="true">
      <div
        className="route-progress-bar"
        style={{ width: `${pct}%`, opacity: isNavigating ? 1 : 0 }}
      />
    </div>
  );
}
