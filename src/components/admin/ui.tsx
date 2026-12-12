import type { ReactNode } from "react";

const PILL: Record<string, string> = {
  Draft: "bg-chip text-muted",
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
