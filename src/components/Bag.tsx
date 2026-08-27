import { summariseBag } from "../lib/bag";
import type { CartItem } from "../lib/types";

/** The bag list + totals. Rendered inside the slide-in drawer. */
export default function BagContents({
  items,
  onRemove,
}: {
  items: CartItem[];
  onRemove: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <p className="muted center pad">
        Nothing here yet. Swipe right on something you like.
      </p>
    );
  }

  const { groups, subtotal, combinedShipping, saved, total } =
    summariseBag(items);

  return (
    <>
      <div className="cart-scroll">
        {groups.map((group) => (
          <div className="brand-group" key={group.brand}>
            <div className="brand-group-head">
              <strong>{group.brand}</strong>
              <span className="muted">
                Ships from {group.shipsFrom} · PKR {group.shipping}
              </span>
            </div>
            {group.items.map((it) => (
              <div className="line-item" key={it.product.id}>
                <div
                  className="li-thumb"
                  role="img"
                  aria-label={it.product.name}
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
                  <button
                    className="link"
                    onClick={() => onRemove(it.product.id)}
                  >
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
          <span>PKR {combinedShipping}</span>
        </div>
        {saved > 0 && (
          <div className="sum-row saved">
            <span>You saved</span>
            <span>
              PKR {saved.toLocaleString()} · {groups.length} stores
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
