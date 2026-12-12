import ArticleColumn, {
  ArticleChapter,
} from "@/app/components/article-column";

// A plain pill, drawn like the site's "next project" button: 36px tall, so an
// 18px radius makes each end a true half-circle. No hover state of its own yet.
function Pill({ children }: { children: string }) {
  return (
    <button
      type="button"
      className="flex h-9 items-center rounded-[18px] border border-black bg-white px-[18px] font-mono text-[14px] whitespace-nowrap text-black"
    >
      {children}
    </button>
  );
}

const CHAPTERS: ArticleChapter[] = [
  {
    id: "pill",
    label: "pill",
    full: true,
    content: <Pill>hover me</Pill>,
  },
];

export default function HoverStatesPage() {
  return <ArticleColumn title="Hover states" year="2026" chapters={CHAPTERS} />;
}
