import { levelName } from "@/components/Difficulty";
import { getMove } from "@/lib/content";
import { OG_SIZE, OG_TYPE, shareImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "BreakBook move";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const move = await getMove((await params).slug);
  if (!move) return shareImage({ eyebrow: "Breaking moves", title: "BreakBook" });
  return shareImage({
    eyebrow: `${move.family} · ${levelName(move.difficulty)}`,
    title: move.name,
    detail: move.howTo.length ? `How to do it, step by step: ${move.howTo.length} steps, cues and common mistakes` : "Steps, cues and history",
  });
}
