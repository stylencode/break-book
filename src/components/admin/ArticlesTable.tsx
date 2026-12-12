"use client";
import Link from "next/link";
import { listArticles } from "@/lib/admin-db";
import { AdminTitle } from "./AdminShell";
import { useLoad } from "./useLoad";
import { ErrorNote, StatusPill } from "./ui";

export function ArticlesTable() {
  const { data: articles = [], error, loading } = useLoad(listArticles);
  return (
    <>
      <AdminTitle action={<Link href="/admin/articles/edit" className="rounded-full bg-accent px-4 py-2 font-semibold text-on-accent">New article</Link>}>
        Articles
      </AdminTitle>
      {error && <ErrorNote error={error} />}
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
                <li key={a.slug}>
                  <Link href={`/admin/articles/edit?slug=${a.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-chip">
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
