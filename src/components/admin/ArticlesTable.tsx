"use client";
import Link from "next/link";
import { useState } from "react";
import { listArticles, setStatus } from "@/lib/admin-db";
import { articlePath } from "@/lib/article-fields";
import { STATUSES } from "@/lib/move-fields";
import type { Move } from "@/lib/types";
import { PlusIcon } from "@/components/icons";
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
  StatusPill,
  tableWrap,
  tdClass,
  thClass,
} from "./ui";

export function ArticlesTable() {
  const { user } = useAdmin();
  const { data: articles = [], error, loading, reload } = useLoad(listArticles);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [status, setStatusFilter] = useState("");
  const toggle = (slug: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  async function bulkSet(next: Move["status"], slugs = selected) {
    setBusy(true);
    setSaveError(null);
    try {
      await setStatus("articles", articles.filter((a) => slugs.has(a.slug)), next, user);
      setSelected(new Set());
      reload();
    } catch (e) {
      setSaveError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  const needle = q.trim().toLowerCase();
  const shown = articles.filter(
    (a) => (!needle || a.title.toLowerCase().includes(needle) || a.dek.toLowerCase().includes(needle)) && (!type || a.type === type) && (!status || a.status === status),
  );
  const allShown = shown.length > 0 && shown.every((a) => selected.has(a.slug));
  return (
    <>
      <AdminHeader
        crumbs={["Content", "Concepts & history"]}
        title="Concepts & history"
        subtitle="Articles in the Learn section. Drafts stay hidden until published."
        actions={<PrimaryButton href="/admin/articles/edit"><PlusIcon className="size-4" /> New article</PrimaryButton>}
      />
      {error && <ErrorNote error={error} />}
      {saveError && <ErrorNote error={saveError} />}
      <div className="mb-6 flex flex-wrap gap-2.5">
        <SearchBox value={q} onChange={setQ} placeholder="Search articles" />
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Type" className={filterClass}>
          <option value="">Type: All</option>
          <option value="Concept">Concepts</option>
          <option value="History">History</option>
        </select>
        <select value={status} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Status" className={filterClass}>
          <option value="">Status: All</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <BulkBar count={selected.size} busy={busy} onSet={(s) => bulkSet(s)} onClear={() => setSelected(new Set())} />
      {loading && <p className="text-muted">Loading…</p>}
      {!loading && articles.length === 0 && !error && (
        <p className="rounded-[14px] border border-line bg-surface p-5 text-muted">
          No articles in the database yet. <Link href="/admin/import" className="font-semibold text-ink underline decoration-accent decoration-2">Import the starter content</Link> to begin.
        </p>
      )}
      {shown.length > 0 && (
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-field">
              <tr>
                <th className="w-10 py-3.5 pl-5">
                  <input type="checkbox" aria-label="Select all shown" checked={allShown} onChange={() => setSelected(allShown ? new Set() : new Set(shown.map((a) => a.slug)))} className={checkboxClass} />
                </th>
                <th className={thClass}>Article</th>
                <th className={thClass}>Type</th>
                <th className={thClass}>Order</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Linked moves</th>
                <th className={thClass}>Last edited</th>
                <th className="w-12"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((a) => (
                <tr key={a.slug} className={selected.has(a.slug) ? "bg-chip" : "hover:bg-field"}>
                  <td className="py-3 pl-5">
                    <input type="checkbox" aria-label={`Select ${a.title}`} checked={selected.has(a.slug)} onChange={() => toggle(a.slug)} className={checkboxClass} />
                  </td>
                  <td className="px-5 py-3">
                    <Link href={`/admin/articles/edit?slug=${a.slug}`} className="block font-bold hover:underline">{a.title}</Link>
                    <span className="line-clamp-1 max-w-md text-xs text-muted">{a.dek}</span>
                  </td>
                  <td className={tdClass}>{a.type}</td>
                  <td className={tdClass}>{a.order}</td>
                  <td className={tdClass}><StatusPill status={a.status ?? "Draft"} /></td>
                  <td className={`${tdClass} text-muted`}>{a.moves.length || "–"}</td>
                  <td className={`${tdClass} text-muted`}>{edited(a.updatedAt, a.updatedBy, user.email)}</td>
                  <td className="pr-3 text-right">
                    <RowMenu
                      label={a.title}
                      items={[
                        { label: "Edit", href: `/admin/articles/edit?slug=${a.slug}` },
                        ...(a.status === "Published"
                          ? [{ label: "View in app", href: articlePath(a), target: "_blank" }, { label: "Unpublish", onClick: () => bulkSet("Draft", new Set([a.slug])) }]
                          : [{ label: "Publish", onClick: () => bulkSet("Published", new Set([a.slug])) }]),
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && articles.length > 0 && (
        <div className="mt-5 flex flex-wrap justify-between gap-2 text-[13px] text-muted">
          <span>Showing {shown.length} of {articles.length} articles</span>
          <span>Select rows to publish or unpublish in bulk</span>
        </div>
      )}
    </>
  );
}
