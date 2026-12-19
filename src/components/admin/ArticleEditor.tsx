"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { docExists, getArticleDoc, listMoves, saveDocs } from "@/lib/admin-db";
import { ARTICLE_TYPES, articlePath, normalizeArticle, type Article } from "@/lib/article-fields";
import { STATUSES } from "@/lib/move-fields";
import { moveSlug } from "@/lib/types";
import { Markdown } from "@/lib/markdown";
import { EyeIcon } from "@/components/icons";
import { useAdmin } from "./AdminShell";
import { DeleteButton, RevisionCard, SaveState, useUnsavedWarning, type Message } from "./EditorParts";
import { useLoad } from "./useLoad";
import { AdminHeader, Card, errorText, ErrorNote, Field, GhostButton, inputClass, Meta, PrimaryButton, SecondaryButton, StatusPill, TagInput } from "./ui";

export function ArticleEditor() {
  const slug = useSearchParams().get("slug") ?? "";
  const load = useCallback(() => (slug ? getArticleDoc(slug) : Promise.resolve(normalizeArticle({ title: "" }))), [slug]);
  const { data, error, loading } = useLoad(load);
  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <p>No article called “{slug}”. <Link href="/admin/articles" className="underline">Back to articles</Link></p>;
  return <ArticleForm key={slug} initial={data} isNew={!slug} />;
}

type Status = NonNullable<Article["status"]>;

function ArticleForm({ initial, isNew }: { initial: Article; isNew: boolean }) {
  const { user } = useAdmin();
  const router = useRouter();
  const { data: allMoves = [] } = useLoad(listMoves);
  const [form, setForm] = useState<Article>(initial);
  const [saved, setSaved] = useState<Article>(initial);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [version, setVersion] = useState(0);
  useUnsavedWarning(dirty);

  function set<K extends keyof Article>(key: K, value: Article[K]) {
    setForm((f) => ({ ...f, [key]: value, ...(isNew && key === "title" ? { slug: moveSlug(String(value)) } : {}) }));
    setDirty(true);
    setMessage(null);
  }

  async function save(status: Status = form.status ?? "Draft") {
    const article = normalizeArticle({ ...form, status });
    if (!article.title.trim()) return setMessage({ kind: "error", text: "Give the article a title." });
    if (!/^[a-z0-9-]+$/.test(article.slug)) return setMessage({ kind: "error", text: "The web address can only use lowercase letters, numbers and dashes." });
    setBusy(true);
    try {
      if (isNew && (await docExists("articles", article.slug))) throw new Error(`An article at ${articlePath(article)} already exists.`);
      const note = status !== saved.status ? (status === "Published" ? "Published" : `Set to ${status}`) : isNew ? "Created" : "Edited";
      await saveDocs("articles", [article], user, note);
      setForm(article);
      setSaved(article);
      setDirty(false);
      setVersion((v) => v + 1);
      setMessage({ kind: "ok", text: status === "Published" ? "Published. The app updates within a minute." : status === "In review" ? "Sent for review" : "Saved" });
      if (isNew) router.replace(`/admin/articles/edit?slug=${article.slug}`);
    } catch (e) {
      setMessage({ kind: "error", text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const live = saved.status === "Published" && !isNew;
  const minutes = Math.max(1, Math.round(form.body.split(/\s+/).length / 200));
  const slugToName = new Map(allMoves.map((m) => [m.slug, m.name]));
  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }}>
      <AdminHeader
        crumbs={["Content", "Concepts & history", isNew ? "New article" : saved.title]}
        title={isNew ? "New article" : "Edit article"}
        after={
          <>
            {!isNew && <StatusPill status={saved.status ?? "Draft"} />}
            <SaveState dirty={dirty} message={message} busy={busy} />
          </>
        }
        actions={
          <>
            {live && <GhostButton href={articlePath(saved)} target="_blank"><EyeIcon className="size-4" /> Preview</GhostButton>}
            <SecondaryButton type="submit" disabled={busy || (!dirty && !isNew)}>{live ? "Save" : "Save draft"}</SecondaryButton>
            {!live && saved.status !== "In review" && <SecondaryButton onClick={() => save("In review")} disabled={busy}>Send for review</SecondaryButton>}
            <PrimaryButton onClick={() => save("Published")} disabled={busy || (live && !dirty)}>{live ? "Publish changes" : "Publish"}</PrimaryButton>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-[14px] border border-line bg-surface px-6 py-8 sm:px-14 sm:py-12">
          <div className="mx-auto max-w-[600px]">
            <div className="flex items-center justify-between gap-3">
              <select value={form.type} onChange={(e) => set("type", e.target.value as Article["type"])} aria-label="Type" className="rounded-lg bg-chip px-2.5 py-1.5 text-[13px] font-bold outline-none">
                {ARTICLE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <div role="tablist" aria-label="Mode" className="inline-flex rounded-[10px] bg-chip p-1 text-[13px]">
                {["Write", "Preview"].map((t, i) => (
                  <button key={t} type="button" role="tab" aria-selected={preview === (i === 1)} onClick={() => setPreview(i === 1)} className={`rounded-lg px-3 py-1 ${preview === (i === 1) ? "bg-surface font-bold shadow-sm" : "text-muted"}`}>
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={1}
              value={form.title}
              onChange={(e) => set("title", e.target.value.replace(/\n/g, ""))}
              placeholder="Title"
              aria-label="Title"
              className="mt-6 field-sizing-content w-full resize-none bg-transparent font-display text-5xl leading-[1.05] uppercase outline-none placeholder:text-muted"
            />
            <textarea
              rows={1}
              value={form.dek}
              onChange={(e) => set("dek", e.target.value.replace(/\n/g, ""))}
              placeholder="One line that sums it up"
              aria-label="Summary"
              className="mt-4 field-sizing-content w-full resize-none bg-transparent text-lg text-muted outline-none placeholder:text-muted/60"
            />
            {preview ? (
              <div className="mt-6 min-h-80"><Markdown source={form.body} /></div>
            ) : (
              <>
                <textarea
                  value={form.body}
                  onChange={(e) => set("body", e.target.value)}
                  placeholder="Write the article…"
                  aria-label="Body"
                  className="mt-6 field-sizing-content min-h-96 w-full resize-none bg-transparent text-base leading-[26px] outline-none"
                />
                <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
                  ## heading · - list item · **bold** · *italic* · [link text](/moves/6-step). Switch to Preview to see it as readers will.
                </p>
              </>
            )}
          </div>
        </section>

        <div className="grid gap-6 xl:sticky xl:top-6">
          <Card title="Article settings">
            <Meta label="Type">{form.type}</Meta>
            {isNew ? (
              <Field label="URL" hint="Set from the title. Can't be changed after saving.">
                <div className="flex items-center gap-1 text-[13px] text-muted">{articlePath({ ...form, slug: "" })}<input value={form.slug} onChange={(e) => set("slug", e.target.value)} className={inputClass} /></div>
              </Field>
            ) : (
              <Meta label="URL">{articlePath(form)}</Meta>
            )}
            <Meta label="Reading time">{minutes} min (auto)</Meta>
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <label htmlFor="order" className="text-muted">Order in section</label>
              <input id="order" type="number" min={1} value={form.order} onChange={(e) => set("order", Number(e.target.value))} className="w-20 rounded-lg border border-line bg-surface px-2 py-1 text-right font-semibold" />
            </div>
          </Card>

          <Card title="Linked moves" subtitle="Shown under Related on the article.">
            <TagInput
              label="Linked moves"
              values={form.moves.map((s) => slugToName.get(s) ?? s)}
              onChange={(names) => set("moves", names.map((n) => allMoves.find((m) => m.name === n)?.slug ?? moveSlug(n)))}
              suggestions={allMoves.map((m) => m.name)}
            />
          </Card>

          <Card title="Publishing">
            <Field label="Status">
              <select value={form.status} onChange={(e) => set("status", e.target.value as Status)} className={inputClass}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Meta label="Visible to">{live ? "Everyone" : "Editors only"}</Meta>
          </Card>

          {!isNew && (
            <RevisionCard
              key={version}
              kind="articles"
              slug={saved.slug}
              onRestore={(data) => {
                setForm(normalizeArticle({ ...data, slug: saved.slug, status: form.status }));
                setDirty(true);
                setMessage({ kind: "ok", text: "Earlier version loaded. Save to keep it." });
              }}
            />
          )}
          {!isNew && <DeleteButton kind="articles" item={saved} label="article" />}
        </div>
      </div>
    </form>
  );
}
