"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteEntry, listRevisions, type Revision } from "@/lib/admin-db";
import type { Article } from "@/lib/article-fields";
import type { Move } from "@/lib/types";
import { TrashIcon } from "@/components/icons";
import { useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { Card, errorText } from "./ui";

export type Message = { kind: "ok" | "error"; text: string } | null;

/** Warns before leaving the page with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);
}

/** "Unpublished changes", "Saved" or an error, next to the title. */
export function SaveState({ dirty, message, busy }: { dirty: boolean; message: Message; busy: boolean }) {
  const text = busy ? "Saving…" : message?.text ?? (dirty ? "Unsaved changes" : "");
  if (!text) return null;
  return (
    <span role="status" className={`text-[13px] ${message?.kind === "error" ? "font-semibold text-red-600 dark:text-red-400" : "text-muted"}`}>
      {text}
    </span>
  );
}

const when = (d?: Date) =>
  d ? (new Date().toDateString() === d.toDateString() ? `Today, ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}` : d.toLocaleDateString(undefined, { month: "short", day: "numeric" })) : "just now";

/** The last few saves, with a way to load one back into the form. */
/** Give it a new key after each save so the list reloads. */
export function RevisionCard({ kind, slug, onRestore }: { kind: "moves" | "articles"; slug: string; onRestore: (data: Record<string, unknown>) => void }) {
  const { user } = useAdmin();
  const load = useCallback(() => listRevisions(kind, slug), [kind, slug]);
  const { data = [], error, loading } = useLoad(load);
  const [open, setOpen] = useState(false);
  return (
    <Card title="Revision history">
      {loading && <p className="text-[13px] text-muted">Loading…</p>}
      {error && <p className="text-[13px] text-muted">Couldn&apos;t load the history.</p>}
      {!loading && data.length === 0 && !error && <p className="text-[13px] text-muted">No saves yet.</p>}
      <ul className="grid gap-3">
        {data.slice(0, open ? 6 : 3).map((r: Revision, i) => (
          <li key={r.id} className="text-[13px]">
            <p className="font-bold">{r.editorEmail === user.email ? "You" : r.editorEmail.split("@")[0] || "Someone"}</p>
            <p className="text-muted">
              {r.note} · {when(r.at)}
            </p>
            {open && i > 0 && (
              <button type="button" onClick={() => onRestore(r.data)} className="mt-1 font-semibold underline decoration-accent decoration-2">
                Restore this version
              </button>
            )}
          </li>
        ))}
      </ul>
      {data.length > 1 && (
        <button type="button" onClick={() => setOpen(!open)} className="justify-self-start text-[13px] font-bold">
          {open ? "Done" : "Restore an earlier version"}
        </button>
      )}
    </Card>
  );
}

/** Admin-only delete, with a second click to confirm. */
export function DeleteButton({ kind, item, label }: { kind: "moves" | "articles"; item: Move | Article; label: string }) {
  const { user, role } = useAdmin();
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (role !== "admin") return null;
  return (
    <div className="px-1">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          if (!confirm) return setConfirm(true);
          setBusy(true);
          try {
            await deleteEntry(kind, item, user);
            router.replace(`/admin/${kind}`);
          } catch (e) {
            setError(errorText(e));
            setBusy(false);
          }
        }}
        onBlur={() => setConfirm(false)}
        className={`flex items-center gap-2 text-[13px] font-semibold ${confirm ? "text-red-600 dark:text-red-400" : "text-muted hover:text-ink"}`}
      >
        <TrashIcon className="size-4" />
        {busy ? "Deleting…" : confirm ? "Click again to delete for good" : `Delete ${label}`}
      </button>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
