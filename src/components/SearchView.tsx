"use client";
import { useDeferredValue, useState } from "react";
import { FAMILIES, type MoveSummary } from "@/lib/types";
import { MoveRow } from "./MoveRow";
import { SearchIcon } from "./icons";

export function SearchView({ moves }: { moves: MoveSummary[] }) {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState<string | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());
  const results = moves.filter(
    (m) =>
      (!family || m.family === family) &&
      (!q || [m.name, ...m.otherNames, m.description].some((t) => t.toLowerCase().includes(q))),
  );
  return (
    <>
      <label className="flex items-center gap-2 rounded-xl bg-field px-3 py-3 ring-line focus-within:ring-2">
        <SearchIcon className="size-5 text-muted" />
        <span className="sr-only">Search moves</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Moves, other names, descriptions"
          className="w-full bg-transparent outline-none placeholder:text-muted"
          autoFocus
        />
      </label>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by family">
        {FAMILIES.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={family === f}
            onClick={() => setFamily(family === f ? null : f)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${family === f ? "bg-accent text-on-accent" : "bg-chip"}`}
          >
            {f}
          </button>
        ))}
      </div>
      <p className="mt-4 mb-2 text-sm text-muted" aria-live="polite">{results.length} moves</p>
      <ul className="grid gap-2">
        {results.map((m) => (
          <li key={m.slug}><MoveRow move={m} /></li>
        ))}
      </ul>
    </>
  );
}
