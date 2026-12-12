"use client";
import Link from "next/link";
import { listArticles, listMoves } from "@/lib/admin-db";
import { STATUSES } from "@/lib/move-fields";
import { AdminTitle, useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { ErrorNote, StatusPill } from "./ui";

const load = () => Promise.all([listMoves(), listArticles()]);

export function Overview() {
  const { user, role } = useAdmin();
  const { data, error, loading } = useLoad(load);
  const [moves, articles] = data ?? [[], []];
  const recent = [...moves.map((m) => ({ ...m, kind: "moves" as const, label: m.name })), ...articles.map((a) => ({ ...a, kind: "articles" as const, label: a.title }))]
    .filter((x) => x.updatedAt)
    .sort((a, b) => +b.updatedAt! - +a.updatedAt!)
    .slice(0, 8);

  return (
    <>
      <AdminTitle>Overview</AdminTitle>
      <p className="-mt-3 mb-6 text-sm text-muted">Signed in as {user.email} ({role}).</p>
      {error && <ErrorNote error={error} />}
      {!loading && !error && moves.length === 0 && (
        <div className="mb-6 rounded-2xl border-2 border-accent p-5">
          <h2 className="font-display text-2xl uppercase">Start here</h2>
          <p className="mt-1 text-muted">
            The database is empty, so the site is showing the starter content from the repo. Import it once to start editing here.
          </p>
          <Link href="/admin/import" className="mt-4 inline-block rounded-full bg-accent px-4 py-2 font-semibold text-on-accent">Import starter content</Link>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Stat title="Moves" href="/admin/moves" total={moves.length} counts={STATUSES.map((s) => [s, moves.filter((m) => m.status === s).length])} loading={loading} />
        <Stat title="Articles" href="/admin/articles" total={articles.length} counts={STATUSES.map((s) => [s, articles.filter((a) => a.status === s).length])} loading={loading} />
      </div>
      <h2 className="mt-8 mb-2 text-sm font-bold tracking-wider text-muted uppercase">Recently edited</h2>
      {recent.length === 0 ? (
        <p className="text-muted">{loading ? "Loading…" : "Nothing edited yet."}</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {recent.map((r) => (
            <li key={r.kind + r.slug}>
              <Link href={`/admin/${r.kind}/edit?slug=${r.slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-chip">
                <span className="flex-1 font-semibold">{r.label}</span>
                <span className="hidden text-sm text-muted sm:inline">{r.updatedBy}</span>
                <span className="text-sm text-muted">{r.updatedAt!.toLocaleDateString()}</span>
                <StatusPill status={r.status ?? "Draft"} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Stat({ title, href, total, counts, loading }: { title: string; href: string; total: number; counts: [string, number][]; loading: boolean }) {
  return (
    <Link href={href} className="rounded-2xl border border-line p-5 hover:bg-chip">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-2xl uppercase">{title}</h2>
        <span className="font-display text-4xl">{loading ? "–" : total}</span>
      </div>
      <dl className="mt-3 flex gap-4 text-sm">
        {counts.map(([label, n]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="font-semibold">{loading ? "–" : n}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
