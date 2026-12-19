"use client";
import Link from "next/link";
import { articlePath } from "@/lib/article-fields";
import { useState, useSyncExternalStore } from "react";
import { articleKey, noteTags, notesStore, savedStore, type Note } from "@/lib/saved";
import type { MoveSummary } from "@/lib/types";
import type { ArticleSummary } from "./SearchView";
import { levelName } from "./Difficulty";
import { CardsIcon } from "./icons";
import { MoveRow } from "./MoveRow";
import { ListLabel } from "./PageHeader";

const NO_SAVED: string[] = [];
const NO_NOTES: Note[] = [];

export function SavedView({ moves, articles }: { moves: MoveSummary[]; articles: ArticleSummary[] }) {
  const keys = useSyncExternalStore(savedStore.subscribe, savedStore.all, () => NO_SAVED);
  const notes = useSyncExternalStore(notesStore.subscribe, notesStore.all, () => NO_NOTES);
  const [tab, setTab] = useState<"moves" | "articles">("moves");
  const savedMoves = keys.flatMap((k) => moves.filter((m) => m.slug === k));
  const savedArticles = keys.flatMap((k) => articles.filter((a) => articleKey(a.slug) === k));
  const noteCount = (slug: string) => notes.filter((n) => noteTags(n.body).includes(slug)).length;

  return (
    <>
      <div role="tablist" className="grid grid-cols-2 rounded-[14px] bg-chip p-1 text-[15px] font-semibold">
        {(["moves", "articles"] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-[10px] py-2.5 ${tab === t ? "bg-surface shadow-sm" : "text-muted"}`}>
            {t === "moves" ? "Moves" : "Concepts & history"}
          </button>
        ))}
      </div>

      {tab === "moves" ? (
        savedMoves.length === 0 ? (
          <Empty text="Tap the bookmark on any move to keep it here." />
        ) : (
          <>
            <Link href="/saved/review" className="mt-4 flex items-center gap-3.5 rounded-2xl bg-ink p-[18px] text-bg">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-on-accent"><CardsIcon className="size-[22px]" /></span>
              <span>
                <span className="block text-base font-bold">Review your saved moves</span>
                <span className="mt-0.5 block text-[13px] leading-[18px] opacity-80">Flip through each move’s cues and your notes, one card at a time.</span>
              </span>
            </Link>
            <section className="mt-5">
              <ListLabel>{savedMoves.length} {savedMoves.length === 1 ? "move" : "moves"}</ListLabel>
              {savedMoves.map((m) => {
                const n = noteCount(m.slug);
                return <MoveRow key={m.slug} move={m} meta={`${m.family} · ${levelName(m.difficulty)}${n ? ` · ${n} ${n === 1 ? "note" : "notes"}` : ""}`} />;
              })}
            </section>
          </>
        )
      ) : savedArticles.length === 0 ? (
        <Empty text="Tap the bookmark on any article to keep it here." />
      ) : (
        <section className="mt-5">
          <ListLabel>{savedArticles.length} saved</ListLabel>
          {savedArticles.map((a) => (
            <Link key={a.slug} href={articlePath(a)} className="block border-b border-line py-3">
              <span className="block text-xs font-bold tracking-[1.2px] text-muted uppercase">{a.type}</span>
              <span className="block text-base font-bold">{a.title}</span>
              <span className="mt-[3px] block text-[13px] text-muted">{a.dek}</span>
            </Link>
          ))}
        </section>
      )}
    </>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-line p-6 text-center">
      <p className="font-semibold">Nothing saved yet</p>
      <p className="mt-1 text-sm text-muted">{text}</p>
      <Link href="/bb" className="mt-4 inline-block rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-on-accent">Browse moves</Link>
    </div>
  );
}
