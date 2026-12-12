"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { savedStore } from "@/lib/saved";
import type { MoveSummary } from "@/lib/types";
import { MoveRow } from "./MoveRow";

const EMPTY: string[] = [];

export function SavedView({ moves }: { moves: MoveSummary[] }) {
  const slugs = useSyncExternalStore(savedStore.subscribe, savedStore.all, () => EMPTY);
  const saved = slugs.map((s) => moves.find((m) => m.slug === s)).filter((m): m is MoveSummary => !!m);
  if (!saved.length)
    return (
      <div className="rounded-2xl border border-dashed border-line p-6 text-center">
        <p className="font-semibold">Nothing saved yet</p>
        <p className="mt-1 text-sm text-muted">Tap “Save for review” on any move to keep it here.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-accent px-4 py-2 text-sm font-semibold text-on-accent">Browse moves</Link>
      </div>
    );
  return (
    <>
      <p className="mb-2 text-sm text-muted">{saved.length} moves to review</p>
      <ul className="grid gap-2">{saved.map((m) => <li key={m.slug}><MoveRow move={m} /></li>)}</ul>
    </>
  );
}
