"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { docExists, getMoveDoc, saveDocs } from "@/lib/admin-db";
import { normalizeMove, STATUSES } from "@/lib/move-fields";
import { FAMILIES, moveSlug, type Move } from "@/lib/types";
import { AdminTitle, useAdmin } from "./AdminShell";
import { useLoad } from "./useLoad";
import { ErrorNote, Field, inputClass, Section } from "./ui";

// List fields are edited as one item per line.
const LISTS = ["otherNames", "howTo", "cues", "mistakes", "drills", "prerequisites", "leadsInto", "related", "variations", "sources"] as const;
type ListKey = (typeof LISTS)[number];
type Form = Omit<Move, ListKey> & Record<ListKey, string>;

const toForm = (m: Move): Form => ({ ...m, ...Object.fromEntries(LISTS.map((k) => [k, m[k].join("\n")])) }) as unknown as Form;
const fromForm = (f: Form): Move =>
  normalizeMove({ ...f, ...Object.fromEntries(LISTS.map((k) => [k, f[k].split("\n").map((s) => s.trim()).filter(Boolean)])) });

export function MoveEditor() {
  const slug = useSearchParams().get("slug") ?? "";
  const load = useCallback(() => (slug ? getMoveDoc(slug) : Promise.resolve(normalizeMove({ name: "" }))), [slug]);
  const { data, error, loading } = useLoad(load);
  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <p>No move called “{slug}”. <Link href="/admin/moves" className="underline">Back to moves</Link></p>;
  return <MoveForm key={slug} initial={data} isNew={!slug} />;
}

function MoveForm({ initial, isNew }: { initial: Move; isNew: boolean }) {
  const { user } = useAdmin();
  const router = useRouter();
  const [form, setForm] = useState<Form>(() => toForm(initial));
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value, ...(isNew && key === "name" ? { slug: moveSlug(String(value)) } : {}) }));
    setDirty(true);
    setMessage(null);
  }

  async function save() {
    const move = fromForm(form);
    if (!move.name.trim()) return setMessage({ kind: "error", text: "Give the move a name." });
    if (!/^[a-z0-9-]+$/.test(move.slug)) return setMessage({ kind: "error", text: "The web address can only use lowercase letters, numbers and dashes." });
    setBusy(true);
    try {
      if (isNew && (await docExists("moves", move.slug))) throw new Error(`A move at /moves/${move.slug} already exists.`);
      await saveDocs("moves", [move], user, isNew ? "Created" : "Edited");
      setDirty(false);
      setMessage({ kind: "ok", text: "Saved. The site updates within a few minutes." });
      if (isNew) router.replace(`/admin/moves/edit?slug=${move.slug}`);
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  const text = (key: keyof Form, rows = 3) => (
    <textarea rows={rows} value={String(form[key])} onChange={(e) => set(key, e.target.value as never)} className={inputClass} />
  );
  const line = (key: keyof Form, placeholder = "") => (
    <input value={String(form[key])} placeholder={placeholder} onChange={(e) => set(key, e.target.value as never)} className={inputClass} />
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="pb-24"
    >
      <Link href="/admin/moves" className="text-sm font-semibold text-muted hover:underline">← All moves</Link>
      <AdminTitle action={!isNew && <Link href={`/moves/${form.slug}`} target="_blank" className="text-sm font-semibold underline decoration-accent decoration-2">View on site</Link>}>
        {isNew ? "New move" : form.name || "Untitled"}
      </AdminTitle>

      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="grid content-start gap-5">
          <Section title="Basics">
            <Field label="Name">{line("name", "e.g. 6-step")}</Field>
            <Field label="Description" hint="Two or three sentences: what the move is and what it looks like.">{text("description", 4)}</Field>
            <Field label="Other names" hint="One per line.">{text("otherNames", 2)}</Field>
          </Section>
          <Section title="How to">
            <Field label="Steps" hint="One step per line, in order.">{text("howTo", 6)}</Field>
            <Field label="Cues" hint="Short reminders while practicing. One per line.">{text("cues", 4)}</Field>
            <Field label="Common mistakes" hint="One per line.">{text("mistakes", 4)}</Field>
            <Field label="Safety">{text("safety", 2)}</Field>
            <Field label="Drills" hint="One per line.">{text("drills", 4)}</Field>
          </Section>
          <Section title="History">
            <Field label="Credited to">{line("creditedTo")}</Field>
            <Field label="History">{text("history", 4)}</Field>
            <Field label="Sources" hint="Links or references. One per line.">{text("sources", 3)}</Field>
          </Section>
        </div>
        <div className="grid content-start gap-5">
          <Section title="Details">
            <Field label="Web address" hint={isNew ? "Set from the name. Can't be changed after saving." : "Can't be changed."}>
              <div className="flex items-center gap-1 text-sm text-muted">
                /moves/
                <input value={form.slug} readOnly={!isNew} onChange={(e) => set("slug", e.target.value)} className={`${inputClass} ${isNew ? "" : "opacity-60"}`} />
              </div>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => set("status", e.target.value as Move["status"])} className={inputClass}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Family">
              <select value={form.family} onChange={(e) => set("family", e.target.value as Move["family"])} className={inputClass}>
                {FAMILIES.map((f) => <option key={f}>{f}</option>)}
              </select>
            </Field>
            <Field label={`Difficulty: ${form.difficulty} of 5`}>
              <input type="range" min={1} max={5} value={form.difficulty} onChange={(e) => set("difficulty", Number(e.target.value))} className="accent-[var(--accent)]" />
            </Field>
            <Field label="Curriculum level">{line("curriculumLevel", "e.g. Beginner 1")}</Field>
          </Section>
          <Section title="Connections">
            <Field label="Learn first" hint="Move names, one per line.">{text("prerequisites")}</Field>
            <Field label="Leads into">{text("leadsInto")}</Field>
            <Field label="Related">{text("related")}</Field>
            <Field label="Variations">{text("variations")}</Field>
          </Section>
          <Section title="Media">
            <Field label="Clip URL" hint="A link to a video (YouTube, Instagram or a file). Uploads come with the media library.">{line("clip", "https://")}</Field>
            <Field label="Thumbnail URL">{line("thumbnail", "https://")}</Field>
          </Section>
        </div>
      </div>

      <SaveBar busy={busy} dirty={dirty} message={message} />
    </form>
  );
}

export function SaveBar({ busy, dirty, message }: { busy: boolean; dirty: boolean; message: { kind: "ok" | "error"; text: string } | null }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-end gap-4 px-5 py-3">
        <p role="status" className={`flex-1 text-sm ${message?.kind === "error" ? "text-red-600 dark:text-red-400" : "text-muted"}`}>
          {message?.text ?? (dirty ? "Unsaved changes" : "")}
        </p>
        <button type="submit" disabled={busy || !dirty} className="rounded-full bg-accent px-6 py-2.5 font-semibold text-on-accent disabled:opacity-50">
          {busy ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
