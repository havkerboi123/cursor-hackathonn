import { useEffect, useMemo, useState } from "react";
import BagContents from "./components/Bag";
import Deck from "./components/Deck";
import FilterSheet from "./components/FilterSheet";
import Onboarding from "./components/Onboarding";
import ProductDetail from "./components/ProductDetail";
import Wordmark from "./components/Wordmark";
import {
  activeFilterCount,
  DEFAULT_FILTERS,
  type Filters,
} from "./lib/filters";
import { buildDeck } from "./lib/feed";
import { ALL_BRANDS, PRODUCTS } from "./lib/products";
import {
  emptyTaste,
  learn,
  type SwipeKind,
  tasteFromProfile,
  topTags,
} from "./lib/recommender";
import {
  loadCart,
  loadProfile,
  loadTaste,
  saveCart,
  saveProfile,
  saveTaste,
} from "./lib/storage";
import type { Brand, CartItem, Product, Profile, Size } from "./lib/types";

/**
 * App is the only stateful component. Everything below it is presentational and
 * every decision it makes is delegated to a pure function in `src/lib`, so the
 * interesting logic stays testable and this file stays a wiring diagram.
 *
 * MVP scope: state lives in React + localStorage, not a backend. That's a
 * deliberate call — the whole product thesis (swipe discovery + one bag + one
 * shipping fee) is demonstrable client-side, and it keeps the demo installable
 * as a static site. The seams for a real API are the `src/lib` modules.
 */
export default function App() {
  // --- persisted domain state (rehydrated from localStorage on first render) ---
  const [profile, setProfile] = useState<Profile | null>(loadProfile);
  const [taste, setTaste] = useState(loadTaste);
  const [cart, setCart] = useState<CartItem[]>(loadCart);

  // --- session-only state ---
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  // ids the user swiped away this session; kept in state (not persisted) so
  // "Start over" can bring them back.
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  // bumped by "Start over" purely to remount <Deck> and reset its internal index.
  const [resetNonce, setResetNonce] = useState(0);

  // --- transient UI state ---
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);

  // Persist each slice as it changes. Doing this in effects (rather than inside
  // the setState updaters) keeps the reducers pure and free of I/O.
  useEffect(() => saveTaste(taste), [taste]);
  useEffect(() => saveCart(cart), [cart]);
  useEffect(() => {
    if (profile) saveProfile(profile);
  }, [profile]);

  const inBag = useMemo(
    () => new Set(cart.map((item) => item.product.id)),
    [cart],
  );

  // A product is out of the deck once it's been bagged or swiped away.
  const excludeIds = useMemo(() => {
    const ids = new Set(skipped);
    for (const id of inBag) ids.add(id);
    return ids;
  }, [skipped, inBag]);

  // The curated feed. Recomputes only when an input actually changes, and every
  // swipe changes `taste`, so the deck re-ranks live as you use it.
  const deck = useMemo(
    () => buildDeck({ all: PRODUCTS, filters, taste, profile, excludeIds }),
    [filters, taste, profile, excludeIds],
  );

  // Auto-pick a size: honour the size filter if one is set, else the middle
  // size. MVP stand-in for a real size picker.
  function preferredSize(p: Product): Size {
    return (
      p.sizes.find((s) => filters.sizes.includes(s)) ??
      p.sizes[Math.floor(p.sizes.length / 2)]
    );
  }

  // Single entry point for every swipe, from the deck, the buttons, or the
  // detail modal. Feeds the recommender first; only a "like" reaches the bag.
  function handleSwipe(product: Product, kind: SwipeKind) {
    setTaste((prev) => learn(prev, product, kind));
    if (kind === "like") {
      setCart((prev) =>
        prev.some((it) => it.product.id === product.id)
          ? prev // guard against double-add from the modal
          : [...prev, { product, size: preferredSize(product) }],
      );
    } else {
      setSkipped((prev) => new Set(prev).add(product.id));
    }
  }

  function removeFromBag(id: string) {
    setCart((prev) => prev.filter((it) => it.product.id !== id));
  }

  function toggleBrand(brand: Brand) {
    setFilters((f) => ({
      ...f,
      brands: f.brands.includes(brand)
        ? f.brands.filter((b) => b !== brand)
        : [...f.brands, brand],
    }));
  }

  // Wipe the learned model and bring every skipped card back — handy for the
  // demo, and the honest "reset my recommendations" affordance.
  function startOver() {
    setSkipped(new Set());
    setTaste(emptyTaste());
    setResetNonce((n) => n + 1);
  }

  // First run: no profile yet → show onboarding. Its answers seed the taste
  // model so the very first card is already relevant (see tasteFromProfile).
  if (!profile) {
    return (
      <Onboarding
        onDone={(p) => {
          setProfile(p);
          setTaste(tasteFromProfile(p));
        }}
      />
    );
  }

  const filterCount = activeFilterCount(filters);
  const tags = topTags(taste);

  return (
    <div className="app">
      <header className="bar">
        <Wordmark className="logo" />
        <div className="bar-actions">
          <button
            className={"pill-btn" + (filterCount ? " active" : "")}
            onClick={() => setFiltersOpen(true)}
          >
            Filters{filterCount > 0 && <b>{filterCount}</b>}
          </button>
          <button
            className="pill-btn"
            onClick={() => setBagOpen(true)}
            aria-label={`Open bag, ${cart.length} item${cart.length === 1 ? "" : "s"}`}
          >
            <span className="bag-ico" aria-hidden="true">
              🛍
            </span>
            <b key={cart.length} className="bag-count">
              {cart.length}
            </b>
          </button>
        </div>
      </header>

      <div className="quickfilters">
        {ALL_BRANDS.map((brand) => (
          <button
            key={brand}
            className={
              "qf-chip" + (filters.brands.includes(brand) ? " on" : "")
            }
            aria-pressed={filters.brands.includes(brand)}
            onClick={() => toggleBrand(brand)}
          >
            {brand}
          </button>
        ))}
      </div>

      <main className="swipe-area">
        <Deck
          key={resetNonce}
          products={deck}
          onSwipe={handleSwipe}
          onOpen={setDetail}
          onEmpty={
            <div className="empty-state">
              <div className="empty-emoji" aria-hidden="true">
                ✨
              </div>
              <h3>That’s everything for now</h3>
              <p className="muted">
                {cart.length
                  ? `${cart.length} item${cart.length > 1 ? "s" : ""} waiting in your bag.`
                  : "Loosen the filters or start over."}
              </p>
              <button className="primary" onClick={startOver}>
                Start over
              </button>
            </div>
          }
        />
      </main>

      <FilterSheet
        open={filtersOpen}
        filters={filters}
        onChange={setFilters}
        onClose={() => setFiltersOpen(false)}
        tasteNote={
          tags.length ? `Feed tuned to ${tags.join(" · ")}` : undefined
        }
      />

      <div className={"drawer-wrap" + (bagOpen ? " open" : "")}>
        <div className="scrim" onClick={() => setBagOpen(false)} />
        <aside className="drawer" aria-label="Your bag">
          <div className="drawer-head">
            <h3>Your bag · {cart.length}</h3>
            <button
              className="drawer-close"
              onClick={() => setBagOpen(false)}
              aria-label="Close bag"
            >
              ✕
            </button>
          </div>
          <BagContents items={cart} onRemove={removeFromBag} />
        </aside>
      </div>

      {detail && (
        <ProductDetail
          product={detail}
          inBag={inBag.has(detail.id)}
          onClose={() => setDetail(null)}
          onAdd={(p) => {
            handleSwipe(p, "like");
            setDetail(null);
          }}
          onSkip={(p) => {
            handleSwipe(p, "pass");
            setDetail(null);
          }}
        />
      )}
    </div>
  );
}
