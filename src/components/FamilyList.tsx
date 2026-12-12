"use client";
import { useState } from "react";
import type { MoveSummary } from "@/lib/types";
import { Chip } from "./Chip";
import { LEVELS, levelName } from "./Difficulty";
import { MoveRow } from "./MoveRow";

/** A family's moves with the All / Beginner / Intermediate / Advanced filter from Figma. */
export function FamilyList({ moves }: { moves: MoveSummary[] }) {
  const [level, setLevel] = useState<string | null>(null);
  const shown = moves.filter((m) => !level || levelName(m.difficulty) === level);
  return (
    <>
      <div className="-mx-6 mb-6 flex gap-2 overflow-x-auto px-6" role="group" aria-label="Filter by level">
        <Chip tone={level === null ? "on" : "default"} onClick={() => setLevel(null)}>All</Chip>
        {LEVELS.map((l) => <Chip key={l} tone={level === l ? "on" : "default"} onClick={() => setLevel(l)}>{l}</Chip>)}
      </div>
      <div>
        {shown.map((m) => (
          <MoveRow key={m.slug} move={m} meta={`${levelName(m.difficulty)}${m.description ? ` · ${m.description}` : ""}`} />
        ))}
        {shown.length === 0 && <p className="py-6 text-muted">No {level?.toLowerCase()} moves here yet.</p>}
      </div>
    </>
  );
}
