"use client";
import Link from "next/link";
import { articlePath } from "@/lib/article-fields";
import { useDeferredValue, useState, useSyncExternalStore } from "react";
import { notesStore, recentSearches, type Note } from "@/lib/saved";
import type { MoveSummary } from "@/lib/types";
import { Chip } from "./Chip";
import { levelName } from "./Difficulty";
import { ClockIcon, CloseIcon, SearchIcon } from "./icons";
import { MoveRow } from "./MoveRow";
import { NoteBody, noteDate } from "./NoteBody";
import { ListLabel } from "./PageHeader";

export type ArticleSummary = { slug: string; title: string; type: "History" | "Concept"; dek: string };

const FILTERS = ["All", "Moves", "Concepts", "History", "My notes"] as const;
const NO_NOTES: Note[] = [];
const NO_RECENT: string[] = [];

export function SearchView({ moves, articles }: { moves: MoveSummary[]; articles: ArticleSummary[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const notes = useSyncExternalStore(notesStore.subscribe, notesStore.all, () => NO_NOTES);
  const recent = useSyncExternalStore(recentSearches.subscribe, recentSearches.all, () => NO_RECENT);
  const q = useDeferredValue(query.trim().toLowerCase());
  const show = (f: (typeof FILTERS)[number]) => filter === "All" || filter === f;
  const has = (...texts: string[]) => texts.some((t) => t.toLowerCase().includes(q));

  const moveHits = show("Moves") ? moves.filter((m) => !q || has(m.name, ...m.otherNames, m.description)) : [];
  const conceptHits = q && show("Concepts") ? articles.filter((a) => a.type === "Concept" && has(a.title, a.dek)) : [];
  const historyHits = q && show("History") ? articles.filter((a) => a.type === "History" && has(a.title, a.dek)) : [];
  const noteHits = q && show("My notes") ? notes.filter((n) => has(n.body)) : [];
  const remember = () => q.length > 1 && recentSearches.add(query.trim());

  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); remember(); }} role="search">
        <label className="flex h-12 items-center gap-2.5 rounded-xl border-[1.5px] border-line bg-field px-4 focus-within:border-ink">
          <SearchIcon className="size-[18px] shrink-0" />
          <span className="sr-only">Search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search moves, concepts, history"
            className="w-full bg-transparent text-base outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
            autoFocus
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-muted"><CloseIcon className="size-[18px]" /></button>
          )}
        </label>
      </form>
      <div className="-mx-6 mt-3.5 flex gap-2 overflow-x-auto px-6" role="group" aria-label="Filter results">
        {FILTERS.map((f) => <Chip key={f} tone={filter === f ? "on" : "default"} onClick={() => setFilter(f)}>{f}</Chip>)}
      </div>

      <div className="mt-6 flex flex-col gap-6" aria-live="polite" onClick={(e) => (e.target as HTMLElement).closest("a") && remember()}>
        {!q && recent.length > 0 && (
          <section>
            <ListLabel>Recent</ListLabel>
            <ul className="mt-2 flex flex-col gap-2.5">
              {recent.map((r) => (
                <li key={r}>
                  <button type="button" onClick={() => setQuery(r)} className="flex items-center gap-2.5 text-[15px]">
                    <ClockIcon className="size-[18px] text-muted" /> {r}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {moveHits.length > 0 && (
          <section>
            <ListLabel>{q ? "Moves" : "All moves"}</ListLabel>
            {moveHits.map((m) => <MoveRow key={m.slug} move={m} meta={`${m.family} · ${levelName(m.difficulty)}`} />)}
          </section>
        )}
        {[["Concepts", conceptHits], ["History", historyHits]].map(([label, hits]) =>
          (hits as ArticleSummary[]).length > 0 ? (
            <section key={label as string}>
              <ListLabel>{label as string}</ListLabel>
              {(hits as ArticleSummary[]).map((a) => (
                <Link key={a.slug} href={articlePath(a)} className="block border-b border-line py-3">
                  <span className="block text-base font-bold">{a.title}</span>
                  <span className="mt-[3px] block text-[13px] text-muted">{a.dek}</span>
                </Link>
              ))}
            </section>
          ) : null,
        )}
        {noteHits.length > 0 && (
          <section>
            <ListLabel>In your notes</ListLabel>
            <div className="mt-2 flex flex-col gap-3">
              {noteHits.map((n) => (
                <Link key={n.id} href="/notebook" className="flex flex-col gap-1.5 rounded-[14px] border border-line p-4">
                  <span className="text-xs font-semibold text-muted">{n.source ? `From “${n.source}”` : "Note"} · {noteDate(n.createdAt)}</span>
                  <NoteBody body={n.body} moves={moves} clamp />
                </Link>
              ))}
            </div>
          </section>
        )}
        {q && !moveHits.length && !conceptHits.length && !historyHits.length && !noteHits.length && (
          <p className="text-muted">Nothing matches “{query.trim()}”.</p>
        )}
      </div>
    </>
  );
}
