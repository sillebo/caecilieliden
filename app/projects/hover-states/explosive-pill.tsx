import MorphPill, { closedPath, pillPerimeter, pillPoint } from "./morph-pill";

// A plain pill that goes off when hovered: it bursts into the spiky bubble a
// cartoon character shouts in, tail and all.
const WIDTH = 180;

// The spikes, clockwise from the left end of the top edge. They are set by hand
// and deliberately uneven, since a regular ring of them reads as a cog rather
// than a bang. `wide` is a spike's share of the edge, `tip` how far it reaches
// out in pixels, and `lean` slides the tip sideways, also in pixels.
const SPIKES: { wide: number; tip: number; lean?: number }[] = [
  // top edge
  { wide: 1.1, tip: 11, lean: -5 },
  { wide: 0.9, tip: 17, lean: -3 },
  { wide: 1.1, tip: 9 },
  { wide: 1, tip: 19, lean: 2 },
  { wide: 0.9, tip: 10, lean: 3 },
  { wide: 1.1, tip: 18, lean: 7 },
  // right end
  { wide: 0.8, tip: 12 },
  { wide: 0.9, tip: 20 },
  { wide: 0.8, tip: 11 },
  // bottom edge, right to left
  { wide: 1.1, tip: 17, lean: 7 },
  { wide: 0.9, tip: 9, lean: 3 },
  { wide: 1.1, tip: 15, lean: 2 },
  { wide: 0.9, tip: 8 },
  { wide: 1.2, tip: 31, lean: -18 }, // the tail, pointing at whoever shouts
  { wide: 0.9, tip: 9, lean: -4 },
  // left end
  { wide: 0.8, tip: 16 },
  { wide: 0.9, tip: 12 },
  { wide: 0.8, tip: 19 },
];
const NOTCH = -1; // how far the gaps between spikes cut into the pill
const STEPS = 16; // points along one spike; even, so one lands on the tip

const PERIMETER = pillPerimeter(WIDTH);
const TOTAL = SPIKES.reduce((sum, spike) => sum + spike.wide, 0);

// `burst` is 0 for the plain pill and 1 for the bubble.
function outline(burst: 0 | 1) {
  let from = 0;
  const points = SPIKES.flatMap(({ wide, tip, lean = 0 }) => {
    const start = from;
    from += wide;
    return Array.from({ length: STEPS }, (_, i) => {
      // Raised to a power, so a spike's sides curve inwards to a thin point
      // the way they are inked, instead of running straight like a tooth.
      const height = (1 - Math.abs((i / STEPS) * 2 - 1)) ** 1.5;
      const at = pillPoint(
        WIDTH,
        ((start + (i / STEPS) * wide) / TOTAL) * PERIMETER,
        burst * (NOTCH + (tip - NOTCH) * height),
      );
      return { x: at.x + burst * lean * height, y: at.y };
    });
  });
  return closedPath(points);
}

const RESTING = outline(0);
const BURST = outline(1);

export default function ExplosivePill({ children }: { children: string }) {
  return (
    <MorphPill
      width={WIDTH}
      resting={RESTING}
      hovered={BURST}
      // It goes off with a bang: quicker than the others, overshooting before
      // it settles, and knocked slightly crooked. Leaving is a calm return.
      className="transition-transform duration-200 ease-out hover:scale-110 hover:-rotate-3 motion-reduce:transition-none"
      outlineClassName="group-hover:[transition-duration:220ms]! group-hover:[transition-timing-function:cubic-bezier(0.3,2,0.5,1)]!"
    >
      {children}
    </MorphPill>
  );
}
