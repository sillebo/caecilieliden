// What the drawn buttons share: a plain pill at rest whose outline bends into
// some other shape on hover. The bending is the front-page cards' own rule in
// globals.css, and it works because both shapes are the same run of points.
export const PILL_HEIGHT = 36;
const RADIUS = PILL_HEIGHT / 2;
const ROUND = Math.PI * RADIUS;

export const pillPerimeter = (width: number) =>
  2 * (width - PILL_HEIGHT + ROUND);

// The point this far round the pill, clockwise from the left end of the top
// edge, pushed straight out from the edge by `out`.
export function pillPoint(width: number, distance: number, out: number) {
  const straight = width - PILL_HEIGHT;
  let d = distance;
  if (d < straight) return { x: RADIUS + d, y: -out };
  d -= straight;
  if (d < ROUND) {
    const angle = d / RADIUS - Math.PI / 2;
    return {
      x: width - RADIUS + (RADIUS + out) * Math.cos(angle),
      y: RADIUS + (RADIUS + out) * Math.sin(angle),
    };
  }
  d -= ROUND;
  if (d < straight) return { x: width - RADIUS - d, y: PILL_HEIGHT + out };
  d -= straight;
  const angle = d / RADIUS + Math.PI / 2;
  return {
    x: RADIUS + (RADIUS + out) * Math.cos(angle),
    y: RADIUS + (RADIUS + out) * Math.sin(angle),
  };
}

export const closedPath = (points: { x: number; y: number }[]) =>
  `M${points.map(({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;

export default function MorphPill({
  width,
  resting,
  hovered,
  className = "",
  outlineClassName = "",
  children,
}: {
  width: number;
  resting: string;
  hovered: string;
  className?: string;
  outlineClassName?: string;
  children: string;
}) {
  return (
    <button
      type="button"
      style={{ width, height: PILL_HEIGHT }}
      className={`group relative flex items-center justify-center font-mono text-[14px] whitespace-nowrap text-black hover:z-10 ${className}`}
    >
      <svg
        viewBox={`0 0 ${width} ${PILL_HEIGHT}`}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <path
          className={`artboard-outline ${outlineClassName}`}
          d={resting}
          style={
            {
              "--outline-resting": `path("${resting}")`,
              "--outline-wave": `path("${hovered}")`,
            } as React.CSSProperties
          }
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth={1}
        />
      </svg>
      <span className="relative">{children}</span>
    </button>
  );
}
