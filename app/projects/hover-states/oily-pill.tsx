"use client";

import { useEffect, useRef } from "react";
import { Point, watchCursor } from "./cursor";
import {
  closedPath,
  PILL_HEIGHT,
  pillPerimeter,
  pillPoint,
} from "./morph-pill";

// A pill that behaves like a drop of oil with the cursor as water: the two
// never touch. Its edge gives way around the cursor, and pushed further than
// the edge can give, the whole drop slides off, then wobbles home.
//
// Two things move. The drop as a whole has an offset from its place on the
// page, and each point of its outline has a displacement of its own on top of
// that. Both are springs, which is where the wobble comes from. The cursor then
// overrules them: whatever the springs want, the drop ends up clear of it.
const WIDTH = 150;
const GAP = 23; // how far the edge keeps from the middle of the cursor
const GIVE = 14; // how deep the edge can be dented before the drop itself moves
const RADIUS = PILL_HEIGHT / 2;

const COUNT = Math.round(pillPerimeter(WIDTH) / 2.5);
const EDGE = Array.from({ length: COUNT }, (_, i) => {
  const distance = (i / COUNT) * pillPerimeter(WIDTH);
  const at = pillPoint(WIDTH, distance, 0);
  const out = pillPoint(WIDTH, distance, 1);
  return { ...at, outX: out.x - at.x, outY: out.y - at.y };
});
const RESTING = closedPath(EDGE);

// How far a point is from the pill, and which way is straight out from there.
// A pill is a line with a radius, so it is the distance to that line.
function fromPill(x: number, y: number) {
  const coreX = Math.min(Math.max(x, RADIUS), WIDTH - RADIUS);
  const dx = x - coreX;
  const dy = y - RADIUS;
  const distance = Math.hypot(dx, dy);
  return distance < 0.001
    ? { away: -RADIUS, x: 0, y: -1 }
    : { away: distance - RADIUS, x: dx / distance, y: dy / distance };
}

const STEP = 1 / 120;

export default function OilyPill({ children }: { children: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const path = useRef<SVGPathElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const drop = { x: 0, y: 0, vx: 0, vy: 0 };
    const edge = EDGE.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    let target: Point | null = null; // where the cursor is, in the window
    let cursor: Point | null = null; // where it is taken to be, in the pill
    let frame = 0;
    let last = 0;

    // Slides the drop off the cursor. Being pushed lengthways would send it
    // right across the page, so the further along it has been shoved, the more
    // it slips out sideways instead.
    const slideOff = (water: Point) => {
      for (let i = 0; i < 24; i += 1) {
        const at = fromPill(water.x - drop.x, water.y - drop.y);
        const short = GAP - GIVE - at.away;
        if (short <= 0) return;
        let x = -at.x;
        let y = -at.y;
        y += (y < 0 || (y === 0 && drop.y < 0) ? -1 : 1) *
          Math.min(2, Math.abs(drop.x) / 25);
        const length = Math.hypot(x, y);
        x /= length;
        y /= length;
        const move = Math.min(short, 4);
        drop.x += x * move;
        drop.y += y * move;
        // Whatever speed it had towards the cursor is gone.
        const towards = drop.vx * x + drop.vy * y;
        if (towards < 0) {
          drop.vx -= towards * x;
          drop.vy -= towards * y;
        }
      }
    };

    const step = (water: Point | null) => {
      drop.vx += (-90 * drop.x - 11 * drop.vx) * STEP;
      drop.vy += (-90 * drop.y - 11 * drop.vy) * STEP;
      drop.x += drop.vx * STEP;
      drop.y += drop.vy * STEP;
      if (water) slideOff(water);

      // Each point is pulled home and dragged along by its two neighbours, so
      // a dent has soft shoulders and lets go as a ripple.
      const pulls = edge.map((point, i) => {
        const before = edge[(i + COUNT - 1) % COUNT];
        const after = edge[(i + 1) % COUNT];
        return {
          x: -260 * point.x + 5200 * (before.x + after.x - 2 * point.x),
          y: -260 * point.y + 5200 * (before.y + after.y - 2 * point.y),
        };
      });
      edge.forEach((point, i) => {
        point.vx += (pulls[i].x - 13 * point.vx) * STEP;
        point.vy += (pulls[i].y - 13 * point.vy) * STEP;
        point.x += point.vx * STEP;
        point.y += point.vy * STEP;
        if (!water) return;

        const dx = EDGE[i].x + drop.x + point.x - water.x;
        const dy = EDGE[i].y + drop.y + point.y - water.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= GAP || distance < 0.001) return;
        const push = GAP / distance - 1;
        point.x += dx * push;
        point.y += dy * push;
        point.vx = 0;
        point.vy = 0;
      });
    };

    const draw = () => {
      // Oil does not compress: what is pushed in at the dent swells out
      // everywhere else.
      let pushedIn = 0;
      edge.forEach((point, i) => {
        pushedIn -= point.x * EDGE[i].outX + point.y * EDGE[i].outY;
      });
      const swell = Math.max(0, pushedIn / COUNT);

      path.current?.setAttribute(
        "d",
        closedPath(
          EDGE.map((rest, i) => ({
            x: rest.x + drop.x + edge[i].x + rest.outX * swell,
            y: rest.y + drop.y + edge[i].y + rest.outY * swell,
          })),
        ),
      );

      // The letters float in the oil, so each one is carried by the stretch of
      // edge nearest to it.
      letters.current.forEach((letter) => {
        if (!letter) return;
        const x = letter.offsetLeft + letter.offsetWidth / 2;
        const y = letter.offsetTop + letter.offsetHeight / 2;
        let total = 0;
        let moveX = 0;
        let moveY = 0;
        EDGE.forEach((rest, i) => {
          const weight = 1 / ((rest.x - x) ** 2 + (rest.y - y) ** 2) ** 2;
          total += weight;
          moveX += edge[i].x * weight;
          moveY += edge[i].y * weight;
        });
        letter.style.transform = `translate(${(drop.x + moveX / total).toFixed(2)}px, ${(drop.y + moveY / total).toFixed(2)}px)`;
      });
    };

    const run = (now: number) => {
      const box = button.current?.getBoundingClientRect();
      if (!box) return;
      const steps = Math.min(8, Math.max(1, Math.round((now - last) / 1000 / STEP)));
      last = now;

      const goal = target && {
        x: target.x - box.left,
        y: target.y - box.top,
      };
      // Once the cursor is clear of the drop's own place there is nothing to
      // keep away from, and it is free to go home.
      const near = goal !== null && fromPill(goal.x, goal.y).away < GAP;
      const from = cursor ?? goal;
      for (let i = 1; i <= steps; i += 1) {
        // Walked there rather than jumped, so a quick move still pushes the
        // drop from the side it came from.
        step(
          near && goal && from
            ? {
                x: from.x + ((goal.x - from.x) * i) / steps,
                y: from.y + ((goal.y - from.y) * i) / steps,
              }
            : null,
        );
      }
      cursor = goal;
      draw();

      const moving =
        Math.hypot(drop.x, drop.y, drop.vx, drop.vy) > 0.05 ||
        edge.some((p) => Math.hypot(p.x, p.y, p.vx, p.vy) > 0.05);
      frame = near || moving ? requestAnimationFrame(run) : 0;
    };

    const stopWatching = watchCursor((to) => {
      target = to;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    });
    return () => {
      cancelAnimationFrame(frame);
      stopWatching();
    };
  }, []);

  return (
    <button
      ref={button}
      type="button"
      aria-label={children}
      style={{ width: WIDTH, height: PILL_HEIGHT }}
      className="relative z-10 flex touch-pan-y items-center justify-center font-mono text-[14px] whitespace-pre text-black select-none"
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${PILL_HEIGHT}`}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <path
          ref={path}
          d={RESTING}
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth={1}
        />
      </svg>
      {[...children].map((letter, i) => (
        <span
          key={i}
          aria-hidden
          ref={(element) => {
            letters.current[i] = element;
          }}
          className="relative inline-block"
        >
          {letter}
        </span>
      ))}
    </button>
  );
}
