/**
 * app/lib/varyar.server.ts
 * Re-exports everything from @varyar/vy-ecom-core.
 * All existing route imports (getProducts, createBill, etc.) continue to work unchanged.
 */
export * from "@varyar/vy-ecom-core";
export { vy } from "@varyar/vy-ecom-core";
