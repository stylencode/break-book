import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./site";

/**
 * Title, description, canonical URL and share preview for a public page.
 * Child segments replace `openGraph` wholesale, so every page sets all of it.
 */
export function pageMeta({ title, socialTitle = title, description, path, type = "website" }: {
  /** The title in search results and the browser tab. Written the way people search. */
  title: string;
  /** The shorter title on share previews. Defaults to `title`. */
  socialTitle?: string;
  description: string;
  path: string;
  type?: "website" | "article";
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: socialTitle, description, url: path, siteName: SITE_NAME, type, locale: "en_US" },
    twitter: { card: "summary_large_image", title: socialTitle, description },
  };
}

export const absolute = (path: string) => `${SITE_URL}${path}`;

/** A BreadcrumbList for structured data: [["Power", "/family/power"], ["Windmill", "/moves/windmill"]]. */
export function breadcrumbs(trail: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [[SITE_NAME, "/"] as const, ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absolute(path),
    })),
  };
}

/** Structured data for search engines. `<` is escaped so content can't close the script tag. */
export function JsonLd({ data }: { data: object | object[] }) {
  const graph = Array.isArray(data) ? { "@context": "https://schema.org", "@graph": data } : { "@context": "https://schema.org", ...data };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />;
}
