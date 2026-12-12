import Link from "next/link";
import Image from "next/image";

// Front-page cards are laid out from their 470x470 Figma artboard. The card
// itself scales with its grid column; the type stays at fixed sizes, and the
// text is laid out as a real stack rather than placed by hand, so a longer
// title or hook simply takes more room instead of running into the next line.
const SQUARE_W = 470;
const BOARD_H = 470;
// On a phone the card is drawn 3:4 instead of square: the hook takes most of a
// square that narrow and left the pictures a strip a few dozen pixels tall.
const PHONE_H = 627;

// The card's outline: a rounded rectangle at rest, and on hover a wave that
// runs right around it, corners included.
//
// The wave is a chain of identical quarter-circle arcs. Each arc turns 90
// degrees, so alternating the direction of the turn walks a wave along a
// straight line, and repeating a turn once instead of alternating it swings
// the whole wave through 90 degrees — which is the corner. A corner is not a
// corner, then, but one more wave, the same size and shape as every other.
// That is what keeps it undistorted: bending a wave around a corner arc of its
// own would fan the crests out on the outside of the turn and pinch them on
// the inside, which is exactly what a drawn corner looks wrong doing.
//
// Because every arc is a quarter circle on a chord of one step, the wave's
// depth is not a free parameter: it is the arc's sagitta, about 0.207 of a
// step. The one dial is how many arcs go on a side.
//
// On a board that is no longer square the two axes get their own arc count, so
// the waves stay roughly the same size on a long side as on a short one. The
// two step lengths are then not free either: walking a side advances by that
// side's steps plus one corner arc, which is a step of the *previous* side, so
// the walk only closes back on itself when
//   stepY + arcsX * stepX = width   and   stepX + arcsY * stepY = height.
// Solving that pair is what the two expressions below are.
//
// Both outlines are written as the same run of cubics — the arcs of a side
// plus one for each corner — because that is what lets the browser interpolate
// between them, so hovering bends the straight edges into the wave rather than
// dissolving one drawing into another. Curves only interpolate against curves
// of the same shape of path, which is why the resting rectangle is subdivided
// into segments it does not otherwise need.
const outlineFor = (
  boardW: number,
  boardH: number,
  arcsX: number,
  arcsY: number,
) => {
  const INSET = 0.5; // the stroke's own centre line, half a pixel in
  const RESTING_RADIUS = 30;
  // The handle length that turns a cubic into a quarter circle of radius one.
  const HANDLE = (4 / 3) * Math.tan(Math.PI / 8);

  const lo = INSET;
  const hiX = boardW - INSET;
  const hiY = boardH - INSET;
  const width = hiX - lo;
  const height = hiY - lo;
  const denominator = arcsX * arcsY - 1;
  const stepX = (width * arcsY - height) / denominator;
  const stepY = (height * arcsX - width) / denominator;
  const round = (n: number) => Math.round(n * 100) / 100;

  type Point = { x: number; y: number };
  const curve = (c1: Point, c2: Point, to: Point) =>
    `C${round(c1.x)} ${round(c1.y)} ${round(c2.x)} ${round(c2.y)} ${round(
      to.x,
    )} ${round(to.y)}`;

  // The wave, walked: hold a point and a heading, and let each arc move the
  // point along its chord and swing the heading by a right angle.
  const wave = (() => {
    // The start is where the left side's corner arc lands, one vertical step
    // in along the top edge.
    let at: Point = { x: lo + stepY, y: lo };
    let heading = Math.PI / 4; // the wave crosses its own line at 45 degrees
    let d = `M${round(at.x)} ${round(at.y)}`;

    const swing = (turn: 1 | -1, step: number) => {
      const radius = step / Math.SQRT2; // the quarter circle spanning that chord
      const reach = HANDLE * radius;
      const chord = heading + (turn * Math.PI) / 4;
      const exit = heading + (turn * Math.PI) / 2;
      const to = {
        x: at.x + step * Math.cos(chord),
        y: at.y + step * Math.sin(chord),
      };
      d += curve(
        {
          x: at.x + reach * Math.cos(heading),
          y: at.y + reach * Math.sin(heading),
        },
        { x: to.x - reach * Math.cos(exit), y: to.y - reach * Math.sin(exit) },
        to,
      );
      at = to;
      heading = exit;
    };

    [
      { arcs: arcsX, step: stepX },
      { arcs: arcsY, step: stepY },
      { arcs: arcsX, step: stepX },
      { arcs: arcsY, step: stepY },
    ].forEach((side) => {
      for (let i = 0; i < side.arcs; i += 1)
        swing(i % 2 === 0 ? -1 : 1, side.step);
      swing(1, side.step); // the repeated turn: this one arc is the corner
    });
    return `${d}Z`;
  })();

  // The resting rectangle, cut into the same segments: a flat one for each of
  // the side's arcs, then the corner.
  const resting = (() => {
    const r = RESTING_RADIUS;
    const reach = HANDLE * r;
    // Clockwise from the top-left corner's end: where each side starts, the
    // direction it runs in, and how many pieces it is cut into.
    const sides = [
      { x: lo + r, y: lo, dx: 1, dy: 0, arcs: arcsX, run: width - 2 * r },
      { x: hiX, y: lo + r, dx: 0, dy: 1, arcs: arcsY, run: height - 2 * r },
      { x: hiX - r, y: hiY, dx: -1, dy: 0, arcs: arcsX, run: width - 2 * r },
      { x: lo, y: hiY - r, dx: 0, dy: -1, arcs: arcsY, run: height - 2 * r },
    ];

    let d = `M${round(sides[0].x)} ${round(sides[0].y)}`;
    sides.forEach((from, index) => {
      const next = sides[(index + 1) % sides.length];
      const piece = from.run / from.arcs;
      let at: Point = { x: from.x, y: from.y };
      for (let i = 0; i < from.arcs; i += 1) {
        const to = {
          x: from.x + from.dx * piece * (i + 1),
          y: from.y + from.dy * piece * (i + 1),
        };
        // Straight, but written as a cubic so it can bend into a wave.
        d += curve(
          { x: at.x + (to.x - at.x) / 3, y: at.y + (to.y - at.y) / 3 },
          { x: to.x - (to.x - at.x) / 3, y: to.y - (to.y - at.y) / 3 },
          to,
        );
        at = to;
      }
      d += curve(
        { x: at.x + from.dx * reach, y: at.y + from.dy * reach },
        { x: next.x - next.dx * reach, y: next.y - next.dy * reach },
        { x: next.x, y: next.y },
      );
    });
    return `${d}Z`;
  })();

  return { resting, wave };
};

// Both arc counts even, so that each side ends on the same turn it needs to
// repeat into the corner and all four corners come out identical. 10x10 on the
// square gives a step of about 42px.
const SQUARE_OUTLINE = outlineFor(SQUARE_W, BOARD_H, 10, 10);
// 14 arcs down the taller phone board keeps the step at about the same 42px.
const PHONE_OUTLINE = outlineFor(SQUARE_W, PHONE_H, 10, 14);

// One stack down the card: tag and title at the top, the hook under it, and
// year and keywords along the bottom. The insets are percentages of the board
// so they scale with the card: 26 in from the sides (26/470 = 5.5319%) and 31
// off the top and bottom (31/470 = 6.5957%).
const CONTENT = "top-[6.5957%] bottom-[6.5957%] left-[5.5319%] right-[5.5319%]";

// The faces a hook can be set in other than the default. Bitcount has no
// italic file: its slant axis is its italic, so the slant is set directly.
const HOOK_FONTS = {
  bitcount:
    "font-[family-name:var(--font-bitcount-prop-double)] font-normal not-italic [font-variation-settings:'slnt'_-8]",
  serif:
    // Georgia ships with macOS, iOS and Windows, so it is not downloaded;
    // Android falls back to its own serif.
    "font-[Georgia,_serif] font-normal italic",
};

// Where the pictures sit, by how many a card has: scattered across the
// empty space between the hook and the year, each a little askew, so they read
// as photos dropped on the card rather than a grid. Each picture is fitted
// whole inside its box, so tall and wide ones both work.
//
// Position and size are measured against different things. `left` and `top`
// are percentages of that empty space, so the pictures always start below the
// hook. `width` and `height` are percentages of the card's width (cqw), so a
// picture is the same share of the card on every card, however long its hook.
// Only when the space is too short to hold a picture at that size does it
// shrink to fit, and it is nudged up just enough to stay clear of the year.
// A slightly negative left lets a picture hang past the text's edge.
export type Slot = {
  left: number;
  top: number;
  width: number;
  height: number;
  tilt: number;
};
const SLOTS: Record<number, Slot[]> = {
  1: [{ left: 27.5, top: 22, width: 40, height: 34, tilt: -2 }],
  2: [
    { left: -4, top: 22, width: 44, height: 32, tilt: -3 },
    { left: 48, top: 28, width: 44, height: 32, tilt: 2.5 },
  ],
  3: [
    { left: 0.5, top: 22, width: 40, height: 28, tilt: -3.5 },
    { left: 55, top: 22, width: 40, height: 28, tilt: 2.5 },
    { left: 26, top: 39, width: 42, height: 27, tilt: -1 },
  ],
};

export interface Artwork {
  src: string;
  /** Replace any part of this picture's slot, for a picture that wants a
   *  place of its own rather than the shared scatter. */
  slot?: Partial<Slot>;
}

export interface CardDesign {
  /** The short title as set on the card. */
  heading: string;
  /** A shorter title for phones, where the card is too narrow to fit the
   *  full one in two lines. Falls back to `heading`. */
  headingShort?: string;
  /** The big line under the title: a question or claim that makes you click. */
  hook: string;
  /** Set the hook in another face instead of the default Plex light italic:
   *  Bitcount Prop Double slanted, or Georgia italic. */
  hookFont?: keyof typeof HOOK_FONTS;
  footer: string;
  /** Pictures scattered across the card's empty middle, in order. */
  artwork?: Artwork[];
  /** Optional label in the top-right corner. A colour marks it with a dot as a status. */
  tag?: { label: string; color?: string };
  /** The longer intro. Not drawn on the card for now. */
  description?: string;
  /** Fields the project sits under, listed along the bottom right. */
  keywords?: string[];
}

export default function ArtboardCard({
  href,
  title,
  design,
}: {
  href: string;
  title: string;
  design: CardDesign;
}) {
  const {
    heading,
    headingShort,
    hook,
    hookFont,
    footer,
    tag,
    keywords,
    artwork,
  } = design;

  return (
    <Link
      href={href}
      aria-label={title}
      // Sized by the page's grid: 460 when one card sits alone, and from 460 up
      // to 540 when two share a row. The type does not scale with it.
      className="group @container relative block aspect-[3/4] w-full rounded-[30px] sm:aspect-square bg-white font-plex text-[16px] font-normal leading-[21px] text-black"
    >
      <div className={`absolute flex flex-col ${CONTENT}`}>
        {/* Every card gets the same top, so the hook under it starts at the
            same point on every card. From sm up that is exactly two lines of
            title, with the tag floated into the top-right corner of the first
            line: the title wraps around it, so the tag only shortens the first
            line and the title keeps the full width on the second. On a phone
            there is no room for both on two lines, so the tag gets a line of
            its own above (kept empty when a card has no tag). A title is
            clamped to two lines; anything past that ends in an ellipsis. */}
        <TagLabel tag={tag} className="h-[21px] justify-end sm:hidden" />
        <div className="mt-1 line-clamp-2 h-[42px] shrink-0 sm:mt-0">
          <TagLabel
            tag={tag}
            className="float-right ml-4 hidden sm:flex"
          />
          {headingShort ? (
            <>
              <span className="sm:hidden">{headingShort}</span>
              <span className="hidden sm:inline">{heading}</span>
            </>
          ) : (
            heading
          )}
        </div>

        {/* 35px from sm up. On a phone the card is only ~340 wide, and at 35
            the longest hook pushed the year and keywords out of the bottom. */}
        <p
          className={`mt-6 shrink-0 text-[26px] leading-[33px] sm:text-[35px] sm:leading-[44px] ${
            hookFont ? HOOK_FONTS[hookFont] : "font-light italic"
          }`}
        >
          {hook}
        </p>

        {/* The pictures, in the space left between the hook and the year.
            flex-1 hands this box exactly that space and nothing more, so the
            hook and the year stay exactly where they were with or without
            pictures, and the pictures are positioned inside it. */}
        <div aria-hidden className="pointer-events-none relative my-4 min-h-0 flex-1">
          {artwork?.slice(0, 3).map((art, i) => {
            const slot = {
              ...SLOTS[Math.min(artwork.length, 3)][i],
              ...art.slot,
            };
            return (
              <div
                key={art.src}
                className="absolute"
                style={{
                  left: `${slot.left}%`,
                  top: `max(0%, min(${slot.top}%, calc(100% - ${slot.height}cqw)))`,
                  width: `${slot.width}cqw`,
                  height: `min(${slot.height}cqw, 100%)`,
                  transform: `rotate(${slot.tilt}deg)`,
                }}
              >
                <Image
                  src={art.src}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 90vw, 570px"
                  className="object-contain"
                />
              </div>
            );
          })}
        </div>

        {/* mt-auto pins the year and keywords to the bottom however long the
            text above runs. The keywords are held to one line: they wrap like
            words into a box exactly one line tall, so whichever keywords do
            not fit beside the year drop onto a hidden second line. They are
            listed in order of importance, so the ones that go are the last.
            Each keyword after the first carries its bullet in front, so the
            visible line always ends on a whole keyword, never on a bullet. */}
        <div className="mt-auto flex shrink-0 items-end justify-between gap-6 pt-4">
          <span className="whitespace-nowrap">{footer}</span>
          {keywords && (
            <span className="flex h-[21px] min-w-0 flex-1 flex-wrap justify-end gap-x-[0.3em] overflow-hidden">
              {keywords.map((keyword, i) => (
                <span key={keyword} className="whitespace-nowrap">
                  {i > 0 && "• "}
                  {keyword}
                </span>
              ))}
            </span>
          )}
        </div>
      </div>

      {/* Drawn rather than bordered, so hover can bend one outline into
          another. The two shapes are handed over as custom properties and the
          swap itself lives in globals.css, since a CSS transition is what
          interpolates them. non-scaling-stroke keeps the line exactly one
          screen pixel whatever the board scales to. */}
      {/* One outline per board, each shown only at the size it was drawn
          for: a viewBox stretched to another shape would squash the corners
          and every wave along with them. */}
      <Outline
        height={PHONE_H}
        shape={PHONE_OUTLINE}
        className="sm:hidden"
      />
      <Outline
        height={BOARD_H}
        shape={SQUARE_OUTLINE}
        className="hidden sm:block"
      />
    </Link>
  );
}

function TagLabel({
  tag,
  className,
}: {
  tag?: CardDesign["tag"];
  className: string;
}) {
  return (
    <span
      className={`flex shrink-0 items-center gap-[8px] whitespace-nowrap ${className}`}
    >
      {tag?.color && (
        <span
          className="size-1 shrink-0 rounded-full"
          style={{ backgroundColor: tag.color }}
        />
      )}
      {tag?.label}
    </span>
  );
}

// The square card's outline on its own, for anything else that wants the same
// wave. It bends when the nearest `group` around it is hovered.
export function SquareOutline() {
  return <Outline height={BOARD_H} shape={SQUARE_OUTLINE} className="" />;
}

function Outline({
  height,
  shape,
  className,
}: {
  height: number;
  shape: { resting: string; wave: string };
  className: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${SQUARE_W} ${height}`}
      aria-hidden
      className={`pointer-events-none absolute inset-0 size-full overflow-visible ${className}`}
    >
      <path
        className="artboard-outline"
        d={shape.resting}
        style={
          {
            "--outline-resting": `path("${shape.resting}")`,
            "--outline-wave": `path("${shape.wave}")`,
          } as React.CSSProperties
        }
        fill="none"
        stroke="#000000"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
