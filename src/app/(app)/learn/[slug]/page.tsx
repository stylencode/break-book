import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoveRow } from "@/components/MoveRow";
import { PageHeader } from "@/components/PageHeader";
import { getMove, summarize } from "@/lib/content";
import { getArticle, getArticles } from "@/lib/learn";
import { Markdown } from "@/lib/markdown";

export async function generateStaticParams() {
  const slugs = (await getArticles()).map((a) => ({ slug: a.slug }));
  // Cache Components needs at least one path; an unknown one renders the 404 page.
  return slugs.length ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  return a ? { title: a.title, description: a.dek } : { title: "Learn" };
}

export default async function ArticlePage({ params }: PageProps<"/learn/[slug]">) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  const moves = (await Promise.all(article.moves.map(getMove))).filter((m) => m !== undefined);
  return (
    <article>
      <PageHeader title={article.title} back={{ href: "/learn", label: "Learn" }} />
      <p className="mb-1 text-xs font-bold tracking-wide text-muted uppercase">{article.type}</p>
      <p className="mb-6 text-lg leading-snug">{article.dek}</p>
      <Markdown source={article.body} />
      {moves.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">Moves in this article</h2>
          <ul className="grid gap-2">{moves.map((m) => <li key={m.slug}><MoveRow move={summarize(m)} /></li>)}</ul>
        </section>
      )}
    </article>
  );
}
