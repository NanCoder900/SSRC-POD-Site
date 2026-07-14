/**
 * POST /api/telemetry-relay
 *
 * Same-origin relay for client-side telemetry.
 * The browser posts here so the VARYAR_INBOUND_API_KEY never
 * touches the client. We forward to VarYar's inbound endpoint.
 *
 * Accepts the same body shape as POST /api/inbound/telemetry on VarYar:
 *   { anon_session_id, event_type, ... }    — single event
 *   { events: [...] }                       — batch (up to 100)
 *
 * business_uid is injected server-side from env.
 *
 * Returns 204 No Content on success so client payloads are minimal.
 */

import { data } from "react-router";
import type { Route } from "./+types/api.telemetry-relay";

export async function action({ request }: Route.ActionArgs) {
  // Only accept POST
  if (request.method !== "POST") {
    return data({ error: "Method not allowed" }, { status: 405 });
  }

  const url = process.env.VARYAR_TELEMETRY_URL;
  const uid = process.env.VARYAR_BUSINESS_UID;
  const key = process.env.VARYAR_INBOUND_API_KEY;

  if (!url || !uid || !key) {
    // Telemetry disabled — silently accept and discard
    return new Response(null, { status: 204 });
  }

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    body = JSON.parse(text);
  } catch {
    return data({ error: "Invalid JSON" }, { status: 400 });
  }

  // Inject business_uid — never trust client to send this
  const forwardBody = JSON.stringify({ business_uid: uid, ...body });

  try {
    const res = await fetch(url, {
      method:  "POST",
      headers: {
        "Content-Type":  "application/json",
        "X-VarYar-Key":  key,
      },
      body:   forwardBody,
      signal: AbortSignal.timeout(6000),
    });

    // Forward non-2xx back to client for debugging in dev
    if (!res.ok && process.env.NODE_ENV === "development") {
      const detail = await res.text().catch(() => "");
      console.warn(`[telemetry-relay] VarYar returned ${res.status}:`, detail);
    }
  } catch (err) {
    // Swallow — telemetry must never break the storefront
    if (process.env.NODE_ENV === "development") {
      console.warn("[telemetry-relay] forward failed:", (err as Error)?.message ?? err);
    }
  }

  return new Response(null, { status: 204 });
}

// Reject GET
export async function loader() {
  return data({ error: "Method not allowed" }, { status: 405 });
}
