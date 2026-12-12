import type { Metadata } from "next";
import Link from "next/link";
import { ListLabel, TopNav } from "@/components/PageHeader";
import { getArticles, getTimeline } from "@/lib/learn";

export const metadata: Metadata = { title: "Learn", description: "Breaking history, the timeline, and core concepts like the cypher." };

function ArticleRow({ slug, title, dek, n }: { slug: string; title: string; dek: string; n: number }) {
  return (
    <Link href={`/learn/${slug}`} className="flex gap-4 border-b border-line py-3">
      <span className="w-6 pt-0.5 font-display text-lg text-muted">{String(n).padStart(2, "0")}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold">{title}</span>
        <span className="mt-[3px] block text-[13px] leading-[18px] text-muted">{dek}</span>
      </span>
    </Link>
  );
}

export default async function LearnPage() {
  const [history, concepts, timeline] = await Promise.all([getArticles("History"), getArticles("Concept"), getTimeline()]);
  return (
    <>
      <TopNav back={{ href: "/browse", label: "Browse" }} />
      <header className="mt-2 mb-6">
        <h1 className="font-display text-[44px] leading-none tracking-[1px] uppercase">Learn</h1>
        <p className="mt-2 text-base leading-[22px] text-muted">Where breaking comes from, and the ideas that hold it together.</p>
      </header>

      <section id="history" aria-label="History" className="scroll-mt-4">
        <ListLabel>History</ListLabel>
        {history.map((a, i) => <ArticleRow key={a.slug} n={i + 1} {...a} />)}
      </section>

      <section aria-labelledby="timeline" className="mt-8">
        <ListLabel>Timeline</ListLabel>
        <ol className="relative mt-3 grid gap-4 border-l-2 border-line pl-5">
          {timeline.map((t) => (
            <li key={t.when + t.what} className="relative">
              <span aria-hidden className={`absolute top-1.5 -left-[27px] rounded-full ${t.key ? "size-3.5 bg-accent ring-4 ring-bg" : "size-3 bg-line ring-4 ring-bg"}`} />
              <span className={`block text-xs font-semibold ${t.key ? "text-ink" : "text-muted"}`}>{t.when}</span>
              <span className={`text-[15px] ${t.key ? "font-semibold" : ""}`}>{t.what}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="concepts" aria-label="Concepts" className="mt-8 scroll-mt-4">
        <ListLabel>Concepts</ListLabel>
        {concepts.map((a, i) => <ArticleRow key={a.slug} n={i + 1} {...a} />)}
      </section>
    </>
  );
}
