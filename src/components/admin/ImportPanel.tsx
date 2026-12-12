"use client";
import { useState, type ReactNode } from "react";
import { listArticles, listMoves, saveDocs } from "@/lib/admin-db";
import type { Article } from "@/lib/article-fields";
import { parseCsv } from "@/lib/csv";
import { csvRowToMove, movesToCsv } from "@/lib/move-fields";
import type { Move } from "@/lib/types";
import { AdminTitle, useAdmin } from "./AdminShell";

type Result = { kind: "ok" | "error"; text: string } | null;

export function ImportPanel({ starterMoves, starterArticles }: { starterMoves: Move[]; starterArticles: Article[] }) {
  const { user } = useAdmin();
  const [overwrite, setOverwrite] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [upload, setUpload] = useState<{ file: string; moves: Move[]; skipped: number } | null>(null);

  async function importItems(label: string, moves: Move[], articles: Article[]) {
    setBusy(label);
    setResult(null);
    try {
      const [haveMoves, haveArticles] = await Promise.all([listMoves(), listArticles()]);
      const movesSlugs = new Set(haveMoves.map((m) => m.slug));
      const articleSlugs = new Set(haveArticles.map((a) => a.slug));
      const newMoves = overwrite ? moves : moves.filter((m) => !movesSlugs.has(m.slug));
      const newArticles = overwrite ? articles : articles.filter((a) => !articleSlugs.has(a.slug));
      if (newMoves.length) await saveDocs("moves", newMoves, user, `Imported (${label})`);
      if (newArticles.length) await saveDocs("articles", newArticles, user, `Imported (${label})`);
      const skipped = moves.length - newMoves.length + articles.length - newArticles.length;
      setResult({
        kind: "ok",
        text: `Imported ${newMoves.length} moves and ${newArticles.length} articles.${skipped ? ` Skipped ${skipped} that were already in the database.` : ""} The site switches to the database within a few minutes.`,
      });
    } catch (e) {
      setResult({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(null);
    }
  }

  async function readFile(file: File) {
    const rows = parseCsv(await file.text());
    const moves = rows.filter((r) => r.name).map(csvRowToMove);
    setUpload({ file: file.name, moves, skipped: rows.length - moves.length });
    setResult(null);
  }

  async function exportCsv() {
    setBusy("export");
    try {
      const moves = await listMoves();
      const url = URL.createObjectURL(new Blob([movesToCsv(moves)], { type: "text/csv" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: `breakbook-moves-${new Date().toISOString().slice(0, 10)}.csv` });
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setResult({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <AdminTitle>Import</AdminTitle>
      <label className="mb-5 flex items-start gap-3 rounded-2xl bg-chip p-4 text-sm">
        <input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} className="mt-0.5 size-4 accent-[var(--accent)]" />
        <span>
          <span className="font-semibold">Replace entries that already exist</span>
          <span className="block text-muted">Off: only new moves and articles are added, so edits made here are kept. On: matching entries are overwritten. Every change is saved in the revision history either way.</span>
        </span>
      </label>
      {result && (
        <p role="status" className={`mb-5 rounded-2xl p-4 text-sm font-semibold ${result.kind === "ok" ? "bg-accent text-on-accent" : "bg-red-500/10 text-red-700 dark:text-red-300"}`}>
          {result.text}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          title="Starter content"
          body={`The ${starterMoves.length} moves and ${starterArticles.length} history and concept articles that ship with the app. Import these once to start editing them here.`}
        >
          <button type="button" disabled={!!busy} onClick={() => importItems("starter content", starterMoves, starterArticles)} className="rounded-full bg-accent px-4 py-2 font-semibold text-on-accent disabled:opacity-50">
            {busy === "starter content" ? "Importing…" : "Import starter content"}
          </button>
        </Card>
        <Card title="Upload a moves CSV" body="Same columns as the move list export: slug, name, family, difficulty, description, how_to_steps and so on. Lists are separated with |.">
          <input type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && readFile(e.target.files[0])} className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-chip file:px-4 file:py-2 file:font-semibold" />
          {upload && (
            <div className="mt-3 text-sm">
              <p>
                {upload.file}: <strong>{upload.moves.length} moves</strong>
                {upload.skipped > 0 && <span className="text-muted"> ({upload.skipped} rows without a name skipped)</span>}
              </p>
              <p className="mt-1 text-muted line-clamp-2">{upload.moves.slice(0, 12).map((m) => m.name).join(", ")}{upload.moves.length > 12 ? "…" : ""}</p>
              <button type="button" disabled={!!busy || upload.moves.length === 0} onClick={() => importItems(upload.file, upload.moves, [])} className="mt-3 rounded-full bg-accent px-4 py-2 font-semibold text-on-accent disabled:opacity-50">
                {busy === upload.file ? "Importing…" : `Import ${upload.moves.length} moves`}
              </button>
            </div>
          )}
        </Card>
        <Card title="Export moves" body="Download every move in the database as a CSV, in the same format the import takes. Handy as a backup or for bulk edits in a spreadsheet.">
          <button type="button" disabled={!!busy} onClick={exportCsv} className="rounded-full border border-line px-4 py-2 font-semibold disabled:opacity-50">
            {busy === "export" ? "Preparing…" : "Download CSV"}
          </button>
        </Card>
      </div>
    </>
  );
}

function Card({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-5">
      <h2 className="font-display text-2xl uppercase">{title}</h2>
      <p className="mt-1 mb-4 text-sm text-muted">{body}</p>
      {children}
    </section>
  );
}
