/**
 * app/components/TelemetryProvider.tsx
 *
 * Client-side continuous telemetry wrapper.
 *
 * – Reads cookie consent from localStorage ("vy_cookie_consent").
 *   All tracking is skipped when the value is "declined".
 * – Passes document.title as page_title with every event.
 * – Re-evaluates consent live when the user responds to the CookieBanner.
 *
 * Drop <TelemetryProvider> anywhere in the tree.
 */

import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { initTelemetry } from "@varyar/vy-ecom-telemetry";
import CookieBanner, { getConsentState } from "~/components/CookieBanner";

type Props = {
  productId?: string;
  categoryId?: string;
  children?: React.ReactNode;
};

function getOrCreateSessionId(): string {
  try {
    const key = "vy_sid";
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anon-" + Math.random().toString(36).slice(2);
  }
}

export default function TelemetryProvider({ productId, categoryId, children }: Props) {
  const location = useLocation();
  const cleanupFn = useRef<(() => void) | null>(null);

  // Track whether consent has been granted this session.
  // Initialise from localStorage so users who already accepted don't see the banner.
  const [consented, setConsented] = useState<boolean>(() => {
    // Server-render safe: returns false on SSR, corrected on first client paint
    if (typeof window === "undefined") return false;
    return getConsentState() === "accepted";
  });

  // Correct consent state after hydration (handles pre-existing localStorage values)
  useEffect(() => {
    setConsented(getConsentState() === "accepted");
  }, []);

  useEffect(() => {
    if (!consented) {
      // User hasn't accepted — clean up any lingering listeners and bail
      if (cleanupFn.current) {
        cleanupFn.current();
        cleanupFn.current = null;
      }
      return;
    }

    // Clean up previous page's listeners
    if (cleanupFn.current) {
      cleanupFn.current();
      cleanupFn.current = null;
    }

    const sessionId = getOrCreateSessionId();
    // document.title is updated by React Router's meta() before this effect runs
    const pageTitle = typeof document !== "undefined" ? document.title : undefined;

    cleanupFn.current = initTelemetry({
      sessionId,
      pagePath: location.pathname + location.search,
      pageTitle,
      productId,
      categoryId,
    });

    return () => {
      if (cleanupFn.current) {
        cleanupFn.current();
        cleanupFn.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search, productId, categoryId, consented]);

  return (
    <>
      {children}
      {/* Banner only shown when no consent decision is stored */}
      <CookieBanner onConsent={(accepted) => setConsented(accepted)} />
    </>
  );
}