# Pasand

Tinder-style shopping for Pakistani clothing brands. Swipe right to keep (adds to
your bag), left to skip. The feed learns your **pasand** — brand, category, price
band — and re-ranks. One cart across Outfitters, Sapphire, Gul Ahmed, J. and
Khaadi with **one combined shipping fee**.

## Run

```bash
npm install
npm run dev
```

Open the printed localhost URL. Vite + React + TypeScript, no backend — catalogue
in `src/products.ts` (real product images + store links), taste model + cart
persistence in `src/prefs.ts` (localStorage).

## Layout

| File | What |
| --- | --- |
| `src/App.tsx` | State, deck filtering + ranking, bag, onboarding gate |
| `src/components/Onboarding.tsx` | Name / age / gender / favourite stores → seeds the feed |
| `src/components/Deck.tsx` | Swipe card stack (pointer drag + fling, tap = details) |
| `src/components/ProductDetail.tsx` | Full product modal with out-link to the store |
| `src/components/FilterSheet.tsx` | Brand / size / price filters |
| `src/components/CartView.tsx` | `BagContents` — bag grouped by brand, combined-shipping math |
| `src/products.ts` | 25-item menswear catalogue (5 per store) + per-brand shipping |
| `src/prefs.ts` | `learn()`, `scoreProduct()`, `topTags()`, profile + cart storage |
| `src/index.css` | All styling (Tinder pink→orange theme) |

## Split

- **UI:** `index.css`, component markup, animations
- **Functional:** real product feeds per store, checkout, auth, persistence, backend
