import type { Metadata } from "next";
import { ArticleList } from "@/components/ArticleList";
import { ListLabel, TopNav } from "@/components/PageHeader";
import { getArticles, getTimeline } from "@/lib/learn";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "History of breaking: stories and timeline", socialTitle: "History", description: "Where breaking comes from: the stories and the timeline.", path: "/history" });

export default async function HistoryPage() {
  const [history, timeline] = await Promise.all([getArticles("History"), getTimeline()]);
  return (
    <>
      <TopNav back={{ href: "/bb", label: "Browse" }} />
      <header className="mt-2 mb-6">
        <h1 className="font-display text-[44px] leading-none tracking-[1px] uppercase">History</h1>
        <p className="mt-2 text-base leading-[22px] text-muted">Where breaking comes from, from the Bronx to the world stage.</p>
      </header>

      <section aria-label="Stories">
        <ListLabel>Stories</ListLabel>
        <ArticleList articles={history} empty="No stories published yet." />
      </section>

      <section aria-label="Timeline" className="mt-8">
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
    </>
  );
}
