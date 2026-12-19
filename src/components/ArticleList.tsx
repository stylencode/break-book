import Link from "next/link";
import { articlePath } from "@/lib/article-fields";
import type { Article } from "@/lib/learn";

/** Numbered list of articles on the History and Concepts pages. */
export function ArticleList({ articles, empty }: { articles: Article[]; empty: string }) {
  if (!articles.length) return <p className="border-b border-line py-3 text-[15px] text-muted">{empty}</p>;
  return articles.map((a, i) => (
    <Link key={a.slug} href={articlePath(a)} className="flex gap-4 border-b border-line py-3">
      <span className="w-6 pt-0.5 font-display text-lg text-muted">{String(i + 1).padStart(2, "0")}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold">{a.title}</span>
        <span className="mt-[3px] block text-[13px] leading-[18px] text-muted">{a.dek}</span>
      </span>
    </Link>
  ));
}
