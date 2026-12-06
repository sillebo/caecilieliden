import { redirect } from "next/navigation";

// The paintings now live on the front page as their own section, so the old
// address sends people straight there.
export default function ArtPage() {
  redirect("/#paintings");
}
