/**
 * app/lib/telemetry.server.ts
 * Re-exports everything from @varyar/vy-ecom-telemetry/server.
 * sendTelemetry, sendTelemetryBatch, parseUA, classifyReferrer, resolveSessionId
 * all continue to work from existing route imports.
 */
export * from "@varyar/vy-ecom-telemetry/server";

// Legacy name alias — routes call sendTelemetry(); the package exports tel().send()
// Provide the flat function names so nothing breaks.
import { VyTelemetry } from "@varyar/vy-ecom-telemetry/server";

const _tel = new VyTelemetry();

export const sendTelemetry  = _tel.send.bind(_tel);
export const sendTelemetryBatch = _tel.sendBatch.bind(_tel);
