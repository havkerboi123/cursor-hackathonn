import { ALL_BRANDS, ALL_SIZES } from "../products";
import type { Brand, Size } from "../types";

export interface Filters {
  brands: Brand[];
  sizes: Size[];
  maxPrice: number;
}

export const DEFAULT_FILTERS: Filters = { brands: [], sizes: [], maxPrice: 15000 };

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export default function FilterSheet({
  open,
  filters,
  onChange,
  onClose,
}: {
  open: boolean;
  filters: Filters;
  onChange: (f: Filters) => void;
  onClose: () => void;
}) {
  return (
    <div className={"sheet-wrap" + (open ? " open" : "")}>
      <div className="scrim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <h3>Filters</h3>

        <label>Brands</label>
        <div className="chips">
          {ALL_BRANDS.map((b) => (
            <button
              key={b}
              className={"chip" + (filters.brands.includes(b) ? " on" : "")}
              onClick={() => onChange({ ...filters, brands: toggle(filters.brands, b) })}
            >
              {b}
            </button>
          ))}
        </div>

        <label>Size</label>
        <div className="chips">
          {ALL_SIZES.map((s) => (
            <button
              key={s}
              className={"chip" + (filters.sizes.includes(s) ? " on" : "")}
              onClick={() => onChange({ ...filters, sizes: toggle(filters.sizes, s) })}
            >
              {s}
            </button>
          ))}
        </div>

        <label>
          Max price · <strong>PKR {filters.maxPrice.toLocaleString()}</strong>
        </label>
        <input
          type="range"
          min={1000}
          max={15000}
          step={500}
          value={filters.maxPrice}
          onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
        />

        <div className="sheet-actions">
          <button className="ghost" onClick={() => onChange(DEFAULT_FILTERS)}>
            Reset
          </button>
          <button className="primary" onClick={onClose}>
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
