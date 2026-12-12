import type { Metadata } from "next";
import { TopNav } from "@/components/PageHeader";
import { ReviewCards } from "@/components/ReviewCards";
import { getMoves } from "@/lib/content";

export const metadata: Metadata = { title: "Review saved moves" };

export default async function ReviewPage() {
  const moves = (await getMoves()).map(({ slug, name, family, difficulty, cues, howTo }) => ({ slug, name, family, difficulty, cues, howTo }));
  return (
    <>
      <TopNav back={{ href: "/saved", label: "Saved" }} />
      <ReviewCards moves={moves} />
    </>
  );
}
