import MorphPill, {
  closedPath,
  PILL_HEIGHT,
  pillPerimeter,
  pillPoint,
} from "./morph-pill";

// A plain pill that puffs up into a cartoon speech bubble when hovered: one
// round balloon, with a tail curling down from the lower left.
const WIDTH = 170;
// The balloon, as an ellipse filled out a little at the corners: half its width
// and height, and how square it is (2 would be a plain ellipse).
const BALLOON = { x: WIDTH / 2 + 6, y: PILL_HEIGHT / 2 + 10, square: 2.6 };
const TAIL = { from: 34, wide: 20, long: 22, lean: -16 };

const STRAIGHT = WIDTH - PILL_HEIGHT;
const ROUND = (Math.PI * PILL_HEIGHT) / 2;
const PERIMETER = pillPerimeter(WIDTH);
// The bottom edge runs right to left, so the tail is measured back from its
// left end.
const TAIL_AT = STRAIGHT + ROUND + STRAIGHT - TAIL.from;
const COUNT = Math.round(PERIMETER); // a point every pixel or so

// Where the balloon's edge is, straight out from the centre through `at`.
function balloon(at: { x: number; y: number }) {
  const x = at.x - WIDTH / 2;
  const y = at.y - PILL_HEIGHT / 2;
  const reach =
    (Math.abs(x / BALLOON.x) ** BALLOON.square +
      Math.abs(y / BALLOON.y) ** BALLOON.square) **
    (-1 / BALLOON.square);
  return { x: WIDTH / 2 + x * reach, y: PILL_HEIGHT / 2 + y * reach };
}

const outline = (open: boolean) =>
  closedPath(
    Array.from({ length: COUNT }, (_, i) => {
      const distance = (i / COUNT) * PERIMETER;
      const resting = pillPoint(WIDTH, distance, 0);
      if (!open) return resting;

      const at = balloon(resting);
      const tail = Math.max(
        0,
        1 - Math.abs(distance - TAIL_AT) / (TAIL.wide / 2),
      );
      // The sideways part is squared, so the tail leaves the balloon straight
      // down and only bends towards its tip.
      return {
        x: at.x + TAIL.lean * tail ** 2,
        y: at.y + TAIL.long * tail,
      };
    }),
  );

const RESTING = outline(false);
const BUBBLE = outline(true);

export default function SpeechPill({ children }: { children: string }) {
  return (
    <MorphPill
      width={WIDTH}
      resting={RESTING}
      hovered={BUBBLE}
      // A small soft bounce as it puffs up.
      outlineClassName="group-hover:[transition-timing-function:cubic-bezier(0.3,1.7,0.5,1)]!"
    >
      {children}
    </MorphPill>
  );
}
