# Pasand — judging notes

A guided read of the project for reviewers. Every claim here is checkable in the
repo; file paths are given so you can jump straight to the evidence.

**One line:** Pasand is a swipe-to-shop feed that spans every clothing brand,
learns your taste from each swipe, and checks out from **one bag with one
combined shipping fee**.

Live: `npm install && npm run dev`. Verify the whole repo in one command:
`npm run check` (typecheck + lint + format + 32 tests + production build).

---

## 1. The problem is real, large, and unsolved

Buying clothes online across brands today means:

- **Five apps, five carts, five checkouts.** Every label is a walled garden.
  There is no single surface that shows you _clothes_ instead of _catalogues_.
- **Shipping punishes variety.** One shirt from each of three stores can cost
  more in delivery than a fourth shirt would. So shoppers over-buy from one
  brand or abandon the rest.
- **Feeds don't actually learn.** Store "recommended for you" optimises for what
  the store wants to move, not for a fast, honest read of what _you_ like.

This isn't a toy problem. It's the daily friction of e-commerce fashion, it
compounds in markets with many strong domestic brands, and nobody has solved the
_cross-brand_ version of it.

## 2. What's genuinely new (innovation)

Three ideas combined in a way that hasn't been shipped:

| Idea | Why it's novel |
| --- | --- |
| **Swipe discovery across brands** | Swiping is the fastest preference-elicitation UI ever built. Dating apps and single-store gimmicks have used it; nobody has pointed it at a *multi-retailer* feed with a shared cart. |
| **Consolidated logistics as the wedge** | Pasand charges **one flat delivery fee** for a bag that spans any number of stores, and shows the rupees saved (`src/lib/bag.ts`). This single mechanic flips "buy from many brands" from the expensive option to the cheap one — it's the reason an aggregator beats the brand apps. |
| **Four-direction, reasoned swipes** | Right = keep, left = pass, **up = "too pricey"**, **down = "not my style"**. Up and down are *targeted* negatives: "too pricey" pushes down the price-band signal only; "not my style" pushes down the category only (`SWIPE_DELTAS` in `src/lib/recommender.ts`). The model learns _why_ you rejected something, not just that you did. |

### The recommender is a real algorithm, not a stub

`src/lib/recommender.ts` (pure, 17 unit tests):

1. **Feature extraction** — each product → sparse vector
   `["brand:Sapphire", "category:Kurta", "price:3k–6k"]`.
2. **Online learning with recency decay** — `learn()` folds one swipe in and
   returns a new profile; every existing weight decays ~10% first, so **recent
   swipes dominate** and taste can drift.
3. **Cosine similarity** scoring, clamped to `[-1, 1]`.
4. **Cold-start blend** — `affinity()` mixes the learned score with an
   onboarding prior (stores picked at sign-up); 100% prior on swipe zero,
   fully learned by swipe ten.

`src/lib/feed.ts` then does a **Maximal Marginal Relevance** re-rank so the deck
matches your taste _without_ showing five of one brand in a row. Fully
deterministic (id-hash tie-break) so the deck never reshuffles under you.

> The model is deliberately small and sits behind one interface, so it can be
> upgraded without touching the UI.

## 3. Functionality — it works end to end

Every flow is live, not mocked UI:

- **Onboarding** (`src/components/Onboarding.tsx`) — name, age, what you're
  shopping for, favourite stores → seeds the taste model so card one is already
  relevant.
- **Swipe deck** (`src/components/Deck.tsx`) — pointer drag with live rotation,
  lift, colour tint and pop-in stamps; three-deep parallax card stack; spring
  fling; tap a card for detail; `←/→/↑/↓` arrow-key parity.
- **The feed visibly learns** — the "Feed tuned to Kurta · J. · 3k–6k" line
  updates as you swipe, and the deck re-orders in real time.
- **Product detail** (`src/components/ProductDetail.tsx`) — full modal with
  store, price, category, sizes, shipping origin, and a **real out-link to the
  brand's product page**.
- **Filters** — top brand strip + a sheet for size and price, with a live count.
- **One bag** (`src/components/Bag.tsx` + `src/lib/bag.ts`) — grouped by store,
  per-store vs. combined shipping, and the exact amount saved across N stores.
- **Persistence** — profile, taste model and bag survive reload
  (`src/lib/storage.ts`, versioned keys).

**Catalogue:** 25 real products across 5 brands. Outfitters, Gul Ahmed and J.
use the stores' actual product images; every product links to the genuine
product or store page (see `src/lib/products.ts`).

## 4. UI/UX — deliberately crafted, then polished

- **One full-screen swipe surface** on every breakpoint — 320 px phone to
  desktop. No responsive "shrink the website" compromise; the product _is_ the
  screen.
- **Tinder-style visual language** — pink→orange gradient (`#FF7854 → #FD267D`)
  so the swipe metaphor reads instantly; Figtree UI type; an Urdu **پسند**
  wordmark lockup.
- **Motion pass** (`src/index.css`, "MOTION & POLISH" section) — card entrance
  spring, three-layer stack parallax, drag lift + rotation, `LIKE / NOPE / TOO
  PRICEY / NOT MY STYLE` stamps that scale with drag distance, bag-count pop,
  staggered onboarding reveal, fling easing.
- **Accessibility** — semantic landmarks, `aria-pressed` on every toggle chip,
  labelled icon buttons, `role="img"` + labels on image cards, visible
  `:focus-visible` rings, and a full `prefers-reduced-motion` block that
  disables every animation.

## 5. Engineering quality

- **React 19 + TypeScript in `strict` mode**, plus `noImplicitReturns`,
  `noUnusedLocals/Parameters` (`tsconfig.app.json`).
- **Clean architecture** — all logic is a pure function in `src/lib` (domain
  model, catalogue, recommender, feed ordering, filters, bag maths, storage).
  Components are presentational. `App.tsx` is wiring only. This is why the
  interesting parts are unit-testable.
- **32 unit tests** (`src/lib/*.test.ts`, Vitest) covering the recommender's
  learning/decay/scoring/cold-start, the MMR feed ordering, filter predicates,
  and the combined-shipping maths.
- **CI** (`.github/workflows/ci.yml`) runs typecheck, oxlint, Prettier check,
  tests and build on every push and PR.
- **No runtime dependencies beyond React.** Ships as a static site.
- **Comments throughout** explain intent and call out MVP trade-offs
  explicitly rather than hiding them.

## 6. Honest scope

What's intentionally MVP, and why it's the right call for a hackathon:

- **No backend.** The entire thesis (swipe discovery + one bag + one shipping
  fee) is demonstrable client-side, and it keeps the demo installable as a
  static page. The `src/lib` modules are the seams where real store APIs and a
  fulfilment partner slot in.
- **Bundled catalogue** instead of live store APIs. The data layer is already
  brand- and region-agnostic — a new store anywhere in the world is a row in
  `products.ts`, not a code change.
- **Auto-picked size** stands in for a full size selector.

## 7. How it maps to the brief

- **Innovation (25%)** — a new combination: cross-brand swipe discovery + a
  transparent on-device taste model with reasoned rejections + consolidated
  checkout and shipping. The shipping-consolidation mechanic is what makes the
  whole category viable and is the part nobody has built.
- **Functionality (20%)** — every flow works end to end: onboarding → a feed
  that visibly learns and re-ranks → tap-through detail with real store links →
  filtering → a bag that does the combined-shipping maths. Responsive,
  accessible, keyboard-driven, 32 passing tests, green CI.

## 8. Roadmap

- Brand and region expansion (data layer is already generic).
- Live store integrations (Shopify Storefront API, etc.).
- Real consolidated checkout + a fulfilment partner.
- Shared bags — swipe together, buy together.
- A richer recommender behind the current interface.
