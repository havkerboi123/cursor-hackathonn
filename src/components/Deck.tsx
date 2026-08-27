import { useEffect, useRef, useState } from "react";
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
          backgroundImage: `url("${p.image}"), linear-gradient(150deg, ${p.colors[0]}, ${p.colors[1]})`,
        }}
      >
        <div className="card-top">
          <span className="chip store">{p.brand}</span>
          <span className="chip cat">{p.category}</span>
          <span className="chip info">Tap for details</span>
        </div>

        <div className="tint like" />
        <div className="tint nope" />
        <div className="stamp like">LIKE</div>
        <div className="stamp nope">NOPE</div>

        <div className="card-bottom">
          <div className="cb-row">
            <h2>{p.name}</h2>
            <span className="price">PKR {p.price.toLocaleString()}</span>
          </div>
          <div className="cb-row meta">
            <span className="store-line">{p.brand}</span>
            <div className="size-pills">
              {p.sizes.map((s) => (
                <span key={s} className="size-pill">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Deck({
  products,
  onSwipe,
  onOpen,
  onEmpty,
}: {
  products: Product[];
  onSwipe: (p: Product, dir: Dir) => void;
  onOpen: (p: Product) => void;
  onEmpty: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, active: false, startX: 0 });
  const busy = useRef(false);

  const current = products[index];
  const next = products[index + 1];

  function paint(dx: number, animate: boolean) {
    const el = topRef.current;
    if (!el) return;
    el.style.transition = animate
      ? "transform .3s ease, opacity .3s ease"
      : "none";
    el.style.transform = `translate(${dx}px, ${Math.abs(dx) * 0.04}px) rotate(${
      dx / 18
    }deg)`;
    el.style.setProperty("--like", String(clamp(dx / 120, -1, 1)));
  }

  function resetStyle() {
    const el = topRef.current;
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = "";
    el.style.opacity = "1";
    el.style.setProperty("--like", "0");
  }

  function fling(dir: Dir) {
    if (!current || busy.current) return;
    busy.current = true;
    const el = topRef.current;
    if (el) {
      el.style.transition = "transform .35s ease, opacity .35s ease";
      el.style.transform = `translate(${
        dir === "right" ? 140 : -140
      }vw, 12vh) rotate(${dir === "right" ? 22 : -22}deg)`;
      el.style.opacity = "0";
    }
    onSwipe(current, dir);
    window.setTimeout(() => {
      setIndex((i) => i + 1);
      resetStyle();
      busy.current = false;
    }, 300);
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") fling("right");
      else if (e.key === "ArrowLeft") fling("left");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  function onDown(e: ReactPointerEvent) {
    drag.current = { x: 0, active: true, startX: e.clientX };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onMove(e: ReactPointerEvent) {
    if (!drag.current.active) return;
    drag.current.x = e.clientX - drag.current.startX;
    paint(drag.current.x, false);
  }
  function onUp() {
    if (!drag.current.active) return;
    drag.current.active = false;
    const dx = drag.current.x;
    if (Math.abs(dx) > 110) fling(dx > 0 ? "right" : "left");
    else if (Math.abs(dx) < 6 && !busy.current) {
      paint(0, false);
      onOpen(current);
    } else paint(0, true);
  }

  if (!current) return <div className="deck empty">{onEmpty}</div>;

  return (
    <div className="deck">
      <div className="card-stack">
        {next && (
          <div className="card">
            <CardFace p={next} behind />
          </div>
        )}
        <div
          className="card top"
          ref={topRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <CardFace p={current} />
        </div>
      </div>

      <div className="deck-actions">
        <button className="fab skip" onClick={() => fling("left")} aria-label="Skip">
          ✕
        </button>
        <button
          className="fab add"
          onClick={() => fling("right")}
          aria-label="Add to cart"
        >
          ♥
        </button>
      </div>
    </div>
  );
}
