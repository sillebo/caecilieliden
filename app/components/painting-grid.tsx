import ImageBlock from "@/app/components/image-block";
import { getAllGalleryItems } from "@/lib/gallery";

// Manual display order (overrides the default alphabetical-by-slug order),
// swapped per request: tulips/blue-heron, then self-portrait/portrait-of-my-sister.
const ORDER = [
  "tulips",
  "cherry-girl",
  "red-waves",
  "chicken",
  "graphics-for-portfolio-website",
  "blue-heron",
  "mosaic-of-life",
  "blurry-flowers",
  "fruits",
  "self-portrait",
  "portrait-of-my-sister",
  "dream-landscape",
];

// Left off the front page. The files stay, so a painting can come back by
// taking it out of this list (and putting it back in ORDER).
const HIDDEN = new Set(["mika"]);

// The paintings as a masonry of columns, each one linking to its gallery page.
export default function PaintingGrid() {
  const artworks = getAllGalleryItems()
    .filter((item) => !HIDDEN.has(item.slug))
    .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

  return (
    <div className="columns-2 lg:columns-3 gap-1.5 sm:gap-5 lg:gap-6">
      {artworks.map((item) => (
        <ImageBlock
          key={item.slug}
          src={item.images[0].src}
          width={item.images[0].width}
          height={item.images[0].height}
          alt={item.metadata.title}
          href={`/gallery/${item.slug}`}
        />
      ))}
    </div>
  );
}
