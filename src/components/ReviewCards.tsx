"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { noteTags, notesStore, savedStore, type Note } from "@/lib/saved";
import { levelName } from "./Difficulty";
import { NoteBody } from "./NoteBody";

type ReviewMove = { slug: string; name: string; family: string; difficulty: number; cues: string[]; howTo: string[] };
const NO_SAVED: string[] = [];
const NO_NOTES: Note[] = [];

/** One saved move at a time: its cues (or first steps) and your notes. */
export function ReviewCards({ moves }: { moves: ReviewMove[] }) {
  const keys = useSyncExternalStore(savedStore.subscribe, savedStore.all, () => NO_SAVED);
  const notes = useSyncExternalStore(notesStore.subscribe, notesStore.all, () => NO_NOTES);
  const deck = keys.flatMap((k) => moves.filter((m) => m.slug === k));
  const [i, setI] = useState(0);
  if (deck.length === 0) return <p className="mt-6 text-muted">No saved moves to review. <Link href="/browse" className="font-semibold text-ink underline">Browse moves</Link></p>;
  const card = deck[Math.min(i, deck.length - 1)];
  const points = card.cues.length ? card.cues : card.howTo.slice(0, 3);
  const mine = notes.filter((n) => noteTags(n.body).includes(card.slug));
  return (
    <div className="mt-2">
      <p className="text-xs font-bold tracking-[1.2px] text-muted uppercase">Card {Math.min(i, deck.length - 1) + 1} of {deck.length}</p>
      <div className="mt-3 rounded-[20px] border border-line bg-surface p-5 shadow-sm">
        <p className="text-[13px] text-muted">{card.family} · {levelName(card.difficulty)}</p>
        <h1 className="mt-1 font-display text-4xl tracking-[1px] uppercase">{card.name}</h1>
        <h2 className="mt-4 text-[15px] font-bold">{card.cues.length ? "Key cues" : "First steps"}</h2>
        <ul className="mt-2 flex flex-col gap-2">
          {points.map((p) => <li key={p} className="flex gap-2.5 text-[15px] leading-[22px]"><span aria-hidden className="font-bold text-muted">•</span>{p}</li>)}
        </ul>
        {mine.length > 0 && (
          <>
            <h2 className="mt-4 text-[15px] font-bold">Your notes</h2>
            <div className="mt-2 flex flex-col gap-2">{mine.map((n) => <NoteBody key={n.id} body={n.body} moves={[card]} />)}</div>
          </>
        )}
        <Link href={`/moves/${card.slug}`} className="mt-4 inline-block text-sm font-semibold underline underline-offset-2">Open the move</Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="h-12 rounded-xl border border-line font-semibold disabled:opacity-40">Previous</button>
        <button type="button" disabled={i >= deck.length - 1} onClick={() => setI(i + 1)} className="h-12 rounded-xl bg-accent font-bold text-on-accent disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}
