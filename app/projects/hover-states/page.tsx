import ArticleColumn, {
  ArticleChapter,
} from "@/app/components/article-column";
import {
  BloomTile,
  LettersTile,
  NeedlesTile,
  RevealTile,
  ShyTile,
  WaveTile,
} from "./hover-tiles";

// One full-width chapter: the page is the collection itself, so there is no
// text column to alternate with.
const CHAPTERS: ArticleChapter[] = [
  {
    id: "collection",
    label: "hover states",
    full: true,
    content: (
      <>
        <p>
          A small collection of things that happen when you get close. Move over
          each square, or drag a finger across it.
        </p>
        <div className="grid grid-cols-1 gap-6 pt-4 min-[640px]:grid-cols-2 min-[1024px]:grid-cols-3">
          <WaveTile />
          <NeedlesTile />
          <BloomTile />
          <LettersTile />
          <RevealTile />
          <ShyTile />
        </div>
      </>
    ),
  },
];

export default function HoverStatesPage() {
  return <ArticleColumn title="Hover states" year="2026" chapters={CHAPTERS} />;
}
