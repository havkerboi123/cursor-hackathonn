import { useMemo, useState } from "react";
import { BagContents } from "./components/CartView";
import Deck from "./components/Deck";
import FilterSheet, {
  DEFAULT_FILTERS,
  type Filters,
} from "./components/FilterSheet";
import Onboarding from "./components/Onboarding";
import ProductDetail from "./components/ProductDetail";
import { ALL_BRANDS, PRODUCTS } from "./products";
import {
  learn,
  loadCart,
  loadPrefs,
  loadProfile,
  prefsFromProfile,
  resetPrefs,
  saveCart,
  saveProfile,
  scoreProduct,
  topTags,
  type Profile,
} from "./prefs";
import type { Brand, CartItem, Product, Size } from "./types";

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [passed, setPassed] = useState<string[]>([]);
  const [round, setRound] = useState(0);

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
    return (
      p.sizes.find((s) => filters.sizes.includes(s)) ??
      p.sizes[Math.floor(p.sizes.length / 2)]
    );
  }

  function onSwipe(p: Product, dir: "left" | "right") {
    setPrefs((prev) => learn(prev, p, dir === "right"));
    if (dir === "right") {
      setCart((prev) => {
        if (prev.some((c) => c.product.id === p.id)) return prev;
        const next = [...prev, { product: p, size: pickSize(p) }];
        saveCart(next);
        return next;
      });
    } else {
      setPassed((prev) => (prev.includes(p.id) ? prev : [...prev, p.id]));
    }
  }

  function removeFromCart(id: string) {
    setCart((prev) => {
      const next = prev.filter((c) => c.product.id !== id);
      saveCart(next);
      return next;
    });
  }

  function toggleBrand(b: Brand) {
    setFilters((f) => ({
      ...f,
      brands: f.brands.includes(b)
        ? f.brands.filter((x) => x !== b)
        : [...f.brands, b],
    }));
  }

  function startOver() {
    setPassed([]);
    setPrefs(resetPrefs());
    setRound((r) => r + 1);
  }

  function completeOnboarding(p: Profile) {
    saveProfile(p);
    setProfile(p);
    setPrefs(prefsFromProfile(p));
  }

  if (!profile) {
    return <Onboarding onDone={completeOnboarding} />;
  }

  const activeFilterCount =
    filters.brands.length +
    filters.sizes.length +
    (filters.maxPrice < 15000 ? 1 : 0);
  const tags = topTags(prefs);

  const emptyState = (
    <div className="empty-state">
      <div className="empty-emoji">✨</div>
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
  );

  return (
    <div className="app">
      <header className="bar">
        <span className="logo">Pasand</span>
        <div className="bar-actions">
          <button
            className={"pill-btn" + (activeFilterCount ? " active" : "")}
            onClick={() => setFiltersOpen(true)}
          >
            Filters{activeFilterCount > 0 && <b>{activeFilterCount}</b>}
          </button>
          <button className="pill-btn" onClick={() => setBagOpen(true)}>
            <span className="bag-ico">🛍</span>
            <b>{cart.length}</b>
          </button>
        </div>
      </header>

      <div className="quickfilters">
        {ALL_BRANDS.map((b) => (
          <button
            key={b}
            className={"qf-chip" + (filters.brands.includes(b) ? " on" : "")}
            onClick={() => toggleBrand(b)}
          >
            {b}
          </button>
        ))}
      </div>

      <main className="swipe-area">
        <Deck
          key={round}
          products={deck}
          onSwipe={onSwipe}
          onOpen={setDetail}
          onEmpty={emptyState}
        />
      </main>

      <FilterSheet
        open={filtersOpen}
        filters={filters}
        onChange={setFilters}
        onClose={() => setFiltersOpen(false)}
        tasteNote={tags.length ? `Feed tuned to ${tags.join(" · ")}` : undefined}
      />

      <div className={"drawer-wrap" + (bagOpen ? " open" : "")}>
        <div className="scrim" onClick={() => setBagOpen(false)} />
        <aside className="drawer">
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
          <BagContents items={cart} onRemove={removeFromCart} />
        </aside>
      </div>

      {detail && (
        <ProductDetail
          product={detail}
          inBag={inCart.has(detail.id)}
          onClose={() => setDetail(null)}
          onAdd={(p) => {
            onSwipe(p, "right");
            setDetail(null);
          }}
          onSkip={(p) => {
            onSwipe(p, "left");
            setDetail(null);
          }}
        />
      )}
    </div>
  );
}
