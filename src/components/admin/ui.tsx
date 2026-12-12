import type { ReactNode } from "react";

const PILL: Record<string, string> = {
  Draft: "border border-line text-muted",
  "In review": "bg-ink text-bg",
  Published: "bg-accent text-on-accent",
};

export function StatusPill({ status }: { status: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap ${PILL[status] ?? PILL.Draft}`}>{status}</span>;
}

export function ErrorNote({ error }: { error: string }) {
  const setup = /permission|not exist|NOT_FOUND|offline|unavailable/i.test(error);
  return (
    <div role="alert" className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm">
      <p className="font-semibold">Couldn&apos;t reach the database.</p>
      <p className="mt-1 text-muted">{error}</p>
      {setup && (
        <p className="mt-2">
          Check that Firestore is created in the Firebase console and that the rules from <code>firestore.rules</code> are published.
        </p>
      )}
    </div>
  );
}

export const inputClass = "w-full rounded-xl border border-line bg-field px-3 py-2 outline-none focus:ring-2 focus:ring-accent";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1">
      <span className="text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line p-5">
      <h2 className="mb-4 text-sm font-bold tracking-wider text-muted uppercase">{title}</h2>
      <div className="grid gap-4">{children}</div>
    </section>
  );
}

const STATUS_OPTIONS = ["Published", "In review", "Draft"] as const;

/** Appears when entries are selected: sets their status in one step. */
export function BulkBar({ count, busy, onSet, onClear }: { count: number; busy: boolean; onSet: (status: (typeof STATUS_OPTIONS)[number]) => void; onClear: () => void }) {
  if (count === 0) return null;
  return (
    <div className="sticky top-16 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-ink px-4 py-2.5 text-sm text-bg">
      <span className="mr-auto font-semibold">{count} selected</span>
      {STATUS_OPTIONS.map((s) => (
        <button key={s} type="button" disabled={busy} onClick={() => onSet(s)} className={`rounded-full px-3 py-1.5 font-semibold disabled:opacity-50 ${s === "Published" ? "bg-accent text-on-accent" : "bg-bg/15"}`}>
          {busy ? "Saving…" : s === "Published" ? "Publish" : `Set to ${s}`}
        </button>
      ))}
      <button type="button" onClick={onClear} className="rounded-full px-3 py-1.5 font-semibold underline">Clear</button>
    </div>
  );
}

export const checkboxClass = "size-4 accent-[var(--accent)]";
