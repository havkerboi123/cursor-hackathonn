# Rack

Tinder-style shopping for Pakistani clothing brands. Swipe right to add to your
bag, left to skip. The feed learns your taste (brand / category / price band) and
re-ranks. One cart across Khaadi, Limelight, Outfitters, Sapphire, Gul Ahmed with
**one combined shipping fee**.

## Run

```bash
npm install
npm run dev
```

Open the printed localhost URL. Vite + React + TypeScript, no backend — mock data
in `src/products.ts`, taste model + cart persistence in `src/prefs.ts`
(localStorage).

## Layout

| File | What |
| --- | --- |
| `src/App.tsx` | State, deck filtering + ranking, cart |
| `src/components/Deck.tsx` | Swipe card stack (pointer drag + fling) |
| `src/components/FilterSheet.tsx` | Brand / size / price filters |
| `src/components/CartView.tsx` | Cart grouped by brand, combined-shipping math |
| `src/products.ts` | Mock catalogue + per-brand shipping |
| `src/prefs.ts` | `learn()`, `scoreProduct()`, `topTags()`, cart storage |
| `src/index.css` | All styling (design system: terracotta `#c65d3b`) |

## Split

- **UI:** `index.css`, component markup, animations
- **Functional:** real product data, checkout, auth, persistence, backend
