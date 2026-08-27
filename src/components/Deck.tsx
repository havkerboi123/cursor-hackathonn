import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { Product } from "../types";

type Dir = "left" | "right";

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function CardFace({ p, behind }: { p: Product; behind?: boolean }) {
  return (
    <div className={"card-face" + (behind ? " behind" : "")}>
      <div
        className="card-photo"
        style={{
          background: `linear-gradient(150deg, ${p.colors[0]}, ${p.colors[1]})`,
        }}
      >
        <span className="card-emoji">{p.emoji}</span>
        <span className="brand-tag">{p.brand}</span>
        <div className="swipe-stamp like">ADD</div>
        <div className="swipe-stamp nope">SKIP</div>
      </div>
      <div className="card-info">
        <div className="card-row">
          <h2>{p.name}</h2>
          <span className="price">PKR {p.price.toLocaleString()}</span>
        </div>
        <div className="card-row sub">
          <span className="muted">{p.category}</span>
          <div className="size-pills">
            {p.sizes.map((s) => (
              <span key={s} className="size-pill">
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="ships">Ships from {p.shipsFrom}</div>
      </div>
    </div>
  );
}

export default function Deck({
  products,
  onSwipe,
  onEmpty,
}: {
  products: Product[];
  onSwipe: (p: Product, dir: Dir) => void;
  onEmpty: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, active: false, startX: 0, startY: 0 });

  const current = products[index];
  const next = products[index + 1];

  function setTransform(dx: number, animate: boolean) {
    const el = topRef.current;
    if (!el) return;
    el.style.transition = animate ? "transform .32s ease, opacity .32s ease" : "none";
    el.style.transform = `translate(${dx}px, ${dx * 0.05}px) rotate(${dx / 22}deg)`;
    el.style.setProperty("--like", String(clamp(dx / 110, -1, 1)));
  }

  function reset() {
    const el = topRef.current;
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = "";
    el.style.opacity = "1";
    el.style.setProperty("--like", "0");
  }

  function fling(dir: Dir) {
    const el = topRef.current;
    if (el) {
      el.style.transition = "transform .34s ease, opacity .34s ease";
      el.style.transform = `translate(${dir === "right" ? 720 : -720}px, 40px) rotate(${
        dir === "right" ? 26 : -26
      }deg)`;
      el.style.opacity = "0";
    }
    onSwipe(current, dir);
    window.setTimeout(() => {
      setIndex((i) => i + 1);
      reset();
    }, 300);
  }

  function onPointerDown(e: ReactPointerEvent) {
    drag.current = { x: 0, active: true, startX: e.clientX, startY: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: ReactPointerEvent) {
    if (!drag.current.active) return;
    drag.current.x = e.clientX - drag.current.startX;
    setTransform(drag.current.x, false);
  }
  function onPointerUp() {
    if (!drag.current.active) return;
    drag.current.active = false;
    const dx = drag.current.x;
    if (Math.abs(dx) > 105) fling(dx > 0 ? "right" : "left");
    else setTransform(0, true);
  }

  if (!current) return <div className="deck empty">{onEmpty}</div>;

  return (
    <div className="deck">
      {next && (
        <div className="card">
          <CardFace p={next} behind />
        </div>
      )}
      <div
        className="card top"
        ref={topRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <CardFace p={current} />
      </div>

      <div className="deck-actions">
        <button className="fab skip" onClick={() => fling("left")} aria-label="Skip">
          ✕
        </button>
        <button className="fab add" onClick={() => fling("right")} aria-label="Add to cart">
          ♥
        </button>
      </div>
    </div>
  );
}
