/**
 * app/lib/marketplace-fields.ts
 *
 * The VarYar API now returns an optional `marketplace_fields` object on both
 * products and categories, carrying category-specific "addon" attributes
 * (e.g. garment_size, fabric, material, fit_type, neck_type, sleeve_length,
 * color_family for apparel products; season, gender, clothing_type for
 * categories). These fields are freeform per-business/per-category, so we
 * treat them as an open dictionary rather than a fixed schema — anything
 * present gets rendered, anything absent is simply skipped.
 *
 * The `@varyar/vy-ecom-core` package's shipped types (VyProduct / VyCategory)
 * don't declare this field yet, so we extend them locally here rather than
 * patching the dependency.
 */
import type { VyProduct, VyCategory } from "@varyar/vy-ecom-core";

/** Freeform addon bag returned by the API. Values are simple scalars or arrays of scalars. */
export type MarketplaceFields = Record<
  string,
  string | number | boolean | (string | number)[] | null | undefined
>;

/** VyProduct as returned by the live API, including the optional addons object. */
export type VyProductWithAddons = VyProduct & {
  marketplace_fields?: MarketplaceFields | null;
};

/** VyCategory as returned by the live API, including the optional addons object. */
export type VyCategoryWithAddons = VyCategory & {
  marketplace_fields?: MarketplaceFields | null;
};

/** Preferred display order + labels for well-known product addon keys. Unknown keys still render, just after these. */
const PRODUCT_FIELD_LABELS: Record<string, string> = {
  garment_size: "Size",
  fabric: "Fabric",
  material: "Material",
  fit_type: "Fit",
  neck_type: "Neck",
  sleeve_length: "Sleeve",
  color_family: "Color",
};

/** Preferred display order + labels for well-known category addon keys. */
const CATEGORY_FIELD_LABELS: Record<string, string> = {
  season: "Season",
  gender: "Gender",
  clothing_type: "Type",
};

function titleCase(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function labelFor(key: string, known: Record<string, string>): string {
  return known[key] ?? titleCase(key);
}

/** Human-readable string for a single addon value (handles arrays like garment_size: ["S","M","L"]). */
function formatValue(value: MarketplaceFields[string]): string | null {
  if (value === null || value === undefined) return null;
  if (Array.isArray(value)) {
    const items = value.filter((v) => v !== null && v !== undefined && String(v).trim() !== "");
    return items.length ? items.join(", ") : null;
  }
  const str = String(value).trim();
  return str === "" ? null : str;
}

export type AddonEntry = { key: string; label: string; value: string };

/**
 * Turn a raw marketplace_fields object into an ordered list of {label, value}
 * pairs ready for rendering: known keys first (in a fixed, sensible order),
 * then any other keys the API happens to send, alphabetically.
 */
function toEntries(
  fields: MarketplaceFields | null | undefined,
  known: Record<string, string>,
): AddonEntry[] {
  if (!fields || typeof fields !== "object") return [];

  const knownKeys = Object.keys(known);
  const presentKeys = Object.keys(fields);

  const ordered = [
    ...knownKeys.filter((k) => presentKeys.includes(k)),
    ...presentKeys.filter((k) => !knownKeys.includes(k)).sort(),
  ];

  const entries: AddonEntry[] = [];
  for (const key of ordered) {
    const value = formatValue(fields[key]);
    if (value === null) continue;
    entries.push({ key, label: labelFor(key, known), value });
  }
  return entries;
}

/** The marketplace_fields key that represents selectable sizes (rendered as an interactive picker, not static text). */
export const SIZE_FIELD_KEY = "garment_size";

/**
 * Ordered, display-ready addon list for a product's marketplace_fields.
 * Excludes `garment_size` — that's rendered separately as an interactive
 * size picker via `getProductSizeOptions()` so the customer can actually
 * choose a size instead of just seeing it printed as text.
 */
export function getProductAddons(product: Pick<VyProductWithAddons, "marketplace_fields">): AddonEntry[] {
  return toEntries(product.marketplace_fields, PRODUCT_FIELD_LABELS).filter(
    (entry) => entry.key !== SIZE_FIELD_KEY,
  );
}

/**
 * Selectable size options for a product, e.g. ["S", "M", "L", "XL"].
 * Handles both the normal case (garment_size is an array of options) and a
 * single-value case (garment_size is a lone string) by normalizing to a list.
 * Returns [] when the product has no size dimension at all (e.g. mugs, posters).
 */
export function getProductSizeOptions(product: Pick<VyProductWithAddons, "marketplace_fields">): string[] {
  const raw = product.marketplace_fields?.[SIZE_FIELD_KEY];
  if (raw === null || raw === undefined) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of list) {
    const s = String(v).trim();
    if (s && !seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
  }
  return out;
}

/** Ordered, display-ready addon list for a category's marketplace_fields. */
export function getCategoryAddons(category: Pick<VyCategoryWithAddons, "marketplace_fields">): AddonEntry[] {
  return toEntries(category.marketplace_fields, CATEGORY_FIELD_LABELS);
}
