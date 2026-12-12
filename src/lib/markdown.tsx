import Link from "next/link";
import { Fragment, type ReactNode } from "react";

// A small Markdown renderer for BreakBook articles: ## headings, paragraphs,
// "- " lists, **bold**, *italic* and [links](url). Enough for editorial
// content without pulling in a full Markdown library.
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.length > 1) return <em key={i}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      return href.startsWith("/") ? (
        <Link key={i} href={href} className="underline decoration-accent decoration-2 underline-offset-2">{label}</Link>
      ) : (
        <a key={i} href={href} target="_blank" rel="noreferrer" className="underline decoration-accent decoration-2 underline-offset-2">{label}</a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.trim().split(/\n\s*\n/);
  return (
    <div className="grid gap-4 text-base leading-[26px]">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (block.startsWith("## ")) return <h2 key={i} className="mt-2 text-[19px] leading-normal font-bold">{block.slice(3)}</h2>;
        if (lines.every((l) => /^- /.test(l)))
          return <ul key={i} className="grid list-disc gap-2 pl-5 marker:text-muted">{lines.map((l, j) => <li key={j}>{inline(l.slice(2))}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l)))
          return <ol key={i} className="grid list-decimal gap-1.5 pl-5">{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\d+\. /, ""))}</li>)}</ol>;
        return <p key={i}>{inline(block.replace(/\n/g, " "))}</p>;
      })}
    </div>
  );
}
