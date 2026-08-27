import { useMemo, useState } from "react";
import CartView from "./components/CartView";
import Deck from "./components/Deck";
import FilterSheet, { DEFAULT_FILTERS, type Filters } from "./components/FilterSheet";
import { PRODUCTS } from "./products";
import {
  learn,
  loadCart,
  loadPrefs,
  resetPrefs,
  saveCart,
  scoreProduct,
  topTags,
} from "./prefs";
import type { CartItem, Product, Size } from "./types";

type View = "swipe" | "cart";

export default function App() {
  const [view, setView] = useState<View>("swipe");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [passed, setPassed] = useState<string[]>([]);
  const [round, setRound] = useState(0); // bump to rebuild the deck

  const inCart = useMemo(() => new Set(cart.map((c) => c.product.id)), [cart]);

  const deck = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      if (inCart.has(p.id) || passed.includes(p.id)) return false;
      if (filters.brands.length && !filters.brands.includes(p.brand)) return false;
      if (filters.sizes.length && !p.sizes.some((s) => filters.sizes.includes(s)))
        return false;
      if (p.price > filters.maxPrice) return false;
      return true;
    });
    return list
      .map((p) => ({ p, s: scoreProduct(prefs, p) }))
      .sort((a, b) => b.s - a.s || a.p.id.localeCompare(b.p.id))
      .map((x) => x.p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, prefs, inCart, passed, round]);

  function pickSize(p: Product): Size {
    const match = p.sizes.find((s) => filters.sizes.includes(s));
    return match ?? p.sizes[Math.floor(p.sizes.length / 2)];
  }

  function onSwipe(p: Product, dir: "left" | "right") {
    setPrefs((prev) => learn(prev, p, dir === "right"));
    if (dir === "right") {
      setCart((prev) => {
        const next = [...prev, { product: p, size: pickSize(p) }];
        saveCart(next);
        return next;
      });
    } else {
      setPassed((prev) => [...prev, p.id]);
    }
  }

  function removeFromCart(id: string) {
    setCart((prev) => {
      const next = prev.filter((c) => c.product.id !== id);
      saveCart(next);
      return next;
    });
  }

  function startOver() {
    setPassed([]);
    setPrefs(resetPrefs());
    setRound((r) => r + 1);
  }

  const activeFilterCount =
    filters.brands.length +
    filters.sizes.length +
    (filters.maxPrice < 15000 ? 1 : 0);
  const tags = topTags(prefs);

  return (
    <div className="phone">
      <header className="topbar">
        <span className="logo">Rack</span>
        <div className="topbar-actions">
          <button
            className={"icon-btn" + (activeFilterCount ? " badged" : "")}
            onClick={() => setFiltersOpen(true)}
            aria-label="Filters"
          >
            ⚙
            {activeFilterCount > 0 && <i className="badge">{activeFilterCount}</i>}
          </button>
          <button
            className={"icon-btn" + (cart.length ? " badged" : "")}
            onClick={() => setView(view === "cart" ? "swipe" : "cart")}
            aria-label="Cart"
          >
            🛍
            {cart.length > 0 && <i className="badge">{cart.length}</i>}
          </button>
        </div>
      </header>

      {tags.length > 0 && view === "swipe" && (
        <div className="taste">
          <span className="muted">Learning your taste:</span>
          {tags.map((t) => (
            <span className="taste-chip" key={t}>
              {t}
            </span>
          ))}
        </div>
      )}

      <main className="stage">
        {view === "swipe" ? (
          <Deck
            key={round}
            products={deck}
            onSwipe={onSwipe}
            onEmpty={
              <div className="empty-state">
                <div className="empty-emoji">🧺</div>
                <h3>That’s the whole rack</h3>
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
        ) : (
          <CartView
            items={cart}
            onRemove={removeFromCart}
            onBack={() => setView("swipe")}
          />
        )}
      </main>

      <FilterSheet
        open={filtersOpen}
        filters={filters}
        onChange={setFilters}
        onClose={() => setFiltersOpen(false)}
      />
    </div>
  );
}
