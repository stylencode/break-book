"use client";
import Link from "next/link";
import { useState } from "react";
import { listMoves, setStatus as saveStatus } from "@/lib/admin-db";
import { STATUSES } from "@/lib/move-fields";
import { FAMILIES } from "@/lib/types";
import { levelName, LEVELS } from "@/components/Difficulty";
import { NoVideoIcon, PlusIcon, UploadIcon, VideoIcon } from "@/components/icons";
import { useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import {
  AdminHeader,
  BulkBar,
  checkboxClass,
  edited,
  errorText,
  ErrorNote,
  filterClass,
  PrimaryButton,
  RowMenu,
  SearchBox,
  SecondaryButton,
  StatusPill,
  tableWrap,
  tdClass,
  thClass,
  Thumb,
} from "./ui";

const GAPS = {
  "": "Missing: Any",
  media: "Missing media",
  description: "Missing description",
  howto: "Missing how-to steps",
} as const;

export function MovesTable() {
  const { user } = useAdmin();
  const { data: moves = [], error, loading, reload } = useLoad(listMoves);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [family, setFamily] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [gap, setGap] = useState<keyof typeof GAPS>("");

  const needle = q.trim().toLowerCase();
  const shown = moves.filter(
    (m) =>
      (!needle || m.name.toLowerCase().includes(needle) || m.otherNames.some((o) => o.toLowerCase().includes(needle))) &&
      (!family || m.family === family) &&
      (!level || levelName(m.difficulty) === level) &&
      (!status || m.status === status) &&
      (gap !== "media" || !m.clip) &&
      (gap !== "description" || !m.description) &&
      (gap !== "howto" || m.howTo.length === 0),
  );

  const allShown = shown.length > 0 && shown.every((m) => selected.has(m.slug));
  const toggle = (slug: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  async function bulkSet(next: (typeof STATUSES)[number], slugs = selected) {
    setBusy(true);
    setSaveError(null);
    try {
      await saveStatus("moves", moves.filter((m) => slugs.has(m.slug)), next, user);
      setSelected(new Set());
      reload();
    } catch (e) {
      setSaveError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminHeader
        crumbs={["Content", "Moves"]}
        title="Moves"
        subtitle="Everything people can look up in the Browse tab. Drafts stay hidden until published."
        actions={
          <>
            <SecondaryButton href="/admin/import"><UploadIcon className="size-4" /> Import CSV</SecondaryButton>
            <PrimaryButton href="/admin/moves/edit"><PlusIcon className="size-4" /> New move</PrimaryButton>
          </>
        }
      />
      {error && <ErrorNote error={error} />}
      {saveError && <ErrorNote error={saveError} />}
      <div className="mb-6 flex flex-wrap gap-2.5">
        <SearchBox value={q} onChange={setQ} placeholder="Search moves or aliases" />
        <select value={family} onChange={(e) => setFamily(e.target.value)} aria-label="Family" className={filterClass}>
          <option value="">Family: All</option>
          {FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Difficulty" className={filterClass}>
          <option value="">Difficulty: All</option>
          {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={filterClass}>
          <option value="">Status: All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={gap} onChange={(e) => setGap(e.target.value as keyof typeof GAPS)} aria-label="Missing content" className={filterClass}>
          {Object.entries(GAPS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <BulkBar count={selected.size} busy={busy} onSet={(s) => bulkSet(s)} onClear={() => setSelected(new Set())} />
      {!loading && moves.length === 0 && !error && (
        <p className="rounded-[14px] border border-line bg-surface p-5 text-muted">
          No moves in the database yet. <Link href="/admin/import" className="font-semibold text-ink underline decoration-accent decoration-2">Import the starter content</Link> to begin.
        </p>
      )}
      {loading && <p className="text-muted">Loading…</p>}
      {shown.length > 0 && (
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-field">
              <tr>
                <th className="w-10 py-3.5 pl-5">
                  <input type="checkbox" aria-label="Select all shown" checked={allShown} onChange={() => setSelected(allShown ? new Set() : new Set(shown.map((m) => m.slug)))} className={checkboxClass} />
                </th>
                <th className={thClass}>Move</th>
                <th className={thClass}>Family</th>
                <th className={thClass}>Difficulty</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Media</th>
                <th className={thClass}>Last edited</th>
                <th className="w-12"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((m) => (
                <tr key={m.slug} className={selected.has(m.slug) ? "bg-chip" : "hover:bg-field"}>
                  <td className="py-3 pl-5">
                    <input type="checkbox" aria-label={`Select ${m.name}`} checked={selected.has(m.slug)} onChange={() => toggle(m.slug)} className={checkboxClass} />
                  </td>
                  <td className={tdClass}>
                    <Link href={`/admin/moves/edit?slug=${m.slug}`} className="flex items-center gap-3">
                      <Thumb src={m.thumbnail} />
                      <span>
                        <span className="block font-bold hover:underline">{m.name}</span>
                        {m.otherNames.length > 0 && <span className="block max-w-56 truncate text-xs text-muted">Also: {m.otherNames.join(", ")}</span>}
                      </span>
                    </Link>
                  </td>
                  <td className={tdClass}>{m.family}</td>
                  <td className={tdClass}>{levelName(m.difficulty)}</td>
                  <td className={tdClass}><StatusPill status={m.status} /></td>
                  <td className={tdClass}>
                    {m.clip ? (
                      <span className="inline-flex items-center gap-1.5"><VideoIcon className="size-4" /> Clip</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-muted"><NoVideoIcon className="size-4" /> Missing</span>
                    )}
                  </td>
                  <td className={`${tdClass} text-muted`}>{edited(m.updatedAt, m.updatedBy, user.email)}</td>
                  <td className="pr-3 text-right">
                    <RowMenu
                      label={m.name}
                      items={[
                        { label: "Edit", href: `/admin/moves/edit?slug=${m.slug}` },
                        ...(m.status === "Published"
                          ? [{ label: "View in app", href: `/moves/${m.slug}`, target: "_blank" }, { label: "Unpublish", onClick: () => bulkSet("Draft", new Set([m.slug])) }]
                          : [{ label: "Publish", onClick: () => bulkSet("Published", new Set([m.slug])) }]),
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && moves.length > 0 && (
        <div className="mt-5 flex flex-wrap justify-between gap-2 text-[13px] text-muted">
          <span>Showing {shown.length} of {moves.length} moves</span>
          <span>Select rows to publish or unpublish in bulk</span>
        </div>
      )}
    </>
  );
}
