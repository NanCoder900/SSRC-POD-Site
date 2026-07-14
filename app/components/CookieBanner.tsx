/**
 * app/components/CookieBanner.tsx
 *
 * GDPR/privacy-friendly cookie consent banner.
 *
 * – On accept  → sets localStorage "vy_cookie_consent" = "accepted"
 * – On decline → sets localStorage "vy_cookie_consent" = "declined"
 *
 * TelemetryProvider reads this value and skips all tracking when "declined".
 * The banner re-appears only if no preference has been saved yet.
 */

import { useEffect, useState } from "react";

type Consent = "accepted" | "declined" | null;

const STORAGE_KEY = "vy_cookie_consent";

export function getConsentState(): Consent {
    try {
        const v = localStorage.getItem(STORAGE_KEY);
        if (v === "accepted" || v === "declined") return v;
        return null;
    } catch {
        return null;
    }
}

function setConsentState(value: "accepted" | "declined") {
    try {
        localStorage.setItem(STORAGE_KEY, value);
    } catch {
        // localStorage blocked — treat as declined (safe default)
    }
}

type Props = {
    onConsent: (accepted: boolean) => void;
};

export default function CookieBanner({ onConsent }: Props) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Show only if no prior decision exists
        if (getConsentState() === null) setVisible(true);
    }, []);

    if (!visible) return null;

    function accept() {
        setConsentState("accepted");
        setVisible(false);
        onConsent(true);
    }

    function decline() {
        setConsentState("declined");
        setVisible(false);
        onConsent(false);
    }

    return (
        <div
            role="dialog"
            aria-label="Cookie consent"
            aria-live="polite"
            style={{
                position: "fixed",
                bottom: 20,
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 9999,
                width: "min(92vw, 480px)",
                background: "#0f1117",
                border: "1px solid rgba(255,255,255,0.10)",
                borderRadius: 14,
                padding: "18px 20px",
                boxShadow: "0 8px 40px rgba(0,0,0,0.55)",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                fontFamily: "Inter, system-ui, sans-serif",
            }}
        >
            <p style={{ margin: 0, fontSize: 13.5, color: "rgba(255,255,255,0.80)", lineHeight: 1.55 }}>
                We use analytics cookies to understand how visitors use ভদ্রলোক — page views,
                scroll depth, and purchase funnels. No personal data is ever sold or shared.
            </p>

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button
                    onClick={decline}
                    style={{
                        padding: "8px 18px",
                        borderRadius: 8,
                        border: "1px solid rgba(255,255,255,0.18)",
                        background: "transparent",
                        color: "rgba(255,255,255,0.65)",
                        fontSize: 13,
                        cursor: "pointer",
                        fontFamily: "inherit",
                    }}
                >
                    Decline
                </button>
                <button
                    onClick={accept}
                    style={{
                        padding: "8px 20px",
                        borderRadius: 8,
                        border: "none",
                        background: "#22c55e",
                        color: "#000",
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: "pointer",
                        fontFamily: "inherit",
                    }}
                >
                    Accept
                </button>
            </div>
        </div>
    );
}