import { getArticle } from "@/lib/learn";
import { OG_SIZE, OG_TYPE, shareImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "BreakBook concept";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = await getArticle((await params).slug);
  return shareImage({ eyebrow: "Concept", title: article?.title ?? "BreakBook", detail: article?.dek });
}
