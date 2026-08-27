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

/** The controls themselves — reused in the mobile sheet and the desktop rail. */
export function FilterControls({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  return (
    <div className="filter-controls">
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

      <button className="ghost sm" onClick={() => onChange(DEFAULT_FILTERS)}>
        Reset filters
      </button>
    </div>
  );
}

export default function FilterSheet({
  open,
  filters,
  onChange,
  onClose,
  tasteNote,
}: {
  open: boolean;
  filters: Filters;
  onChange: (f: Filters) => void;
  onClose: () => void;
  tasteNote?: string;
}) {
  return (
    <div className={"sheet-wrap" + (open ? " open" : "")}>
      <div className="scrim" onClick={onClose} />
      <div className="sheet">
        <div className="sheet-handle" />
        <h3>Filters</h3>
        {tasteNote && <p className="taste-note">{tasteNote}</p>}
        <FilterControls filters={filters} onChange={onChange} />
        <button className="primary wide" onClick={onClose}>
          Show results
        </button>
      </div>
    </div>
  );
}
