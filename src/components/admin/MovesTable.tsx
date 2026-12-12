"use client";
import Link from "next/link";
import { useState } from "react";
import { listMoves, setStatus as saveStatus } from "@/lib/admin-db";
import { STATUSES } from "@/lib/move-fields";
import { FAMILIES } from "@/lib/types";
import { Difficulty } from "@/components/Difficulty";
import { AdminTitle, useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { BulkBar, checkboxClass, ErrorNote, StatusPill } from "./ui";

const filterClass = "rounded-xl border border-line bg-field px-3 py-2 outline-none focus:ring-2 focus:ring-accent";

export function MovesTable() {
  const { user } = useAdmin();
  const { data: moves = [], error, loading, reload } = useLoad(listMoves);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [family, setFamily] = useState("");
  const [status, setStatus] = useState("");
  const [gaps, setGaps] = useState(false);

  const needle = q.trim().toLowerCase();
  const shown = moves.filter(
    (m) =>
      (!needle || m.name.toLowerCase().includes(needle) || m.otherNames.some((o) => o.toLowerCase().includes(needle))) &&
      (!family || m.family === family) &&
      (!status || m.status === status) &&
      (!gaps || !m.description || m.howTo.length === 0),
  );

  const allShown = shown.length > 0 && shown.every((m) => selected.has(m.slug));
  const toggle = (slug: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  async function bulkSet(status: (typeof STATUSES)[number]) {
    setBusy(true);
    setSaveError(null);
    try {
      await saveStatus("moves", moves.filter((m) => selected.has(m.slug)), status, user);
      setSelected(new Set());
      reload();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminTitle action={<Link href="/admin/moves/edit" className="rounded-full bg-accent px-4 py-2 font-semibold text-on-accent">New move</Link>}>
        Moves
      </AdminTitle>
      {error && <ErrorNote error={error} />}
      {saveError && <ErrorNote error={saveError} />}
      <div className="mb-4 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search moves" aria-label="Search moves" className={`${filterClass} w-full sm:w-64`} />
        <select value={family} onChange={(e) => setFamily(e.target.value)} aria-label="Family" className={filterClass}>
          <option value="">All families</option>
          {FAMILIES.map((f) => <option key={f}>{f}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={filterClass}>
          <option value="">Any status</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <label className="flex items-center gap-2 px-2 text-sm font-semibold">
          <input type="checkbox" checked={gaps} onChange={(e) => setGaps(e.target.checked)} className="size-4 accent-[var(--accent)]" />
          Missing content
        </label>
      </div>
      <BulkBar count={selected.size} busy={busy} onSet={bulkSet} onClear={() => setSelected(new Set())} />
      <p className="mb-2 text-sm text-muted">{loading ? "Loading…" : `${shown.length} of ${moves.length} moves`}</p>
      {!loading && moves.length === 0 && !error && (
        <p className="rounded-2xl border border-line p-5 text-muted">
          No moves in the database yet. <Link href="/admin/import" className="font-semibold text-ink underline decoration-accent decoration-2">Import the starter content</Link> to begin.
        </p>
      )}
      {shown.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-chip text-xs tracking-wider text-muted uppercase">
              <tr>
                <th className="w-10 py-2.5 pl-4">
                  <input
                    type="checkbox"
                    aria-label="Select all shown"
                    checked={allShown}
                    onChange={() => setSelected(allShown ? new Set() : new Set(shown.map((m) => m.slug)))}
                    className={checkboxClass}
                  />
                </th>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Family</th>
                <th className="px-4 py-2.5">Difficulty</th>
                <th className="px-4 py-2.5">Content</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((m) => (
                <tr key={m.slug} className={selected.has(m.slug) ? "bg-chip" : "hover:bg-chip"}>
                  <td className="py-2.5 pl-4">
                    <input type="checkbox" aria-label={`Select ${m.name}`} checked={selected.has(m.slug)} onChange={() => toggle(m.slug)} className={checkboxClass} />
                  </td>
                  <td className="px-4 py-2.5">
                    <Link href={`/admin/moves/edit?slug=${m.slug}`} className="font-semibold hover:underline">{m.name}</Link>
                    {m.otherNames.length > 0 && <span className="block text-xs text-muted">{m.otherNames.join(", ")}</span>}
                  </td>
                  <td className="px-4 py-2.5">{m.family}</td>
                  <td className="px-4 py-2.5"><Difficulty level={m.difficulty} /></td>
                  <td className="px-4 py-2.5 text-xs text-muted">{completeness(m)}</td>
                  <td className="px-4 py-2.5"><StatusPill status={m.status} /></td>
                  <td className="px-4 py-2.5 text-muted">{m.updatedAt?.toLocaleDateString() ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function completeness(m: { description: string; howTo: string[]; cues: string[]; drills: string[] }) {
  const missing = [!m.description && "description", m.howTo.length === 0 && "how-to", m.cues.length === 0 && "cues", m.drills.length === 0 && "drills"].filter(Boolean);
  return missing.length === 0 ? "Complete" : `Missing ${missing.join(", ")}`;
}
