import { useMemo, useState } from "react";
import CartView, { BagContents } from "./components/CartView";
import Deck from "./components/Deck";
import FilterSheet, {
  DEFAULT_FILTERS,
  FilterControls,
  type Filters,
} from "./components/FilterSheet";
import Onboarding from "./components/Onboarding";
import { useIsDesktop } from "./hooks";
import { PRODUCTS } from "./products";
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
import type { CartItem, Product, Size } from "./types";

type View = "swipe" | "cart";

export default function App() {
  const isDesktop = useIsDesktop();
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile());
  const [view, setView] = useState<View>("swipe");
  const [filtersOpen, setFiltersOpen] = useState(false);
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
    return p.sizes.find((s) => filters.sizes.includes(s)) ?? p.sizes[Math.floor(p.sizes.length / 2)];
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

  function completeOnboarding(p: Profile) {
    saveProfile(p);
    setProfile(p);
    setPrefs(prefsFromProfile(p));
    if (p.favBrands.length) {
      setFilters((f) => ({ ...f, brands: [] }));
    }
  }

  if (!profile) {
    return <Onboarding onDone={completeOnboarding} />;
  }

  const activeFilterCount =
    filters.brands.length + filters.sizes.length + (filters.maxPrice < 15000 ? 1 : 0);
  const tags = topTags(prefs);

  const emptyState = (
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
  );

  return (
    <div className={"site" + (isDesktop ? " desktop" : "")}>
      <header className="site-header">
        <div className="hdr-inner">
          <span className="logo">Rack</span>
          {isDesktop && (
            <nav className="hdr-nav">
              <span className="on">Discover</span>
              <span>New in</span>
              <span>Sale</span>
            </nav>
          )}
          <div className="hdr-actions">
            {!isDesktop && (
              <>
                <button
                  className={"icon-btn" + (activeFilterCount ? " badged" : "")}
                  onClick={() => setFiltersOpen(true)}
                  aria-label="Filters"
                >
                  ⚙{activeFilterCount > 0 && <i className="badge">{activeFilterCount}</i>}
                </button>
                <button
                  className={"icon-btn" + (cart.length ? " badged" : "")}
                  onClick={() => setView(view === "cart" ? "swipe" : "cart")}
                  aria-label="Bag"
                >
                  🛍{cart.length > 0 && <i className="badge">{cart.length}</i>}
                </button>
              </>
            )}
            {isDesktop && (
              <span className="hdr-bag">
                Bag <strong>{cart.length}</strong>
              </span>
            )}
          </div>
        </div>
      </header>

      {isDesktop ? (
        <main className="site-main">
          <aside className="rail">
            <div className="panel">
              <h3>{profile.name}’s taste</h3>
              {tags.length ? (
                <div className="taste-chips">
                  {tags.map((t) => (
                    <span className="taste-chip" key={t}>
                      {t}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="muted">
                  Swipe a few pieces — your feed re-orders around what you keep.
                </p>
              )}
            </div>
            <div className="panel">
              <h3>Filters</h3>
              <FilterControls filters={filters} onChange={setFilters} />
            </div>
          </aside>

          <section className="stage-col">
            <Deck key={round} products={deck} onSwipe={onSwipe} onEmpty={emptyState} />
            <p className="hint">
              <kbd>←</kbd> skip <span>·</span> <kbd>→</kbd> keep <span>·</span> or drag
              the card
            </p>
          </section>

          <aside className="rail">
            <div className="panel bag-panel">
              <h3>Your bag · {cart.length}</h3>
              <BagContents items={cart} onRemove={removeFromCart} />
            </div>
          </aside>
        </main>
      ) : (
        <main className="stage">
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
          {view === "swipe" ? (
            <Deck key={round} products={deck} onSwipe={onSwipe} onEmpty={emptyState} />
          ) : (
            <CartView
              items={cart}
              onRemove={removeFromCart}
              onBack={() => setView("swipe")}
            />
          )}
        </main>
      )}

      {!isDesktop && (
        <FilterSheet
          open={filtersOpen}
          filters={filters}
          onChange={setFilters}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </div>
  );
}
