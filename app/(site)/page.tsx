import ArtboardCard, { CardDesign } from "@/app/components/artboard-card";
import PaintingGrid from "@/app/components/painting-grid";
import SectionHeader from "@/app/components/section-header";

// Each card is drawn in code from its 470x470 Figma artboard: title, hook,
// year and keywords are all real text. The artwork is scattered across the
// card's empty middle, in the order listed here. The longer description is not drawn for now. `title` stays
// the long, readable version used as the link's accessible name.
const projects: {
  href: string;
  title: string;
  design: CardDesign;
  /** Left off the front page for now, but kept so it can come back. */
  hidden?: boolean;
}[] = [
  {
    href: "/projects/co-design-ai-acute-health",
    title:
      "Co-designing AI for the Danish emergency medical helpline Akuttelefonen 1813 (Bachelor Thesis Project)",
    design: {
      heading:
        "Bachelor thesis: Co-designing AI for the Danish emergency medical helpline Akuttelefonen 1813",
      headingShort:
        "Bachelor thesis: Co-designing AI for the Danish emergency medical helpline",
      // \u2060 (word joiner) keeps "high-risk" from splitting at its hyphen.
      hook: "How should we design AI for high-\u2060risk situations?",
      footer: "2026",
      description:
        'Denmark\'s emergency helpline Akuttelefonen 1813 answers ~900,000 calls a year. A third of the calls are non-acute, with wait times of hours on the busiest days. We found uncertainty to be the main cause. People cannot tell whether their own situation counts as "acute." Through co-design with former callers, we developed a set of interaction design policies for an AI self-triage system that helps people assess their own situation with confidence.',
      keywords: ["AI", "Co-design", "Healthcare", "Design Research", "IxD"],
      artwork: [
        // A touch smaller than the shared two-picture layout, so the left
        // photo can come in from the edge without the right one running out.
        {
          src: "/projects/co-design-ai-acute-health/workshop-1.png",
          slot: { left: 2, width: 40, height: 29 },
        },
        {
          src: "/projects/co-design-ai-acute-health/workshop-2.png",
          slot: { left: 51, width: 40, height: 29 },
        },
      ],
    },
  },
  {
    href: "/projects/led-installation-strangers-transit",
    title: "Strangers on Transit LED Installation",
    design: {
      heading: "Strangers on transit",
      hook: "How can strangers be nudged to play together?",
      hookFont: "bitcount",
      footer: "2026",
      description:
        "On transport we sit together but disappear into our phones. I built a playful LED system that lets strangers connect through low stakes interaction.",
      keywords: ["Play", "Public Spaces", "Design Research", "Arduino", "IxD"],
      artwork: [
        { src: "/projects/led-installation-strangers-transit/led-closeup.png" },
        { src: "/projects/led-installation-strangers-transit/stog.png" },
      ],
    },
  },
  {
    href: "/projects/1000-rejections-journey-creative-data-viz",
    title: "1000 Rejections, a Live Experiment and Creative Data Visualization",
    design: {
      heading: "1000 rejections",
      hook: "Visualizing getting myself rejected 1000 times",
      hookFont: "serif",
      footer: "2026-2027",
      tag: { label: "Live Experiment", color: "#EE2427" },
      description:
        "A live data visualization of 1000 asks/rejections over a year. Every ask I make adds a node to a spiral that grows and flowers outward as I grow.",
      keywords: [
        "Creative Coding",
        "Creative Data Visualization",
        "Personal Data",
      ],
      artwork: [
        // The top half of the spiral, as wide as the text, sitting on the
        // year line like a rising sun.
        {
          src: "/projects/1000-rejections-journey-creative-data-viz/dots-top.png",
          slot: { left: 0, top: 100, width: 88.9, height: 44.4, tilt: 0 },
        },
      ],
    },
  },
  {
    href: "/projects/hover-states",
    title: "Hover states, a collection of small interactions",
    hidden: true,
    design: {
      heading: "Hover states",
      hook: "What happens when you get a little closer?",
      footer: "2026",
      keywords: ["Interaction Design", "Creative Coding", "Play"],
      artwork: [
        // The needles piece from the page, frozen mid-hover.
        {
          src: "/projects/hover-states/needles.svg",
          slot: { left: 0, top: 100, width: 88.9, height: 40, tilt: 0 },
        },
      ],
    },
  },
  {
    href: "/projects/codesign-project",
    title: "Co-designing with a Live-Action Roleplay Community",
    hidden: true,
    design: {
      heading: "Co-design with a live-action roleplay community",
      hook: "How do you check in a fantasy army without the queue?",
      footer: "2025",
      description:
        "Long check in queues at events were wearing the volunteers down. With them we co-designed a QR-code check in that cuts the manual work.",
      keywords: ["Participatory Design", "Co-design", "Community", "Play"],
      artwork: [{ src: "/projects/codesign-project/photo.png" }],
    },
  },
];

export default function Home() {
  return (
    <>
      {/* One square card a row until the content column can hold two of the
          old 460 squares (944 with their gap), then two a row that grow with
          the column up to 640 each. A single card beside the bio stops at 560. The switch is a container query on the
          content column, not the window — see the note on the container in
          SiteFrame. mx-auto only while the page is stacked, where the cards
          centre under the bio. Once the bio is a sidebar the cards start at
          the left edge of their column, so the gap beside the bio stays the
          layout's gap. The header sits inside the same box, so it always
          lines up with the cards' left edge. */}
      <section
        aria-labelledby="design-projects"
        className="mx-auto w-full max-w-[460px] lg:mx-0 lg:max-w-[560px] @min-[944px]:max-w-[1304px]"
      >
        <SectionHeader id="design-projects">design projects</SectionHeader>
        <div className="grid grid-cols-1 content-start gap-6 @min-[944px]:grid-cols-2">
          {projects
            .filter((project) => !project.hidden)
            .map(({ href, title, design }) => (
              <ArtboardCard
                key={href}
                href={href}
                title={title}
                design={design}
              />
            ))}
        </div>
      </section>

      {/* Anchored, so the old /art address and the gallery's flower can land
          straight on it. scroll-mt keeps the header clear of the top edge,
          the same 87 the page itself starts at. */}
      <section
        id="paintings"
        aria-labelledby="paintings-header"
        className="mt-16 scroll-mt-[87px]"
      >
        <SectionHeader id="paintings-header">paintings</SectionHeader>
        <PaintingGrid />
      </section>
    </>
  );
}
