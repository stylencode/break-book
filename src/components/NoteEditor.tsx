"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { articlePath, type Article } from "@/lib/article-fields";
import { notesStore } from "@/lib/saved";
import { AtIcon } from "./icons";

type M = { slug: string; name: string; family: string };

/** New note screen (Figma 09): Cancel, Save, a large text area, and @ move suggestions. */
export function NoteEditor({ moves, articles }: { moves: M[]; articles: Pick<Article, "slug" | "title" | "type">[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const tag = params.get("tag");
  const from = articles.find((a) => a.slug === params.get("from"));
  const [draft, setDraft] = useState(tag ? `@${tag} ` : "");
  const mention = draft.match(/@([A-Za-z0-9-]*)$/)?.[1]?.toLowerCase();
  const suggestions = mention !== undefined ? moves.filter((m) => m.slug.includes(mention) || m.name.toLowerCase().includes(mention)).slice(0, 4) : [];
  const back = tag ? `/moves/${tag}` : from ? articlePath(from) : "/notebook";

  function save() {
    if (!draft.trim()) return;
    notesStore.add(draft.trim(), from?.title);
    router.push(back);
  }

  return (
    <div className="pt-5">
      <div className="flex items-center justify-between">
        <Link href={back} className="text-[15px] font-semibold text-muted">Cancel</Link>
        <h1 className="text-base font-bold">New note</h1>
        <button type="button" onClick={save} disabled={!draft.trim()} className="rounded-xl bg-accent px-3.5 py-1.5 text-sm font-bold text-on-accent disabled:opacity-40">Save</button>
      </div>
      <p className="mt-5 text-[13px] font-semibold text-muted">{from ? `From “${from.title}”` : "Note"} · Today</p>
      <label htmlFor="note" className="sr-only">Note</label>
      <textarea
        id="note"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={5}
        autoFocus
        placeholder="What did you work on? Type @ to tag a move."
        className="mt-2 w-full resize-none bg-transparent text-xl leading-7 outline-none placeholder:text-muted"
      />
      {suggestions.length > 0 && (
        <div className="overflow-hidden rounded-[14px] border border-line bg-surface shadow-lg">
          <p className="flex items-center gap-1.5 px-3.5 pt-2.5 pb-1.5 text-xs font-bold text-muted"><AtIcon className="size-3.5" /> Tag a move</p>
          <ul>
            {suggestions.map((m) => (
              <li key={m.slug}>
                <button type="button" onClick={() => setDraft(draft.replace(/@[A-Za-z0-9-]*$/, `@${m.slug} `))} className="block w-full px-3.5 py-2.5 text-left hover:bg-chip">
                  <span className="block text-[15px] font-bold">{m.name}</span>
                  <span className="block text-[13px] text-muted">{m.family}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-3.5 text-[13px] leading-[19px] text-muted">Type @ to tag a move. Tagged notes show up on that move’s page under Your notes.</p>
    </div>
  );
}
