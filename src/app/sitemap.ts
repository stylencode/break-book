import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { articlePath } from "@/lib/article-fields";
import { getMoves, isIndexable } from "@/lib/content";
import { getArticles } from "@/lib/learn";
import { absolute } from "@/lib/seo";
import { FAMILIES, familySlug } from "@/lib/types";

// Every public page that's worth finding in search. Moves without a
// description and how-to steps are left out until they're filled in.
// Rebuilt every few hours, so content published in the admin shows up
// without a deploy.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  const [moves, articles] = await Promise.all([getMoves(), getArticles()]);
  return [
    { url: absolute("/"), priority: 1 },
    { url: absolute("/bb"), priority: 0.9 },
    ...FAMILIES.map((f) => ({ url: absolute(`/family/${familySlug(f)}`), priority: 0.8 })),
    { url: absolute("/concepts"), priority: 0.7 },
    { url: absolute("/history"), priority: 0.7 },
    ...moves.filter(isIndexable).map((m) => ({ url: absolute(`/moves/${m.slug}`), lastModified: m.updatedAt, priority: 0.8 })),
    ...articles.map((a) => ({ url: absolute(articlePath(a)), lastModified: a.updatedAt, priority: 0.6 })),
  ];
}
