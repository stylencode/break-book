import Link from "next/link";
import type { MoveSummary } from "@/lib/types";
import { Difficulty } from "./Difficulty";
import { ChevronIcon } from "./icons";

export function MoveRow({ move }: { move: MoveSummary }) {
  return (
    <Link href={`/moves/${move.slug}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 hover:bg-chip">
      <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-lg bg-chip font-display text-xl text-muted uppercase">
        {move.name.slice(0, 2)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{move.name}</span>
        <span className="mt-0.5 flex items-center gap-2 text-xs text-muted">
          {move.family}
          <Difficulty level={move.difficulty} />
        </span>
        {move.description && <span className="mt-1 line-clamp-2 block text-sm text-muted">{move.description}</span>}
      </span>
      <ChevronIcon className="size-4 shrink-0 text-muted" />
    </Link>
  );
}
