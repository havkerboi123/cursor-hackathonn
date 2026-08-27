<div align="center">

# پسند · Pasand

**One swipe feed for every store.**
Discover clothes the way you discover everything else now — by swiping — then
check out **once**, from **one bag**, with **one shipping fee**, no matter how
many brands you bought from.

</div>

---

## The problem

Online fashion shopping is fragmented and exhausting:

- **Discovery is broken.** Every brand is a walled garden. To see what's new you
  open five sites, scroll five grids, and still miss things. There is no single
  place that shows you _clothes_ instead of _catalogues_.
- **Every store is a silo at checkout.** Like items from three labels? That's
  three carts, three logins, three delivery fees, three parcels, three
  "where is my order" pages.
- **Shipping punishes variety.** Buying one shirt from each of three stores can
  cost more in delivery than a fourth shirt would. So people don't — they
  over-buy from one brand or abandon the rest.
- **Feeds don't learn.** Retail "recommended for you" is based on what the store
  wants to move, not on a fast, honest signal of what _you_ actually like.

## The solution — Pasand

Pasand is an **aggregation layer** that sits on top of the stores, not another
store:

| | |
| --- | --- |
| **Swipe to discover** | One card at a time. Right = keep, left = skip. Tap for the full product. Feels like Tinder, works like a personal stylist. |
| **A feed that learns** | Every swipe updates a lightweight taste model (brand, category, price band). The deck re-orders itself in real time around what you keep — and shows _why_ ("Feed tuned to Kurta · J. · 3k–6k"). |
| **One bag across every brand** | Keep from Outfitters, Sapphire and J. in the same session — they land in a single bag, grouped by store. |
| **One combined shipping fee** | Pasand consolidates fulfilment. Three brands, three parcels behind the scenes, **one flat delivery charge** to you — and the bag shows you exactly how much that saved. |
| **Filters where they belong** | A brand strip along the top and a filter sheet for size and price. No sidebars, no clutter — the product is the screen. |

### Why it's new

- **A UX pattern from social, applied to multi-retailer commerce.** Swiping is
  the fastest preference-elicitation interface ever shipped. Nobody has pointed
  it at _cross-brand_ shopping with a shared cart.
- **Consolidated logistics as the wedge.** The combined-shipping model turns
  "buy from many brands" from the expensive option into the cheap one. That
  single mechanic is what makes an aggregator worth using instead of the brand
  apps.
- **On-device personalisation.** The taste model is transparent, instant, and
  private — it runs entirely in the browser, needs zero training data, and works
  from swipe one thanks to a cold-start blend with your onboarding picks.

### Not just Pakistan

Pasand launches with Pakistan's biggest labels (Outfitters, Sapphire, Gul Ahmed,
J., Khaadi) because that market has the fragmentation problem in its most acute
form. The architecture is **region- and brand-agnostic**: a new store — anywhere
in the world — is a row of data in `src/lib/products.ts`, not a code change. The
roadmap is global.

---

## Screenshots

| Onboarding | Swipe feed | Product detail | One bag |
| :---: | :---: | :---: | :---: |
| ![Onboarding](docs/screenshots/onboarding.png) | ![Swipe feed](docs/screenshots/feed.png) | ![Product detail](docs/screenshots/detail.png) | ![Bag](docs/screenshots/bag.png) |

_Regenerate with `npm run shots` (drives your local Chrome against the dev server)._

---

## How the feed works

The recommender is small, pure, and unit-tested. It lives in two files:

### `src/lib/recommender.ts` — the taste model

1. **Feature extraction** — each product becomes a sparse binary vector:
   `["brand:Sapphire", "category:Kurta", "price:3k–6k"]`.
2. **Online learning with recency decay** — `learn(taste, product, liked)` folds
   one swipe in and returns a new profile. A like adds `+1` to each feature, a
   skip `−0.6`. Every existing weight decays ~10% first, so **recent swipes
   dominate** and tastes can drift.
3. **Scoring** — `similarity()` is the cosine similarity between a product's
   feature vector and the learned weights, clamped to `[-1, 1]`.
4. **Cold-start blend** — `affinity()` mixes the learned score with an
   onboarding prior (the stores you picked at sign-up). It's 100% prior on swipe
   zero and hands fully over to the learned score by swipe 10.

### `src/lib/feed.ts` — the ordering

`buildDeck()` filters out anything you've handled or filtered away, then does a
small **Maximal Marginal Relevance** re-rank: it repeatedly places the card with
the best `affinity − diversity·redundancy`, where redundancy is the feature
overlap with the last few cards. Result: the top of the deck matches your taste
**without** showing you the same brand five times in a row. Fully deterministic
(id-hash tie-break) so the deck never reshuffles under you.

> The model is intentionally simple and swappable — a teammate is exploring a
> richer version behind the same `recommender.ts` interface.

---

## Feature list

- **Onboarding** — name, age, what you're shopping for, favourite stores → seeds
  the feed so card one is already relevant.
- **Swipe deck** — pointer-drag with live rotation, lift and a green/red tint;
  `LIKE` / `NOPE` stamps that pop as you cross the threshold; a three-deep card
  stack with parallax; spring fling on release.
- **Keyboard** — `←` skip, `→` keep. `Esc` closes overlays.
- **Tap for detail** — full-screen product modal with store, price, category,
  sizes, shipping origin, and a real out-link to the brand's product page.
- **Filters** — top brand strip + a sheet for size and price, with a live count.
- **One bag** — grouped by store, per-store vs. combined shipping, and the exact
  rupees saved.
- **Learns & explains** — "Feed tuned to …" chips update as you swipe.
- **Responsive** — one full-screen swipe surface from 320 px to desktop.
- **Accessible** — semantic landmarks, `aria-pressed` toggles, labelled
  controls, visible focus rings, and full `prefers-reduced-motion` support.
- **Works offline** — no backend. Catalogue is bundled; your profile, taste
  model and bag persist in `localStorage`.

---

## Tech & architecture

**React 19 + TypeScript (strict) + Vite. No runtime dependencies beyond React.**

```
src/
├─ lib/                 pure, framework-free, 100% unit-tested
│  ├─ types.ts          domain model
│  ├─ products.ts       catalogue + per-brand shipping (the only file a new brand touches)
│  ├─ recommender.ts    feature extraction, online learning, scoring, cold-start blend
│  ├─ feed.ts           filter + MMR diversity re-rank → the deck
│  ├─ filters.ts        filter model + predicate
│  ├─ bag.ts            group by store, combined-shipping math
│  └─ storage.ts        typed, versioned localStorage
├─ components/          presentational; no business logic
│  ├─ Onboarding.tsx  Deck.tsx  ProductDetail.tsx
│  ├─ FilterSheet.tsx  Bag.tsx  Wordmark.tsx
├─ App.tsx              state orchestration only
└─ index.css            design system + motion (Tinder-style gradient theme)
```

The rule: **all logic is a pure function in `src/lib`**, so it can be tested in
isolation and swapped without touching the UI. Components render state and raise
events. `App.tsx` wires them together and nothing else.

---

## Running it

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | typecheck + production build |
| `npm test` | 30 unit tests (Vitest) |
| `npm run lint` | oxlint |
| `npm run format` / `format:check` | Prettier |
| `npm run check` | typecheck + lint + test + build (what CI runs) |
| `npm run shots` | regenerate the README screenshots |

CI (`.github/workflows/ci.yml`) runs typecheck, lint, format check, tests and
build on every push and PR.

---

## How it maps to the brief

- **Innovation (25%)** — a genuinely new combination: swipe-based discovery + a
  transparent on-device taste model + cross-brand consolidated checkout and
  shipping. The shipping-consolidation mechanic is the part that makes the whole
  category viable, and it's the part nobody has built.
- **Functionality (20%)** — every flow is live end to end: onboarding → a feed
  that visibly learns and re-ranks → tap-through detail with real store links →
  filtering → a bag that does the combined-shipping maths. It's responsive,
  accessible, keyboard-driven, and backed by 30 passing tests.

---

## Roadmap

- Brand and region expansion (the data layer is already generic).
- Live store integrations (Shopify Storefront API, etc.) replacing the bundled
  catalogue.
- Real consolidated checkout and a fulfilment partner.
- Shared bags — swipe together, buy together.
- The richer recommender behind the current `recommender.ts` interface.

## License

MIT — see [LICENSE](LICENSE).
