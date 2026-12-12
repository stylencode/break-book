import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleSaveButton } from "@/components/ArticleSaveButton";
import { Chip } from "@/components/Chip";
import { EditIcon } from "@/components/icons";
import { SectionTitle, TopNav } from "@/components/PageHeader";
import { getMove } from "@/lib/content";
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
  const minutes = Math.max(1, Math.round(article.body.split(/\s+/).length / 200));
  return (
    <article>
      <TopNav
        back={article.type === "Concept" ? { href: "/concepts", label: "Concepts" } : { href: "/history", label: "History" }}
        actions={
          <>
            <Link href={`/notebook/new?from=${article.slug}`} aria-label={`Write a note about ${article.title}`}><EditIcon className="size-[22px]" /></Link>
            <ArticleSaveButton slug={article.slug} title={article.title} />
          </>
        }
      />
      <header className="mt-2">
        <p className="text-xs font-bold tracking-[1.2px] text-muted uppercase">{article.type} · {minutes} min read</p>
        <h1 className="mt-2 font-display text-5xl leading-[52px] tracking-[1px] uppercase">{article.title}</h1>
        <p className="mt-2 text-[17px] leading-[25px] text-muted">{article.dek}</p>
      </header>
      <div className="relative -mx-6 my-6 h-[220px] overflow-hidden">
        <Image src="/images/cypher-hero.jpg" alt="" fill sizes="448px" className="object-cover grayscale" />
      </div>
      <Markdown source={article.body} />
      {moves.length > 0 && (
        <section className="mt-6 flex flex-col gap-2.5">
          <SectionTitle>Related</SectionTitle>
          <div className="flex flex-wrap gap-2">{moves.map((m) => <Chip key={m.slug} href={`/moves/${m.slug}`}>{m.name}</Chip>)}</div>
        </section>
      )}
    </article>
  );
}
