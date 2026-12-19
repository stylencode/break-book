import { notFound, permanentRedirect } from "next/navigation";
import { articlePath } from "@/lib/article-fields";
import { getArticle, getArticles } from "@/lib/learn";

// Articles used to live at /learn/[slug]. They're at /concepts/[slug] and
// /history/[slug] now; old links and bookmarks get a permanent redirect.

export async function generateStaticParams() {
  const slugs = (await getArticles()).map((a) => ({ slug: a.slug }));
  return slugs.length ? slugs : [{ slug: "none" }];
}

export default async function OldArticlePage({ params }: PageProps<"/learn/[slug]">) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  permanentRedirect(articlePath(article));
}
