import ArticleColumn, {
  ArticleChapter,
} from "@/app/components/article-column";
import { outlineFor } from "@/app/components/artboard-card";
import ExplosivePill from "./explosive-pill";
import MagnetPill from "./magnet-pill";
import OilyPill from "./oily-pill";
import SpeechPill from "./speech-pill";
import TackyPill from "./tacky-pill";

// A plain pill, drawn like the site's "next project" button: 36px tall, so an
// 18px radius makes each end a true half-circle. No hover state of its own yet.
function Pill({
  className = "",
  children,
}: {
  className?: string;
  children: string;
}) {
  return (
    <button
      type="button"
      className={`flex h-9 items-center rounded-[18px] border border-black bg-white px-[18px] font-mono text-[14px] whitespace-nowrap text-black ${className}`}
    >
      {children}
    </button>
  );
}

// The same pill, but hovering bends its outline into the wave the front-page
// cards have. The waves are 12px long: three of them make the 36px height, and
// 13 the width, so every wave on the pill is the same size. 17.5 is half the
// height inside the line, which makes the resting ends true half-circles. The
// bending itself is the cards' own rule in globals.css.
const CURLY_W = 156;
const CURLY_H = 36;
const CURLY_OUTLINE = outlineFor(CURLY_W, CURLY_H, 12, 2, 17.5);

function CurlyPill({ children }: { children: string }) {
  return (
    <button
      type="button"
      style={{ width: CURLY_W, height: CURLY_H }}
      className="group relative flex items-center justify-center font-mono text-[14px] whitespace-nowrap text-black"
    >
      <svg
        viewBox={`0 0 ${CURLY_W} ${CURLY_H}`}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <path
          className="artboard-outline"
          d={CURLY_OUTLINE.resting}
          style={
            {
              "--outline-resting": `path("${CURLY_OUTLINE.resting}")`,
              "--outline-wave": `path("${CURLY_OUTLINE.wave}")`,
            } as React.CSSProperties
          }
          fill="none"
          stroke="#000000"
          strokeWidth={1}
        />
      </svg>
      {children}
    </button>
  );
}

const CHAPTERS: ArticleChapter[] = [
  {
    id: "pill",
    label: "pill",
    full: true,
    content: (
      <>
        <p>My exploration of playful hover states</p>
        <div className="flex flex-wrap gap-x-10 gap-y-12 pt-4">
          <Pill>pill shaped button</Pill>
          <CurlyPill>curly button</CurlyPill>
          <TackyPill>tacky button</TackyPill>
          <ExplosivePill>explosive button</ExplosivePill>
          <SpeechPill>speaking button</SpeechPill>
          <OilyPill>oily button</OilyPill>
          <MagnetPill>magnetic button</MagnetPill>
          {/* Trembles the way phone icons do while they are being moved. */}
          <Pill className="hover:animate-[jiggle_240ms_linear_infinite] motion-reduce:animate-none!">
            vibrating button
          </Pill>
        </div>
      </>
    ),
  },
];

export default function HoverStatesPage() {
  return <ArticleColumn title="Hover states" year="2026" chapters={CHAPTERS} />;
}
