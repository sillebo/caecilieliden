"use client";

import { useEffect, useRef } from "react";
import { Point, watchCursor } from "./cursor";
import { PILL_HEIGHT } from "./morph-pill";

// A pill that meets the cursor like the same pole of another magnet: it feels
// it coming from a distance, is pushed harder the closer it gets, and swings
// back to its place when let go. Unlike the oily one it is stiff, so it never
// changes shape; it only glides and tips.
const WIDTH = 170;
const RADIUS = PILL_HEIGHT / 2;
const REACH = 160; // how far off the cursor can be felt
const STRENGTH = 8e6;
const SOFT = 12; // keeps the push from becoming endless at zero distance
const SPRING = 60;
const DRAG = 11;
const STEP = 1 / 240;

const push = (distance: number) =>
  Math.max(
    0,
    STRENGTH / (Math.max(0, distance) + SOFT) ** 2 -
      STRENGTH / (REACH + SOFT) ** 2,
  );

export default function MagnetPill({ children }: { children: string }) {
  const home = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const at = { x: 0, y: 0, vx: 0, vy: 0, tilt: 0 };
    let cursor: Point | null = null;
    let frame = 0;
    let last = 0;

    const run = (now: number) => {
      const box = home.current?.getBoundingClientRect();
      if (!box) return;
      const steps = Math.min(
        16,
        Math.max(1, Math.round((now - last) / 1000 / STEP)),
      );
      last = now;

      let lean = 0;
      for (let i = 0; i < steps; i += 1) {
        let forceX = -SPRING * at.x - DRAG * at.vx;
        let forceY = -SPRING * at.y - DRAG * at.vy;
        if (cursor) {
          // From the cursor to the nearest point of the line down the middle
          // of the pill, wherever the pill is right now.
          const x = cursor.x - box.left - at.x;
          const y = cursor.y - box.top - at.y;
          const dx = Math.min(Math.max(x, RADIUS), WIDTH - RADIUS) - x;
          const dy = RADIUS - y;
          const distance = Math.hypot(dx, dy) || 0.001;
          const force = push(distance - RADIUS);
          forceX += (dx / distance) * force;
          forceY += (dy / distance) * force;
          // Pushed off-centre, it tips: the near end gives way first.
          lean = Math.min(1, Math.max(-1, (x - WIDTH / 2) / (WIDTH / 2)));
        }
        at.vx += forceX * STEP;
        at.vy += forceY * STEP;
        at.x += at.vx * STEP;
        at.y += at.vy * STEP;
      }
      at.tilt += (at.y * lean * 0.22 - at.tilt) * 0.2;
      if (pill.current)
        pill.current.style.transform = `translate(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px) rotate(${at.tilt.toFixed(2)}deg)`;

      const moving = Math.hypot(at.vx, at.vy) > 0.5 || Math.abs(at.tilt) > 0.02;
      const away = Math.hypot(at.x, at.y) > 0.05;
      // Held off by a cursor that is standing still, it can rest where it is.
      frame = moving || (away && !cursor) ? requestAnimationFrame(run) : 0;
    };

    const stopWatching = watchCursor((to) => {
      cursor = to;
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
    <div
      ref={home}
      className="relative z-10"
      style={{ width: WIDTH, height: PILL_HEIGHT }}
    >
      <button
        ref={pill}
        type="button"
        className="flex size-full touch-pan-y items-center justify-center rounded-[18px] border border-black bg-white font-mono text-[14px] whitespace-nowrap text-black select-none"
      >
        {children}
      </button>
    </div>
  );
}
