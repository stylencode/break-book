"use client";
import Link from "next/link";
import { listArticles, listMoves } from "@/lib/admin-db";
import { PlusIcon } from "@/components/icons";
import { useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { AdminHeader, edited, ErrorNote, PrimaryButton, SecondaryButton, StatusPill, tableWrap, tdClass, thClass } from "./ui";

const load = () => Promise.all([listMoves(), listArticles()]);

export function Overview() {
  const { user, role } = useAdmin();
  const { data, error, loading } = useLoad(load);
  const [moves, articles] = data ?? [[], []];
  const all = [...moves.map((m) => ({ ...m, kind: "moves" as const, label: m.name })), ...articles.map((a) => ({ ...a, kind: "articles" as const, label: a.title }))];
  const recent = all
    .filter((x) => x.updatedAt)
    .sort((a, b) => +b.updatedAt! - +a.updatedAt!)
    .slice(0, 8);
  const n = (v: number) => (loading ? "–" : v);
  const stats = [
    { label: "Moves", value: n(moves.length), note: `${n(moves.filter((m) => m.status === "Published").length)} published`, href: "/admin/moves" },
    { label: "Concepts & history", value: n(articles.length), note: `${n(articles.filter((a) => a.status === "Published").length)} published`, href: "/admin/articles" },
    { label: "In review", value: n(all.filter((x) => x.status === "In review").length), note: "Waiting for a second look", href: "/admin/moves" },
    { label: "Missing a clip", value: n(moves.filter((m) => !m.clip).length), note: "Moves without video", href: "/admin/media" },
  ];

  return (
    <>
      <AdminHeader
        crumbs={["Content", "Dashboard"]}
        title="Dashboard"
        subtitle={`Signed in as ${user.email} (${role}).`}
        actions={
          <>
            <SecondaryButton href="/admin/articles/edit"><PlusIcon className="size-4" /> New article</SecondaryButton>
            <PrimaryButton href="/admin/moves/edit"><PlusIcon className="size-4" /> New move</PrimaryButton>
          </>
        }
      />
      {error && <ErrorNote error={error} />}
      {!loading && !error && moves.length === 0 && (
        <div className="mb-6 rounded-[14px] border-2 border-accent bg-surface p-5">
          <h2 className="text-[17px] font-bold">Start here</h2>
          <p className="mt-1 text-sm text-muted">The database is empty, so the app is showing the starter content from the repo. Import it once to start editing here.</p>
          <div className="mt-4"><PrimaryButton href="/admin/import">Import starter content</PrimaryButton></div>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-[14px] border border-line bg-surface p-5 hover:border-ink">
            <p className="text-[13px] font-semibold text-muted">{s.label}</p>
            <p className="mt-2 text-[32px] leading-none font-bold">{s.value}</p>
            <p className="mt-2 text-xs text-muted">{s.note}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 mb-3 text-[17px] font-bold">Recently edited</h2>
      {recent.length === 0 ? (
        <p className="text-sm text-muted">{loading ? "Loading…" : "Nothing edited yet."}</p>
      ) : (
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-field">
              <tr>
                <th className={thClass}>Entry</th>
                <th className={thClass}>Type</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Last edited</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recent.map((r) => (
                <tr key={r.kind + r.slug} className="hover:bg-field">
                  <td className={tdClass}><Link href={`/admin/${r.kind}/edit?slug=${r.slug}`} className="font-bold hover:underline">{r.label}</Link></td>
                  <td className={`${tdClass} text-muted`}>{r.kind === "moves" ? "Move" : "Article"}</td>
                  <td className={tdClass}><StatusPill status={r.status ?? "Draft"} /></td>
                  <td className={`${tdClass} text-muted`}>{edited(r.updatedAt, r.updatedBy, user.email)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
