import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { SwipeKind } from "../lib/recommender";
import type { Product } from "../lib/types";

/**
 * The swipe deck.
 *
 * Four directions, each a distinct signal for the recommender:
 *   → like    keep it (goes in the bag)
 *   ← pass    not for me
 *   ↑ pricey  like the look, too expensive
 *   ↓ style   wrong style for me
 *
 * Design note: while a drag is in progress we mutate the top card's inline
 * style directly instead of going through React state. A pointermove fires
 * dozens of times a second; re-rendering the tree on each one would jank on a
 * phone. React still owns *what* is in the deck — this component only owns the
 * transient "card being dragged" transform. It's the standard trade for
 * 60fps drag and, for an MVP, the right amount of complexity.
 */

const SWIPE_THRESHOLD = 105; // px of drag before a release counts as a swipe
const TAP_SLOP = 6; // px of drift still treated as a tap, not a drag
const EXIT_MS = 300; // keep in sync with the fling transition below

// Read once at module load; the app doesn't need to react to it changing.
const reducedMotion =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function CardFace({ p, depth = 0 }: { p: Product; depth?: number }) {
  return (
    <div className={"card-face" + (depth ? ` behind behind-${depth}` : "")}>
      <div
        className="card-photo"
        role="img"
        aria-label={`${p.name} by ${p.brand}`}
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
        <div className="tint pricey" />
        <div className="tint style" />
        <div className="stamp like">LIKE</div>
        <div className="stamp nope">NOPE</div>
        <div className="stamp pricey">TOO PRICEY</div>
        <div className="stamp style">NOT MY STYLE</div>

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

const EXIT_TRANSFORM: Record<SwipeKind, string> = {
  like: "translate(150vw, 8vh) rotate(24deg)",
  pass: "translate(-150vw, 8vh) rotate(-24deg)",
  pricey: "translate(0, -140vh) rotate(-6deg)",
  style: "translate(0, 140vh) rotate(6deg)",
};

export default function Deck({
  products,
  onSwipe,
  onOpen,
  onEmpty,
}: {
  products: Product[];
  onSwipe: (p: Product, kind: SwipeKind) => void;
  onOpen: (p: Product) => void;
  onEmpty: ReactNode;
}) {
  // Pointer into `products`. The deck itself is rebuilt by the parent; this
  // just walks forward through it.
  const [index, setIndex] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, y: 0, active: false, startX: 0, startY: 0 });
  // Locks input while a card is flying out so a fast second swipe can't skip a card.
  const busy = useRef(false);

  const current = products[index];
  const next = products[index + 1]; // rendered behind for depth
  const after = products[index + 2]; // and one more, faintly

  // Apply the drag transform + expose --like / --vert to CSS, which drives the
  // tint and stamp opacity. One axis wins so diagonal drags read cleanly.
  function paint(dx: number, dy: number, settle: boolean) {
    const el = topRef.current;
    if (!el) return;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    el.style.transition = settle
      ? "transform .32s cubic-bezier(.22,1,.36,1)"
      : "none";
    const lift = drag.current.active ? 1.03 : 1;
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(${
      horizontal ? dx / 20 : 0
    }deg) scale(${lift})`;
    el.style.setProperty(
      "--like",
      horizontal ? String(clamp(dx / 120, -1, 1)) : "0",
    );
    el.style.setProperty(
      "--vert",
      horizontal ? "0" : String(clamp(dy / 120, -1, 1)),
    );
  }

  function resetStyle() {
    const el = topRef.current;
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = "";
    el.style.opacity = "1";
    el.style.setProperty("--like", "0");
    el.style.setProperty("--vert", "0");
  }

  function fling(kind: SwipeKind) {
    if (!current || busy.current) return;
    busy.current = true;
    const el = topRef.current;
    if (el) {
      el.style.transition = reducedMotion
        ? "opacity .18s ease"
        : "transform .4s cubic-bezier(.4,0,.2,1), opacity .4s ease";
      if (!reducedMotion) el.style.transform = EXIT_TRANSFORM[kind];
      el.style.opacity = "0";
      el.style.setProperty(
        "--like",
        kind === "like" ? "1" : kind === "pass" ? "-1" : "0",
      );
      el.style.setProperty(
        "--vert",
        kind === "style" ? "1" : kind === "pricey" ? "-1" : "0",
      );
    }
    onSwipe(current, kind);
    window.setTimeout(() => {
      setIndex((i) => i + 1);
      resetStyle();
      busy.current = false;
    }, EXIT_MS);
  }

  // Arrow keys mirror the four swipe directions — desktop parity + a11y.
  // `fling` closes over `current`, so re-bind whenever the card changes.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const map: Record<string, SwipeKind> = {
        ArrowRight: "like",
        ArrowLeft: "pass",
        ArrowUp: "pricey",
        ArrowDown: "style",
      };
      const kind = map[e.key];
      if (!kind) return;
      e.preventDefault(); // stop ↑/↓ scrolling the page
      fling(kind);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  function onDown(e: ReactPointerEvent) {
    if (busy.current) return;
    drag.current = {
      x: 0,
      y: 0,
      active: true,
      startX: e.clientX,
      startY: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onMove(e: ReactPointerEvent) {
    if (!drag.current.active) return;
    drag.current.x = e.clientX - drag.current.startX;
    drag.current.y = e.clientY - drag.current.startY;
    paint(drag.current.x, drag.current.y, false);
  }
  function onUp() {
    if (!drag.current.active) return;
    drag.current.active = false;
    const { x, y } = drag.current;
    const ax = Math.abs(x);
    const ay = Math.abs(y);

    // Barely moved → treat as a tap and open the detail view.
    if (Math.max(ax, ay) < TAP_SLOP && current) {
      paint(0, 0, false);
      onOpen(current);
      return;
    }
    // Commit along whichever axis the user dragged furthest, if past threshold;
    // otherwise spring the card back to centre.
    if (ax >= ay) {
      if (ax > SWIPE_THRESHOLD) return fling(x > 0 ? "like" : "pass");
    } else if (ay > SWIPE_THRESHOLD) {
      return fling(y < 0 ? "pricey" : "style");
    }
    paint(0, 0, true);
  }

  if (!current) return <div className="deck empty">{onEmpty}</div>;

  return (
    <div className="deck">
      <div className="card-stack">
        {after && (
          <div className="card">
            <CardFace p={after} depth={2} />
          </div>
        )}
        {next && (
          <div className="card">
            <CardFace p={next} depth={1} />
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
          <div className="card-enter" key={current.id}>
            <CardFace p={current} />
          </div>
        </div>
      </div>

      <div className="deck-actions">
        <button
          className="fab skip"
          onClick={() => fling("pass")}
          aria-label="Not for me"
        >
          <span aria-hidden="true">✕</span>
        </button>
        <button
          className="fab add"
          onClick={() => fling("like")}
          aria-label="Keep — add to bag"
        >
          <span aria-hidden="true">♥</span>
        </button>
      </div>

      <p className="deck-hint">
        swipe <b>↑</b> too pricey · <b>↓</b> not my style
      </p>
    </div>
  );
}
