"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { noteTags, notesStore, type Note } from "@/lib/saved";
import { EditIcon } from "./icons";
import { NoteBody, noteDate } from "./NoteBody";

const EMPTY: Note[] = [];

/** "Your notes" on a move page: notes that tag this move, and a button to add one. */
export function MoveNotes({ slug, name }: { slug: string; name: string }) {
  const notes = useSyncExternalStore(notesStore.subscribe, notesStore.all, () => EMPTY).filter((n) => noteTags(n.body).includes(slug));
  return (
    <>
      {notes.map((n) => (
        <div key={n.id} className="flex flex-col gap-2 rounded-[14px] border border-line bg-surface p-4">
          <p className="text-xs font-semibold text-muted">{noteDate(n.createdAt)} · from Notebook</p>
          <NoteBody body={n.body} moves={[{ slug, name }]} />
        </div>
      ))}
      <Link href={`/notebook/new?tag=${slug}`} className="flex items-center justify-center gap-2 rounded-[14px] border border-dashed border-line py-3.5 text-[15px] font-semibold">
        <EditIcon className="size-[18px]" /> Add a note
      </Link>
    </>
  );
}
