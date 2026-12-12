"use client";
import Link from "next/link";
import { useState } from "react";
import { listArticles, setStatus } from "@/lib/admin-db";
import type { Move } from "@/lib/types";
import { AdminTitle, useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { BulkBar, checkboxClass, ErrorNote, StatusPill } from "./ui";

export function ArticlesTable() {
  const { user } = useAdmin();
  const { data: articles = [], error, loading, reload } = useLoad(listArticles);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const toggle = (slug: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });

  async function bulkSet(status: Move["status"]) {
    setBusy(true);
    setSaveError(null);
    try {
      await setStatus("articles", articles.filter((a) => selected.has(a.slug)), status, user);
      setSelected(new Set());
      reload();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }

  const allSelected = articles.length > 0 && articles.every((a) => selected.has(a.slug));
  return (
    <>
      <AdminTitle action={<Link href="/admin/articles/edit" className="rounded-full bg-accent px-4 py-2 font-semibold text-on-accent">New article</Link>}>
        Articles
      </AdminTitle>
      {error && <ErrorNote error={error} />}
      {saveError && <ErrorNote error={saveError} />}
      {articles.length > 0 && (
        <label className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(articles.map((a) => a.slug)))} className={checkboxClass} />
          Select all
        </label>
      )}
      <BulkBar count={selected.size} busy={busy} onSet={bulkSet} onClear={() => setSelected(new Set())} />
      {loading && <p className="text-muted">Loading…</p>}
      {!loading && articles.length === 0 && !error && (
        <p className="rounded-2xl border border-line p-5 text-muted">
          No articles in the database yet. <Link href="/admin/import" className="font-semibold text-ink underline decoration-accent decoration-2">Import the starter content</Link> to begin.
        </p>
      )}
      {(["History", "Concept"] as const).map((type) => {
        const rows = articles.filter((a) => a.type === type);
        if (rows.length === 0) return null;
        return (
          <section key={type} className="mb-6">
            <h2 className="mb-2 text-sm font-bold tracking-wider text-muted uppercase">{type === "History" ? "History" : "Concepts"}</h2>
            <ul className="divide-y divide-line rounded-2xl border border-line">
              {rows.map((a) => (
                <li key={a.slug} className={`flex items-center ${selected.has(a.slug) ? "bg-chip" : ""}`}>
                  <input type="checkbox" aria-label={`Select ${a.title}`} checked={selected.has(a.slug)} onChange={() => toggle(a.slug)} className={`${checkboxClass} ml-4`} />
                  <Link href={`/admin/articles/edit?slug=${a.slug}`} className="flex flex-1 items-center gap-3 px-4 py-3 hover:bg-chip">
                    <span className="w-6 font-display text-muted">{String(a.order).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className="font-semibold">{a.title}</span>
                      <span className="block text-sm text-muted line-clamp-1">{a.dek}</span>
                    </span>
                    <span className="hidden text-sm text-muted sm:inline">{a.updatedAt?.toLocaleDateString()}</span>
                    <StatusPill status={a.status ?? "Draft"} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
