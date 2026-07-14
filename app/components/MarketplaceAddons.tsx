import type { AddonEntry } from "~/lib/marketplace-fields";

/** Interactive size picker, used on the product detail page. Renders one button per size. */
export function SizePicker({
  sizes,
  selected,
  onSelect,
}: {
  sizes: string[];
  selected: string | null;
  onSelect: (size: string) => void;
}) {
  if (!sizes.length) return null;
  return (
    <div className="product-size-picker">
      <span className="product-size-picker-label">Size</span>
      <div className="product-size-options" role="radiogroup" aria-label="Select size">
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={selected === size}
            className={`product-size-option${selected === size ? " selected" : ""}`}
            onClick={() => onSelect(size)}
          >
            {size}
          </button>
        ))}
      </div>
      {!selected && <p className="product-size-hint">Please select a size</p>}
    </div>
  );
}

/** Spec-sheet style list, used on the product detail page (fabric, size, fit, ...). */
export function AddonSpecList({ addons }: { addons: AddonEntry[] }) {
  if (!addons.length) return null;
  return (
    <dl className="product-addons">
      {addons.map((a) => (
        <div className="product-addon-row" key={a.key}>
          <dt>{a.label}</dt>
          <dd>{a.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Compact pill row, used on category cards (season, gender, clothing type). */
export function AddonBadgeRow({ addons }: { addons: AddonEntry[] }) {
  if (!addons.length) return null;
  return (
    <div className="category-addons">
      {addons.map((a) => (
        <span className="category-addon-badge" key={a.key} title={a.label}>
          {a.value}
        </span>
      ))}
    </div>
  );
}
