import { getFamily } from "@/lib/content";
import { OG_SIZE, OG_TYPE, shareImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "BreakBook move family";

export default async function Image({ params }: { params: Promise<{ family: string }> }) {
  const data = await getFamily((await params).family);
  if (!data) return shareImage({ eyebrow: "Breaking moves", title: "BreakBook" });
  return shareImage({ eyebrow: `${data.moves.length} moves`, title: data.family === "Power" ? "Power moves" : data.family, detail: "Every move with steps, cues and history" });
}
