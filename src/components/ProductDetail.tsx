// Full-screen product view, opened by tapping a card. Because Pasand is an
// aggregator, the primary outbound action is "View on <brand>" — a real link
// to the store's own product page. Add / Skip here route through the same
// handleSwipe path as the deck so the recommender still learns from it.
import { useEffect } from "react";
import type { Product } from "../lib/types";

export default function ProductDetail({
  product,
  inBag,
  onClose,
  onAdd,
  onSkip,
}: {
  product: Product;
  inBag: boolean;
  onClose: () => void;
  onAdd: (p: Product) => void;
  onSkip: (p: Product) => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="pd-wrap" onClick={onClose}>
      <div className="pd-card" onClick={(e) => e.stopPropagation()}>
        <button className="pd-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div
          className="pd-photo"
          role="img"
          aria-label={`${product.name} by ${product.brand}`}
          style={{
            backgroundImage: `url("${product.image}"), linear-gradient(150deg, ${product.colors[0]}, ${product.colors[1]})`,
          }}
        />

        <div className="pd-body">
          <div className="pd-tags">
            <span className="chip store">{product.brand}</span>
            <span className="chip cat">{product.category}</span>
          </div>

          <h2>{product.name}</h2>
          <span className="pd-price">PKR {product.price.toLocaleString()}</span>

          <dl className="pd-specs">
            <div>
              <dt>Store</dt>
              <dd>{product.brand}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{product.category}</dd>
            </div>
            <div>
              <dt>Sizes</dt>
              <dd>{product.sizes.join(" · ")}</dd>
            </div>
            <div>
              <dt>Ships from</dt>
              <dd>
                {product.shipsFrom} · PKR {product.shipping}
              </dd>
            </div>
          </dl>

          <p className="muted">
            Part of the {product.brand} {product.category.toLowerCase()} edit.
            Add it to your bag and everything ships together for one flat fee.
          </p>

          <a
            className="pd-link"
            href={product.link}
            target="_blank"
            rel="noreferrer noopener"
          >
            View on {product.brand} ↗
          </a>

          <div className="pd-actions">
            <button className="ghost" onClick={() => onSkip(product)}>
              Skip
            </button>
            <button
              className="primary"
              disabled={inBag}
              onClick={() => onAdd(product)}
            >
              {inBag ? "In your bag" : "Add to bag"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
