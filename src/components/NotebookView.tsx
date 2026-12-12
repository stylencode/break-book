"use client";
import Link from "next/link";
import { Fragment, useState, useSyncExternalStore } from "react";
import { notesStore, type Note } from "@/lib/saved";
import type { MoveSummary } from "@/lib/types";

const EMPTY: Note[] = [];
const TAG = /@([A-Za-z0-9-]+)/g;

/** Renders a note, turning @move-slug tags into links to that move. */
function NoteBody({ body, moves }: { body: string; moves: MoveSummary[] }) {
  const parts = body.split(TAG);
  return (
    <p className="whitespace-pre-wrap">
      {parts.map((p, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        const move = moves.find((m) => m.slug === p.toLowerCase());
        return move ? (
          <Link key={i} href={`/moves/${move.slug}`} className="rounded bg-accent px-1 font-semibold text-on-accent">@{move.name}</Link>
        ) : (
          <Fragment key={i}>@{p}</Fragment>
        );
      })}
    </p>
  );
}

export function NotebookView({ moves }: { moves: MoveSummary[] }) {
  const notes = useSyncExternalStore(notesStore.subscribe, notesStore.all, () => EMPTY);
  const [draft, setDraft] = useState("");
  const mention = draft.match(/@([A-Za-z0-9-]*)$/)?.[1]?.toLowerCase();
  const suggestions = mention !== undefined ? moves.filter((m) => m.slug.includes(mention) || m.name.toLowerCase().includes(mention)).slice(0, 5) : [];

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) notesStore.add(draft.trim());
          setDraft("");
        }}
        className="rounded-2xl border border-line bg-surface p-3"
      >
        <label htmlFor="note" className="sr-only">New note</label>
        <textarea
          id="note"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          placeholder="Write a note. Type @ to tag a move."
          className="w-full resize-none bg-transparent outline-none placeholder:text-muted"
        />
        {suggestions.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-2" aria-label="Tag a move">
            {suggestions.map((m) => (
              <li key={m.slug}>
                <button type="button" onClick={() => setDraft(draft.replace(/@[A-Za-z0-9-]*$/, `@${m.slug} `))} className="rounded-full bg-chip px-3 py-1 text-sm">
                  {m.name}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex justify-end">
          <button type="submit" disabled={!draft.trim()} className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-on-accent disabled:opacity-40">Save note</button>
        </div>
      </form>

      <ul className="mt-4 grid gap-3">
        {notes.map((n) => (
          <li key={n.id} className="rounded-2xl border border-line bg-surface p-4">
            <NoteBody body={n.body} moves={moves} />
            <div className="mt-3 flex items-center justify-between text-xs text-muted">
              <time dateTime={new Date(n.createdAt).toISOString()}>{new Date(n.createdAt).toLocaleDateString()}</time>
              <button type="button" onClick={() => notesStore.remove(n.id)} className="hover:text-ink">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
