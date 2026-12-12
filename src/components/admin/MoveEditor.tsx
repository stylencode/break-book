"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { docExists, getMoveDoc, listMoves, saveDocs } from "@/lib/admin-db";
import { normalizeMove, STATUSES } from "@/lib/move-fields";
import { FAMILIES, moveSlug, type Move } from "@/lib/types";
import { levelName } from "@/components/Difficulty";
import { EyeIcon, VideoIcon } from "@/components/icons";
import { useAdmin } from "./AdminShell";
import { DeleteButton, RevisionCard, SaveState, useUnsavedWarning, type Message } from "./EditorParts";
import { useLoad } from "./useLoad";
import {
  AdminHeader,
  Card,
  errorText,
  ErrorNote,
  Field,
  GhostButton,
  inputClass,
  ListEditor,
  Meta,
  PrimaryButton,
  SecondaryButton,
  Segmented,
  StatusPill,
  TagInput,
} from "./ui";

export function MoveEditor() {
  const slug = useSearchParams().get("slug") ?? "";
  const load = useCallback(() => (slug ? getMoveDoc(slug) : Promise.resolve(normalizeMove({ name: "" }))), [slug]);
  const { data, error, loading } = useLoad(load);
  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <p>No move called “{slug}”. <Link href="/admin/moves" className="underline">Back to moves</Link></p>;
  return <MoveForm key={slug} initial={data} isNew={!slug} />;
}

const isVideoFile = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);

function MoveForm({ initial, isNew }: { initial: Move; isNew: boolean }) {
  const { user } = useAdmin();
  const router = useRouter();
  const { data: allMoves = [] } = useLoad(listMoves);
  const moveNames = allMoves.map((m) => m.name).filter((n) => n !== initial.name);
  const [form, setForm] = useState<Move>(initial);
  const [saved, setSaved] = useState<Move>(initial);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  useUnsavedWarning(dirty);

  function set<K extends keyof Move>(key: K, value: Move[K]) {
    setForm((f) => ({ ...f, [key]: value, ...(isNew && key === "name" ? { slug: moveSlug(String(value)) } : {}) }));
    setDirty(true);
    setMessage(null);
  }

  async function save(status: Move["status"] = form.status) {
    const move = normalizeMove({ ...form, status, howTo: clean(form.howTo), cues: clean(form.cues), mistakes: clean(form.mistakes), drills: clean(form.drills), sources: clean(form.sources) });
    if (!move.name.trim()) return setMessage({ kind: "error", text: "Give the move a name." });
    if (!/^[a-z0-9-]+$/.test(move.slug)) return setMessage({ kind: "error", text: "The web address can only use lowercase letters, numbers and dashes." });
    setBusy(true);
    try {
      if (isNew && (await docExists("moves", move.slug))) throw new Error(`A move at /moves/${move.slug} already exists.`);
      const note = status !== saved.status ? (status === "Published" ? "Published" : `Set to ${status}`) : isNew ? "Created" : "Edited";
      await saveDocs("moves", [move], user, note);
      setForm(move);
      setSaved(move);
      setDirty(false);
      setVersion((v) => v + 1);
      setMessage({ kind: "ok", text: status === "Published" ? "Published. The app updates within a minute." : "Saved" });
      if (isNew) router.replace(`/admin/moves/edit?slug=${move.slug}`);
    } catch (e) {
      setMessage({ kind: "error", text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const live = saved.status === "Published" && !isNew;
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <AdminHeader
        crumbs={["Content", "Moves", isNew ? "New move" : saved.name]}
        title={isNew ? "New move" : form.name || "Untitled"}
        after={
          <>
            {!isNew && <StatusPill status={saved.status} />}
            <SaveState dirty={dirty} message={message} busy={busy} />
          </>
        }
        actions={
          <>
            {live && <GhostButton href={`/moves/${saved.slug}`} target="_blank"><EyeIcon className="size-4" /> Preview</GhostButton>}
            <SecondaryButton type="submit" disabled={busy || (!dirty && !isNew)}>{saved.status === "Published" ? "Save" : "Save draft"}</SecondaryButton>
            <PrimaryButton onClick={() => save("Published")} disabled={busy || (live && !dirty)}>{live ? "Publish changes" : "Publish"}</PrimaryButton>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">
          <Card title="Basics" subtitle="Shown at the top of the move page.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name"><input value={form.name} placeholder="e.g. Windmill" onChange={(e) => set("name", e.target.value)} className={inputClass} /></Field>
              <Field label="Family">
                <select value={form.family} onChange={(e) => set("family", e.target.value as Move["family"])} className={inputClass}>
                  {FAMILIES.map((f) => <option key={f}>{f}</option>)}
                </select>
              </Field>
            </div>
            <Field label="Also called" hint="Aliases are searchable.">
              <TagInput label="Also called" values={form.otherNames} onChange={(v) => set("otherNames", v)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
              <div className="grid gap-1.5">
                <span className="text-[13px] font-semibold">Difficulty</span>
                <Segmented label="Difficulty" value={form.difficulty} onChange={(v) => set("difficulty", v)} options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))} />
                <span className="text-xs text-muted">{levelName(form.difficulty)} in the app.</span>
              </div>
              <Field label="Curriculum level" hint="Optional, e.g. Beginner 1.">
                <input value={form.curriculumLevel} onChange={(e) => set("curriculumLevel", e.target.value)} className={inputClass} />
              </Field>
            </div>
            <Field label="Description" hint="1–3 sentences. Plain language.">
              <textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} className={inputClass} />
            </Field>
          </Card>

          <Card title="How to" subtitle="Numbered steps. Drag to reorder.">
            <ListEditor numbered items={form.howTo} onChange={(v) => set("howTo", v)} addLabel="Add step" />
          </Card>

          <Card title="Coaching" subtitle="Cues, mistakes, safety and drills.">
            <Labeled label="Key cues"><ListEditor items={form.cues} onChange={(v) => set("cues", v)} addLabel="Add cue" /></Labeled>
            <Labeled label="Common mistakes"><ListEditor items={form.mistakes} onChange={(v) => set("mistakes", v)} addLabel="Add mistake" /></Labeled>
            <Field label="Safety note"><input value={form.safety} onChange={(e) => set("safety", e.target.value)} className={inputClass} /></Field>
            <Labeled label="Drills"><ListEditor items={form.drills} onChange={(v) => set("drills", v)} addLabel="Add drill" /></Labeled>
          </Card>

          <Card title="Connections" subtitle="Links between moves. Pick from existing moves.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Labeled label="Prerequisites"><TagInput label="Prerequisites" values={form.prerequisites} onChange={(v) => set("prerequisites", v)} suggestions={moveNames} /></Labeled>
              <Labeled label="Leads into"><TagInput label="Leads into" values={form.leadsInto} onChange={(v) => set("leadsInto", v)} suggestions={moveNames} /></Labeled>
            </div>
            <Labeled label="Variations"><TagInput label="Variations" values={form.variations} onChange={(v) => set("variations", v)} suggestions={moveNames} /></Labeled>
            <Labeled label="Related moves"><TagInput label="Related moves" values={form.related} onChange={(v) => set("related", v)} suggestions={moveNames} /></Labeled>
          </Card>

          <Card title="History & credit" subtitle="Be careful with claims. Cite a source for each one.">
            <Field label="Credited to" hint="Write Disputed and list the claims in the history when people disagree.">
              <input value={form.creditedTo} onChange={(e) => set("creditedTo", e.target.value)} className={inputClass} />
            </Field>
            <Field label="History text" hint="Where and when the move took shape. Number sources like [1] to match References.">
              <textarea rows={4} value={form.history} onChange={(e) => set("history", e.target.value)} className={inputClass} />
            </Field>
          </Card>

          <Card title="References" subtitle="Sources for facts and history, shown at the bottom of the page.">
            <ListEditor numbered items={form.sources} onChange={(v) => set("sources", v)} addLabel="Add reference" />
          </Card>
        </div>

        <div className="grid gap-6 xl:sticky xl:top-6">
          <Card title="Clip" subtitle="Looping video shown at the top of the page.">
            {form.clip && isVideoFile(form.clip) ? (
              <video src={form.clip} muted loop autoPlay playsInline className="aspect-video w-full rounded-[10px] bg-ink object-cover" />
            ) : (
              <div className="grid aspect-video place-items-center rounded-[10px] bg-chip text-muted">
                <span className="grid justify-items-center gap-1 text-xs"><VideoIcon className="size-6" />{form.clip ? "Linked clip" : "No clip yet"}</span>
              </div>
            )}
            <Field label="Clip link" hint="A video file or YouTube link. Uploads come with the media library.">
              <input value={form.clip} placeholder="https://" onChange={(e) => set("clip", e.target.value)} className={inputClass} />
            </Field>
          </Card>

          <Card title="Thumbnail" subtitle="Used in lists and search results.">
            {form.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.thumbnail} alt="" className="aspect-square w-28 rounded-[10px] object-cover" />
            ) : (
              <div className="grid h-24 place-items-center rounded-[10px] border border-dashed border-line bg-field text-center text-xs text-muted">Square image, at least 400 px</div>
            )}
            <Field label="Image link"><input value={form.thumbnail} placeholder="https://" onChange={(e) => set("thumbnail", e.target.value)} className={inputClass} /></Field>
          </Card>

          <Card title="Publishing">
            <Field label="Status">
              <select value={form.status} onChange={(e) => set("status", e.target.value as Move["status"])} className={inputClass}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Meta label="Visible to">{saved.status === "Published" && !isNew ? "Everyone" : "Editors only"}</Meta>
            <Field label="Web address" hint={isNew ? "Set from the name. Can't be changed after saving." : undefined}>
              <div className="flex items-center gap-1 text-[13px] text-muted">
                /moves/
                {isNew ? <input value={form.slug} onChange={(e) => set("slug", e.target.value)} className={inputClass} /> : <span className="font-semibold text-ink">{form.slug}</span>}
              </div>
            </Field>
          </Card>

          {!isNew && (
            <RevisionCard
              key={version}
              kind="moves"
              slug={saved.slug}
              onRestore={(data) => {
                setForm(normalizeMove({ ...data, slug: saved.slug, status: form.status }));
                setDirty(true);
                setMessage({ kind: "ok", text: "Earlier version loaded. Save to keep it." });
              }}
            />
          )}
          {!isNew && <DeleteButton kind="moves" item={saved} label="move" />}
        </div>
      </div>
    </form>
  );
}

const clean = (list: string[]) => list.map((s) => s.trim()).filter(Boolean);

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-[13px] font-semibold">{label}</span>
      {children}
    </div>
  );
}
