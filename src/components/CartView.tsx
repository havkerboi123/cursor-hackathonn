import { COMBINED_SHIPPING } from "../products";
import type { Brand, CartItem } from "../types";

export function BagContents({
  items,
  onRemove,
}: {
  items: CartItem[];
  onRemove: (id: string) => void;
}) {
  const byBrand = items.reduce<Record<string, CartItem[]>>((acc, it) => {
    (acc[it.product.brand] ||= []).push(it);
    return acc;
  }, {});
  const brands = Object.keys(byBrand) as Brand[];

  const subtotal = items.reduce((s, it) => s + it.product.price, 0);
  const separateShipping = brands.reduce(
    (s, b) => s + byBrand[b][0].product.shipping,
    0,
  );
  const saved = Math.max(0, separateShipping - COMBINED_SHIPPING);
  const total = items.length ? subtotal + COMBINED_SHIPPING : 0;

  if (items.length === 0) {
    return (
      <p className="muted center pad">
        Nothing here yet. Swipe right on something you like.
      </p>
    );
  }

  return (
    <>
      <div className="cart-scroll">
        {brands.map((b) => (
          <div className="brand-group" key={b}>
            <div className="brand-group-head">
              <strong>{b}</strong>
              <span className="muted">
                Ships from {byBrand[b][0].product.shipsFrom} · PKR{" "}
                {byBrand[b][0].product.shipping}
              </span>
            </div>
            {byBrand[b].map((it) => (
              <div className="line-item" key={it.product.id}>
                <div
                  className="li-thumb"
                  style={{
                    backgroundImage: `url("${it.product.image}"), linear-gradient(150deg, ${it.product.colors[0]}, ${it.product.colors[1]})`,
                  }}
                />
                <div className="li-body">
                  <span className="li-name">{it.product.name}</span>
                  <span className="muted">Size {it.size}</span>
                </div>
                <div className="li-right">
                  <span>PKR {it.product.price.toLocaleString()}</span>
                  <button className="link" onClick={() => onRemove(it.product.id)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="summary">
        <div className="sum-row">
          <span>Subtotal</span>
          <span>PKR {subtotal.toLocaleString()}</span>
        </div>
        <div className="sum-row">
          <span>Combined shipping</span>
          <span>PKR {COMBINED_SHIPPING}</span>
        </div>
        {saved > 0 && (
          <div className="sum-row saved">
            <span>You saved</span>
            <span>
              PKR {saved.toLocaleString()} · {brands.length} stores
            </span>
          </div>
        )}
        <div className="sum-row total">
          <span>Total</span>
          <span>PKR {total.toLocaleString()}</span>
        </div>
        <button className="primary wide">Checkout</button>
      </div>
    </>
  );
}

export default function CartView({
  items,
  onRemove,
  onBack,
}: {
  items: CartItem[];
  onRemove: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="cart">
      <div className="cart-head">
        <button className="back" onClick={onBack}>
          ‹
        </button>
        <h2>Your bag · {items.length}</h2>
      </div>
      <BagContents items={items} onRemove={onRemove} />
    </div>
  );
}
