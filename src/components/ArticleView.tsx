import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleSaveButton } from "@/components/ArticleSaveButton";
import { Chip } from "@/components/Chip";
import { EditIcon } from "@/components/icons";
import { SectionTitle, TopNav } from "@/components/PageHeader";
import { articlePath } from "@/lib/article-fields";
import { getMove } from "@/lib/content";
import { getArticle, getArticles, type Article } from "@/lib/learn";
import { Markdown } from "@/lib/markdown";
import { absolute, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

// Concepts live at /concepts/[slug] and history at /history/[slug]. Both
// routes render this, each with its own type.

const SECTION = { Concept: { label: "Concepts", href: "/concepts" }, History: { label: "History", href: "/history" } } as const;

export async function articleParams(type: Article["type"]) {
  const slugs = (await getArticles(type)).map((a) => ({ slug: a.slug }));
  // Cache Components needs at least one path; an unknown one renders the 404 page.
  return slugs.length ? slugs : [{ slug: "none" }];
}

async function find(type: Article["type"], slug: string) {
  const a = await getArticle(slug);
  return a?.type === type ? a : undefined;
}

export async function articleMetadata(type: Article["type"], slug: string): Promise<Metadata> {
  const a = await find(type, slug);
  if (!a) return { title: SECTION[type].label };
  // "Musicality in breaking" matches how people search for a concept.
  const title = a.type === "Concept" && !/breaking/i.test(a.title) ? `${a.title} in breaking` : a.title;
  return pageMeta({ title, socialTitle: a.title, description: a.dek, path: articlePath(a), type: "article" });
}

export async function ArticleView({ type, slug }: { type: Article["type"]; slug: string }) {
  const article = await getArticle(slug);
  if (!article) notFound();
  // An editor switched its type: send the old address to the new one.
  if (article.type !== type) permanentRedirect(articlePath(article));
  const section = SECTION[article.type];
  const path = articlePath(article);
  const moves = (await Promise.all(article.moves.map(getMove))).filter((m) => m !== undefined);
  const minutes = Math.max(1, Math.round(article.body.split(/\s+/).length / 200));
  const structured = [
    {
      "@type": "Article",
      headline: article.title,
      description: article.dek,
      url: absolute(path),
      mainEntityOfPage: absolute(path),
      articleSection: section.label,
      image: absolute("/images/cypher-hero.jpg"),
      publisher: { "@type": "Organization", name: SITE_NAME, url: absolute("/") },
      ...(article.updatedAt && { dateModified: article.updatedAt }),
    },
    breadcrumbs([[section.label, section.href], [article.title, path]]),
  ];
  return (
    <article>
      <JsonLd data={structured} />
      <TopNav
        back={section}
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
      <div className="relative -mx-6 my-6 h-[220px] overflow-hidden md:mx-0 md:h-[400px] md:rounded-2xl standalone:-mx-6 standalone:h-[220px] standalone:rounded-none">
        <Image src="/images/cypher-hero.jpg" alt="" fill sizes="(min-width: 768px) 976px, 448px" className="object-cover grayscale" />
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
