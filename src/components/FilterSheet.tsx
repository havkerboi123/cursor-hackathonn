// Bottom-sheet filter panel: brand / size / price, plus a read-only line
// showing what the feed has learned so far. The brand chips here mirror the
// quick strip in the header — same state, two entry points.
import { DEFAULT_FILTERS, PRICE_CEILING, type Filters } from "../lib/filters";
import { ALL_BRANDS, ALL_SIZES } from "../lib/products";

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

/** The controls themselves — shared by the sheet body. */
function FilterControls({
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
            aria-pressed={filters.brands.includes(b)}
            onClick={() =>
              onChange({ ...filters, brands: toggle(filters.brands, b) })
            }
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
            aria-pressed={filters.sizes.includes(s)}
            onClick={() =>
              onChange({ ...filters, sizes: toggle(filters.sizes, s) })
            }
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
        max={PRICE_CEILING}
        step={500}
        aria-label="Maximum price"
        value={filters.maxPrice}
        onChange={(e) =>
          onChange({ ...filters, maxPrice: Number(e.target.value) })
        }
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
