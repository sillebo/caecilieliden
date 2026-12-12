import MorphPill, { closedPath, pillPerimeter, pillPoint } from "./morph-pill";

// A plain pill until it is hovered, when sharp teeth grow straight out of its
// edge and stay there.
const WIDTH = 150;
const TIP = 8; // how far a tooth points out from the pill's line
const NOTCH = -2; // how far the gaps between teeth cut into it
const TOOTH = 13; // roughly how long one tooth is

const PERIMETER = pillPerimeter(WIDTH);
// A whole number of teeth, so the last one meets the first.
const TEETH = Math.round(PERIMETER / TOOTH);
// Points along one tooth, from gap to tip and back. Even, so one lands exactly
// on the tip; more than two, so the round ends stay round with the teeth in.
const STEPS = 12;

// `grown` is how far out the teeth are: 0 is a plain pill, 1 is all the way.
const outline = (grown: 0 | 1) =>
  closedPath(
    Array.from({ length: TEETH * STEPS }, (_, i) => {
      const height = 1 - Math.abs(((i % STEPS) / STEPS) * 2 - 1);
      return pillPoint(
        WIDTH,
        (i / (TEETH * STEPS)) * PERIMETER,
        grown * (NOTCH + (TIP - NOTCH) * height),
      );
    }),
  );

const RESTING = outline(0);
const TACKY = outline(1);

export default function TackyPill({ children }: { children: string }) {
  return (
    <MorphPill width={WIDTH} resting={RESTING} hovered={TACKY}>
      {children}
    </MorphPill>
  );
}
