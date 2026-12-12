"use client";

import { PointerEvent, ReactNode, useRef } from "react";
import Image from "next/image";
import flowerSvg from "@/app/assets/flower.svg";
import { SquareOutline } from "@/app/components/artboard-card";

// Every piece lives in the same square as the front-page cards: thin black
// outline, 30px corners, name in the bottom-left corner.
//
// The pieces that follow the pointer write straight to the elements' styles
// instead of going through React state, so a move costs no render. Pointer
// events rather than mouse events, so a finger dragged across a square works
// too; pan-y leaves vertical scrolling to the browser.
type Point = { x: number; y: number };

function Tile({
  name,
  onMove,
  onLeave,
  outlined = true,
  children,
}: {
  name: string;
  /** Pointer position inside the square, both axes from 0 to 1. */
  onMove?: (at: Point) => void;
  onLeave?: () => void;
  outlined?: boolean;
  children: ReactNode;
}) {
  const track = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    onMove?.({
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height,
    });
  };

  return (
    <div
      onPointerDown={track}
      onPointerMove={track}
      onPointerLeave={onLeave}
      onPointerCancel={onLeave}
      className={`group @container relative aspect-square w-full touch-pan-y select-none rounded-[30px] bg-white text-left text-black ${
        outlined ? "overflow-hidden border border-black" : ""
      }`}
    >
      {children}
      <span className="pointer-events-none absolute bottom-6 left-6 font-mono text-[14px] leading-none">
        {name}
      </span>
    </div>
  );
}

// The front-page cards' own hover: the outline bends into a wave.
export function WaveTile() {
  return (
    <Tile name="wave" outlined={false}>
      <SquareOutline />
    </Tile>
  );
}

const NEEDLES = 11;

// A field of needles that all turn to face the pointer.
export function NeedlesTile() {
  const needles = useRef<(SVGLineElement | null)[]>([]);
  // Each needle's running angle, so it always turns the short way round
  // instead of spinning back when the angle wraps past 180.
  const angles = useRef<number[]>([]);

  const turnTo = (angleFor: (at: Point) => number) => {
    needles.current.forEach((needle, i) => {
      if (!needle) return;
      const from = angles.current[i] ?? 0;
      const to = angleFor({
        x: ((i % NEEDLES) + 1) / (NEEDLES + 1),
        y: (Math.floor(i / NEEDLES) + 1) / (NEEDLES + 1),
      });
      // A needle looks the same turned half way round, so 90 is the most it
      // ever has to travel.
      const turn = ((((to - from) % 180) + 270) % 180) - 90;
      angles.current[i] = from + turn;
      needle.style.transform = `rotate(${from + turn}deg)`;
    });
  };

  return (
    <Tile
      name="needles"
      onMove={(pointer) =>
        turnTo(
          (at) =>
            (Math.atan2(pointer.y * 0.86 - at.y * 0.86, pointer.x - at.x) *
              180) /
            Math.PI,
        )
      }
      onLeave={() => turnTo(() => 0)}
    >
      <svg
        viewBox="0 0 100 86"
        aria-hidden
        className="absolute inset-x-0 top-0 w-full"
      >
        {Array.from({ length: NEEDLES * NEEDLES }, (_, i) => {
          const x = (((i % NEEDLES) + 1) * 100) / (NEEDLES + 1);
          const y = ((Math.floor(i / NEEDLES) + 1) * 86) / (NEEDLES + 1);
          return (
            <line
              key={i}
              ref={(element) => {
                needles.current[i] = element;
              }}
              x1={x - 2.6}
              x2={x + 2.6}
              y1={y}
              y2={y}
              stroke="#000000"
              strokeWidth={0.35}
              strokeLinecap="round"
              className="[transform-box:fill-box] [transform-origin:center] transition-transform duration-300 ease-out motion-reduce:transition-none"
            />
          );
        })}
      </svg>
    </Tile>
  );
}

// Rings of small flowers that open out from behind the one in the middle.
const PETALS = [
  ...Array.from({ length: 6 }, (_, i) => ({ turn: i * 60, reach: 19 })),
  ...Array.from({ length: 12 }, (_, i) => ({ turn: i * 30 + 15, reach: 35 })),
];

export function BloomTile() {
  return (
    <Tile name="bloom">
      <div className="absolute inset-x-0 top-0 h-[92%]">
        {PETALS.map(({ turn, reach }, i) => (
          <div
            key={`${reach}-${turn}`}
            style={
              {
                "--x": `${Math.cos((turn * Math.PI) / 180) * reach}cqw`,
                "--y": `${Math.sin((turn * Math.PI) / 180) * reach}cqw`,
                transitionDelay: `${i * 18}ms`,
              } as React.CSSProperties
            }
            className="absolute top-1/2 left-1/2 w-[11cqw] -translate-1/2 scale-0 transition-[translate,scale,rotate] duration-500 ease-out group-hover:translate-x-[calc(-50%+var(--x))] group-hover:translate-y-[calc(-50%+var(--y))] group-hover:scale-100 group-hover:rotate-90 motion-reduce:transition-none"
          >
            <Image src={flowerSvg} alt="" className="h-auto w-full" />
          </div>
        ))}
        <div className="absolute top-1/2 left-1/2 w-[20cqw] -translate-1/2 transition-[rotate] duration-700 ease-out group-hover:rotate-90 motion-reduce:transition-none">
          <Image src={flowerSvg} alt="" className="h-auto w-full" />
        </div>
      </div>
    </Tile>
  );
}

const WORD = [..."hello"];

// The letters nearest the pointer jump up and turn pink; the rest follow less
// the further away they are.
export function LettersTile() {
  const letters = useRef<(HTMLSpanElement | null)[]>([]);

  const lift = (amountFor: (x: number) => number) => {
    letters.current.forEach((letter, i) => {
      if (!letter) return;
      const amount = amountFor(0.5 + (i - (WORD.length - 1) / 2) * 0.155);
      letter.style.transform = `translateY(${-amount * 16}cqw) scale(${1 + amount * 0.35})`;
      letter.style.color = amount > 0.6 ? "#ED2E85" : "";
    });
  };

  return (
    <Tile
      name="jump"
      onMove={({ x }) =>
        lift((at) => Math.exp(-((x - at) ** 2) / (2 * 0.11 ** 2)))
      }
      onLeave={() => lift(() => 0)}
    >
      <div
        aria-label={WORD.join("")}
        role="img"
        className="absolute inset-x-0 top-[33%] flex justify-center font-[family-name:var(--font-bitcount-prop-double)] text-[27cqw] leading-none"
      >
        {WORD.map((letter, i) => (
          <span
            key={i}
            ref={(element) => {
              letters.current[i] = element;
            }}
            className="inline-block w-[15.5cqw] text-center transition-[transform,color] duration-200 ease-out motion-reduce:transition-none"
          >
            {letter}
          </span>
        ))}
      </div>
    </Tile>
  );
}

// A painting hidden under white, seen only through a hole around the pointer.
export function RevealTile() {
  const painting = useRef<HTMLDivElement>(null);

  return (
    <Tile
      name="peek"
      onMove={({ x, y }) => {
        painting.current?.style.setProperty("--x", `${x * 100}%`);
        painting.current?.style.setProperty("--y", `${y * 100}%`);
      }}
    >
      <div
        ref={painting}
        className="absolute inset-0 [--r:7%] [--x:50%] [--y:46%] [clip-path:circle(var(--r)_at_var(--x)_var(--y))] transition-[--r] duration-300 ease-out group-hover:[--r:30%] motion-reduce:transition-none"
      >
        <Image
          src="/gallery/red-waves/red-waves-1.png"
          alt="The painting Red waves, seen through a small round hole"
          fill
          sizes="(max-width: 640px) 100vw, 420px"
          className="object-cover"
        />
      </div>
    </Tile>
  );
}

// A dot that will not be touched: it slips off to the far side of the square
// whenever the pointer comes near, and wanders home once it has gone.
export function ShyTile() {
  const dot = useRef<HTMLDivElement>(null);
  const at = useRef<Point>({ x: 0.5, y: 0.46 });

  const moveTo = (to: Point) => {
    at.current = to;
    if (!dot.current) return;
    dot.current.style.left = `${to.x * 100}%`;
    dot.current.style.top = `${to.y * 100}%`;
  };

  return (
    <Tile
      name="shy"
      onMove={(pointer) => {
        const away = {
          x: at.current.x - pointer.x,
          y: at.current.y - pointer.y,
        };
        const distance = Math.hypot(away.x, away.y);
        const KEEP = 0.28;
        if (distance >= KEEP) return;

        const heading = distance > 0.001 ? Math.atan2(away.y, away.x) : 0;
        const inside = (n: number) => n > 0.14 && n < 0.86;
        // Straight away from the pointer if there is room, otherwise the
        // nearest direction to that which stays inside the square.
        for (let turn = 0; turn <= Math.PI; turn += Math.PI / 12) {
          for (const side of [1, -1]) {
            const to = {
              x: pointer.x + Math.cos(heading + turn * side) * (KEEP + 0.08),
              y: pointer.y + Math.sin(heading + turn * side) * (KEEP + 0.08),
            };
            if (inside(to.x) && inside(to.y)) {
              moveTo(to);
              return;
            }
          }
        }
      }}
      onLeave={() => moveTo({ x: 0.5, y: 0.46 })}
    >
      <div
        ref={dot}
        style={{ left: "50%", top: "46%" }}
        className="absolute size-[16cqw] -translate-1/2 rounded-full bg-[#ED2E85] transition-[left,top] duration-300 ease-out motion-reduce:transition-none"
      />
    </Tile>
  );
}
