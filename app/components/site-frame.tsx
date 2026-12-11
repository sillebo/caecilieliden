"use client";

import { ReactNode } from "react";
import FlowerLink from "@/app/components/flower-link";
import CustomCursor from "@/app/components/custom-cursor";
import BioBlock from "@/app/components/bio-block";
import ContactBlock, { SocialLinks } from "@/app/components/contact-block";

// Shared "frame" for the site's main pages (project grid, art grid, and
// eventually about me): fixed home flower, top nav aligned with the content
// column, a fixed name/bio sidebar, and socials pinned to the bottom-left
// corner. Only the right-hand content (passed as children) differs per page.
// The page container shrink-wraps its content rather than filling the window,
// so the bio and the content centre on screen as one block and the gap between
// them is fixed — no column ever absorbs the leftover width. Every fixed
// element uses this same container, so they stay aligned with the content.
//
// The side padding is 48px from lg up. The flower pins itself to the
// viewport's top-left corner there (16 + 55 = 71 down), and the page starts
// 87 down, so nothing beside it ever reaches up into its corner. Below lg the
// flower scrolls with the page and the padding stays 16.
//
// The gap between bio and content is 48 from lg up, twice the 24 between the
// cards, so the bio reads as its own column rather than one more card.
//
// 892  = 96 padding + 288 sidebar + 48 gap + one 460 card.
// 1488 = 96 padding + 240 sidebar + 48 gap + two 540 squares and their 24
//        gap. Between 1400 and 1488 the squares shrink to fill the column, so
//        the margins stay at 48; past 1488 they stop growing and the block
//        centres.
//
// The switch is written at 1400, where the content column is comfortably
// past the 944 that two squares need even with a classic scrollbar taking
// its share of the window. The frame and the sidebar change together there,
// and nothing before it, so on any narrower window the block holds one
// column of cards and stays centred with the leftover split evenly.
const CONTAINER =
  "mx-auto w-full max-w-[844px] px-4 min-[1024px]:max-w-[892px] min-[1024px]:px-[48px] min-[1400px]:max-w-[1488px]";

// The sidebar, and the spacer that keeps its width in the flow. The two are
// the same column and must not drift apart.
const SIDEBAR = "w-72 min-[1400px]:w-60";

export default function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <CustomCursor />

      {/* FlowerLink pins itself to the viewport's top-left, so it is not part
          of the page flow and nothing here can move it. */}
      <FlowerLink />

      {/* The page starts 87 down: the flower's 16px corner, its 55px, and the
          same 16 again, so the first section header sits under the flower,
          held off it by the distance the flower is held off the corner. */}
      <main className={`${CONTAINER} pt-[87px] pb-16`}>
        <div className="flex flex-col lg:flex-row gap-10 min-[1024px]:gap-12">
          {/* Bio in the stacked layout — the lg version is rendered fixed
              below. Capped to a card's width so the justified word rows never
              stretch wider than the projects sitting underneath them. */}
          <div className="lg:hidden w-full max-w-[460px] mx-auto shrink-0">
            <BioBlock />
          </div>

          {/* Spacer preserving the sidebar's width in the layout on desktop */}
          <div className={`hidden lg:block shrink-0 ${SIDEBAR}`} />

          {/* Page content. lg:flex-1 is load-bearing: without it this column
              is shrink-to-fit, so its width is whatever its contents claim.
              The art grid claims nothing until its images have laid out, which
              collapsed the column to just its own column gaps — everything
              inside rendered a few pixels wide and then sprang out to full
              size once the pictures arrived. Growing into the row's leftover
              space instead makes the width a fact of the layout, known on the
              first frame and independent of what is inside.

              A query container, so the project cards can switch shape on how
              much room they have actually been given rather than on the window
              width. The two are not the same number: a classic scrollbar is
              part of the window but not of the page, so at a window of 1328 to
              1342 the media query said "wide" while the column was still a few
              pixels short of the 944 a wide card needs. The card took the
              leftover width instead, and since its text does not scale with
              it, words dropped between lines for that whole stretch. */}
          <div className="@container min-w-0 lg:flex-1">{children}</div>
        </div>

        {/* Socials: part of normal page flow when stacked,
            sitting at the very bottom instead of pinned over the content. */}
        <div className="lg:hidden flex flex-col gap-3 mt-10 w-full max-w-[460px] mx-auto">
          <ContactBlock />
        </div>
      </main>

      {/* Sidebar: one fixed column running from the top of the main content
          down to the bottom margin, with the bio and the socials under it
          centred in it together as one block, lifted a little above the middle by
          the bottom padding. Pinned to the viewport, so it never moves on scroll. */}
      <div
        className="hidden lg:flex fixed inset-x-0 top-[87px] bottom-16 z-30 pointer-events-none"
      >
        <div className={`${CONTAINER} flex`}>
          <div
            className={`pointer-events-auto flex flex-col justify-center gap-8 pb-24 ${SIDEBAR}`}
          >
            <BioBlock />
            <SocialLinks />
          </div>
        </div>
      </div>
    </div>
  );
}
