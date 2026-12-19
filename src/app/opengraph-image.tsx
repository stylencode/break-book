import { OG_SIZE, OG_TYPE, shareImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "BreakBook, the breaking reference in your pocket";

export default function Image() {
  return shareImage({ eyebrow: "The breaking reference", title: "Look it up. Then drill it.", detail: "Every move from toprock to power, with steps, cues and history" });
}
