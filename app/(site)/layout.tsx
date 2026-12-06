import { ReactNode } from "react";
import SiteFrame from "@/app/components/site-frame";

// Shared layout for the front page and the about page, so SiteFrame stays
// mounted across client-side navigation between them.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
