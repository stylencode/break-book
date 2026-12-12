"use client";
import { useState, useSyncExternalStore } from "react";
import { noteTags, notesStore, type Note } from "@/lib/saved";
import type { MoveSummary } from "@/lib/types";
import { Chip } from "./Chip";
import { SearchIcon } from "./icons";
import { NoteBody, noteDate } from "./NoteBody";

const EMPTY: Note[] = [];

export function NotebookView({ moves }: { moves: MoveSummary[] }) {
  const notes = useSyncExternalStore(notesStore.subscribe, notesStore.all, () => EMPTY);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const nameOf = (slug: string) => moves.find((m) => m.slug === slug)?.name ?? slug;
  const tags = [...new Set(notes.flatMap((n) => noteTags(n.body)))].filter((t) => moves.some((m) => m.slug === t));
  const q = query.trim().toLowerCase();
  const shown = notes.filter((n) => (!tag || noteTags(n.body).includes(tag)) && (!q || n.body.toLowerCase().includes(q)));

  return (
    <>
      <label className="flex h-[46px] items-center gap-2.5 rounded-xl border border-line bg-field px-4">
        <SearchIcon className="size-[18px] text-muted" />
        <span className="sr-only">Search your notes</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your notes" className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted" />
      </label>
      {tags.length > 0 && (
        <div className="-mx-6 mt-3 flex gap-2 overflow-x-auto px-6" role="group" aria-label="Filter by move">
          <Chip tone={tag === null ? "on" : "default"} onClick={() => setTag(null)}>All notes</Chip>
          {tags.map((t) => <Chip key={t} tone={tag === t ? "on" : "default"} onClick={() => setTag(t)}>@{nameOf(t)}</Chip>)}
        </div>
      )}
      {notes.length === 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-line p-6 text-center">
          <p className="font-semibold">Your notebook is empty</p>
          <p className="mt-1 text-sm text-muted">Write practice logs and ideas. Type @ to tag a move, and the note shows up on that move’s page.</p>
        </div>
      )}
      <ul className="mt-5 flex flex-col gap-3">
        {shown.map((n) => (
          <li key={n.id} className="flex flex-col gap-2 rounded-[14px] border border-line bg-surface p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-muted">
              <span>{n.source ? `From “${n.source}”` : "Note"} · {noteDate(n.createdAt)}</span>
              <button type="button" onClick={() => notesStore.remove(n.id)} className="hover:text-ink">Delete</button>
            </div>
            <NoteBody body={n.body} moves={moves} />
            {noteTags(n.body).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {[...new Set(noteTags(n.body))].filter((t) => moves.some((m) => m.slug === t)).map((t) => <Chip key={t} small href={`/moves/${t}`}>{nameOf(t)}</Chip>)}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
