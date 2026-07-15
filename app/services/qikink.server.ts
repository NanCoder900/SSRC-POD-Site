/**
 * app/services/qikink.server.ts
 *
 * Qikink Print-on-Demand service.
 *
 * SETUP:
 *   1. dashboard.qikink.com → Integration → Custom API → get keys + request Live access
 *   2. Add to .env:
 *        QIKINK_CLIENT_ID=your_client_id
 *        QIKINK_CLIENT_SECRET=your_client_secret
 *        QIKINK_ENV=sandbox   # or "live"
 *
 * API DOCS: https://documenter.getpostman.com/view/26157218/2sB3QKqpma
 */

import axios, { type AxiosInstance } from "axios";
import crypto from "node:crypto";
import http from "node:http";
import https from "node:https";

// Reuse TCP connections across requests instead of opening a fresh
// connection per API call (reduces TLS handshake latency).
const httpAgent = new http.Agent({ keepAlive: true });
const httpsAgent = new https.Agent({ keepAlive: true });

// ─── Config ───────────────────────────────────────────────────────────────────

const BASE_URL =
  process.env.QIKINK_ENV === "live"
    ? "https://api.qikink.com"
    : "https://sandbox.qikink.com";

const CLIENT_ID = process.env.QIKINK_CLIENT_ID!;
const CLIENT_SECRET = process.env.QIKINK_CLIENT_SECRET!;

if (!CLIENT_ID || !CLIENT_SECRET) {
  throw new Error(
    "Missing QIKINK_CLIENT_ID or QIKINK_CLIENT_SECRET in environment."
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface QikinkAddress {
  name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface QikinkOrderItem {
  sku: string;
  quantity: number;
  print_url?: string;
  variant?: string;
}

export interface QikinkCreateOrderPayload {
  /** Your internal DB order ID — Qikink sends this back in webhooks */
  reference_id: string;
  shipping_address: QikinkAddress;
  items: QikinkOrderItem[];
}

export interface QikinkOrder {
  order_id: string;
  reference_id: string;
  status: QikinkOrderStatus;
  tracking_number?: string;
  courier?: string;
  created_at: string;
}

export type QikinkOrderStatus =
  | "pending"
  | "processing"
  | "printed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "returned";

export interface QikinkWebhookEvent {
  event:
    | "order.shipped"
    | "order.delivered"
    | "order.cancelled"
    | "order.returned";
  order_id: string;
  reference_id: string;
  status: QikinkOrderStatus;
  tracking_number?: string;
  courier?: string;
  timestamp: string;
}

// ─── Token Cache (in-memory) ──────────────────────────────────────────────────

let _cachedToken: string | null = null;
let _tokenExpiresAt = 0;

async function getAccessToken(): Promise<string> {
  const now = Date.now();

  if (_cachedToken && now < _tokenExpiresAt - 60_000) {
    return _cachedToken;
  }

  const res = await axios.post(`${BASE_URL}/api/token`, {
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
  }, { httpAgent, httpsAgent });

  // Adjust field names to match Qikink's actual token response
  const { access_token, expires_in } = res.data;

  _cachedToken = access_token as string;
  _tokenExpiresAt = now + (expires_in ?? 3600) * 1000;

  return _cachedToken;
}

// ─── Axios Client ─────────────────────────────────────────────────────────────

async function getClient(): Promise<AxiosInstance> {
  const token = await getAccessToken();

  return axios.create({
    baseURL: BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    httpAgent,
    httpsAgent,
  });
}

// ─── API Methods ──────────────────────────────────────────────────────────────

/**
 * Push a new order to Qikink for fulfillment.
 * Call this AFTER payment is confirmed via Cashfree webhook.
 */
export async function createQikinkOrder(
  payload: QikinkCreateOrderPayload
): Promise<QikinkOrder> {
  const client = await getClient();

  try {
    const res = await client.post("/api/orders", payload);
    return res.data as QikinkOrder;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(
        `Qikink createOrder failed [${err.response?.status}]: ${JSON.stringify(err.response?.data)}`
      );
    }
    throw err;
  }
}

/**
 * Fetch the current status of a Qikink order.
 */
export async function getQikinkOrder(
  qikinkOrderId: string
): Promise<QikinkOrder> {
  const client = await getClient();

  try {
    const res = await client.get(`/api/orders/${qikinkOrderId}`);
    return res.data as QikinkOrder;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(
        `Qikink getOrder failed [${err.response?.status}]: ${JSON.stringify(err.response?.data)}`
      );
    }
    throw err;
  }
}

/**
 * Cancel a Qikink order (only before it enters "processing").
 */
export async function cancelQikinkOrder(
  qikinkOrderId: string
): Promise<void> {
  const client = await getClient();

  try {
    await client.post(`/api/orders/${qikinkOrderId}/cancel`);
  } catch (err) {
    if (axios.isAxiosError(err)) {
      throw new Error(
        `Qikink cancelOrder failed [${err.response?.status}]: ${JSON.stringify(err.response?.data)}`
      );
    }
    throw err;
  }
}

/**
 * Verify an incoming Qikink webhook signature.
 * Confirm the exact header name from your Qikink dashboard.
 */
export function verifyQikinkWebhook(
  rawBody: string,
  signature: string
): boolean {
  if (!signature) return false;

  const expected = crypto
    .createHmac("sha256", CLIENT_SECRET)
    .update(rawBody)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(signature, "hex")
    );
  } catch {
    // timingSafeEqual throws if buffers are different lengths
    return false;
  }
}