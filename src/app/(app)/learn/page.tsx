import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ChevronIcon } from "@/components/icons";
import { getArticles, getTimeline } from "@/lib/learn";

export const metadata: Metadata = { title: "Learn", description: "Breaking history, the timeline, and core concepts like the cypher." };

function ArticleLink({ href, title, dek }: { href: string; title: string; dek: string }) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4 hover:bg-chip">
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm text-muted">{dek}</span>
      </span>
      <ChevronIcon className="size-4 shrink-0 text-muted" />
    </Link>
  );
}

export default async function LearnPage() {
  const [history, concepts, timeline] = await Promise.all([getArticles("History"), getArticles("Concept"), getTimeline()]);
  return (
    <>
      <PageHeader title="Learn" back={{ href: "/", label: "Browse" }} />

      <section aria-labelledby="history">
        <h2 id="history" className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">History</h2>
        <ul className="grid gap-2">
          {history.map((a) => <li key={a.slug}><ArticleLink href={`/learn/${a.slug}`} title={a.title} dek={a.dek} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="timeline" className="mt-8">
        <h2 id="timeline" className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">Timeline</h2>
        <ol className="relative grid gap-4 border-l-2 border-line pl-5">
          {timeline.map((t) => (
            <li key={t.when + t.what} className="relative">
              <span aria-hidden className={`absolute top-1.5 -left-[27px] rounded-full ${t.key ? "size-3.5 bg-accent ring-4 ring-bg" : "size-3 bg-line ring-4 ring-bg"}`} />
              <span className={`block text-xs font-semibold ${t.key ? "text-ink" : "text-muted"}`}>{t.when}</span>
              <span className={t.key ? "font-semibold" : ""}>{t.what}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="concepts" className="mt-8">
        <h2 id="concepts" className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">Concepts</h2>
        <ul className="grid gap-2">
          {concepts.map((a) => <li key={a.slug}><ArticleLink href={`/learn/${a.slug}`} title={a.title} dek={a.dek} /></li>)}
        </ul>
      </section>
    </>
  );
}
