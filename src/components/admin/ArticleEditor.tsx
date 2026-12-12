"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { docExists, getArticleDoc, saveDocs } from "@/lib/admin-db";
import { ARTICLE_TYPES, normalizeArticle, type Article } from "@/lib/article-fields";
import { STATUSES } from "@/lib/move-fields";
import { moveSlug } from "@/lib/types";
import { Markdown } from "@/lib/markdown";
import { AdminTitle, useAdmin } from "./AdminShell";
import { SaveBar } from "./MoveEditor";
import { useLoad } from "./useLoad";
import { ErrorNote, Field, inputClass, Section } from "./ui";

export function ArticleEditor() {
  const slug = useSearchParams().get("slug") ?? "";
  const load = useCallback(() => (slug ? getArticleDoc(slug) : Promise.resolve(normalizeArticle({}))), [slug]);
  const { data, error, loading } = useLoad(load);
  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <p>No article called “{slug}”. <Link href="/admin/articles" className="underline">Back to articles</Link></p>;
  return <ArticleForm key={slug} initial={data} isNew={!slug} />;
}

type Form = Omit<Article, "moves"> & { moves: string };

function ArticleForm({ initial, isNew }: { initial: Article; isNew: boolean }) {
  const { user } = useAdmin();
  const router = useRouter();
  const [form, setForm] = useState<Form>({ ...initial, moves: initial.moves.join("\n") });
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((f) => ({ ...f, [key]: value, ...(isNew && key === "title" ? { slug: moveSlug(String(value)) } : {}) }));
    setDirty(true);
    setMessage(null);
  }

  async function save() {
    const article = normalizeArticle({ ...form, moves: form.moves.split("\n").map((s) => s.trim()).filter(Boolean) });
    if (!article.title.trim()) return setMessage({ kind: "error", text: "Give the article a title." });
    if (!/^[a-z0-9-]+$/.test(article.slug)) return setMessage({ kind: "error", text: "The web address can only use lowercase letters, numbers and dashes." });
    setBusy(true);
    try {
      if (isNew && (await docExists("articles", article.slug))) throw new Error(`An article at /learn/${article.slug} already exists.`);
      await saveDocs("articles", [article], user, isNew ? "Created" : "Edited");
      setDirty(false);
      setMessage({ kind: "ok", text: "Saved. The site updates within a few minutes." });
      if (isNew) router.replace(`/admin/articles/edit?slug=${article.slug}`);
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="pb-24">
      <Link href="/admin/articles" className="text-sm font-semibold text-muted hover:underline">← All articles</Link>
      <AdminTitle action={!isNew && <Link href={`/learn/${form.slug}`} target="_blank" className="text-sm font-semibold underline decoration-accent decoration-2">View on site</Link>}>
        {isNew ? "New article" : form.title || "Untitled"}
      </AdminTitle>
      <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="grid content-start gap-5">
          <Section title="Article">
            <Field label="Title"><input value={form.title} onChange={(e) => set("title", e.target.value)} className={inputClass} /></Field>
            <Field label="Summary" hint="One line shown under the title and in lists."><textarea rows={2} value={form.dek} onChange={(e) => set("dek", e.target.value)} className={inputClass} /></Field>
            <div className="grid gap-1">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Body</span>
                <div role="tablist" className="flex rounded-full bg-chip p-0.5 text-xs font-semibold">
                  {["Write", "Preview"].map((t, i) => (
                    <button key={t} type="button" role="tab" aria-selected={preview === (i === 1)} onClick={() => setPreview(i === 1)} className={`rounded-full px-3 py-1 ${preview === (i === 1) ? "bg-surface shadow" : "text-muted"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {preview ? (
                <div className="min-h-96 rounded-xl border border-line p-4"><Markdown source={form.body} /></div>
              ) : (
                <textarea rows={22} value={form.body} onChange={(e) => set("body", e.target.value)} className={`${inputClass} font-mono text-sm`} />
              )}
              <span className="text-xs text-muted">Use ## for headings, - for lists, **bold**, *italic* and [links](/moves/6-step).</span>
            </div>
          </Section>
        </div>
        <div className="grid content-start gap-5">
          <Section title="Details">
            <Field label="Web address" hint={isNew ? "Set from the title. Can't be changed after saving." : "Can't be changed."}>
              <div className="flex items-center gap-1 text-sm text-muted">
                /learn/
                <input value={form.slug} readOnly={!isNew} onChange={(e) => set("slug", e.target.value)} className={`${inputClass} ${isNew ? "" : "opacity-60"}`} />
              </div>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={(e) => set("status", e.target.value as Article["status"])} className={inputClass}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Section">
              <select value={form.type} onChange={(e) => set("type", e.target.value as Article["type"])} className={inputClass}>
                {ARTICLE_TYPES.map((t) => <option key={t} value={t}>{t === "History" ? "History" : "Concepts"}</option>)}
              </select>
            </Field>
            <Field label="Order" hint="Position in its section, from 1."><input type="number" min={1} value={form.order} onChange={(e) => set("order", Number(e.target.value))} className={inputClass} /></Field>
            <Field label="Moves in this article" hint="Move web addresses, one per line, e.g. 6-step."><textarea rows={5} value={form.moves} onChange={(e) => set("moves", e.target.value)} className={inputClass} /></Field>
          </Section>
        </div>
      </div>
      <SaveBar busy={busy} dirty={dirty} message={message} />
    </form>
  );
}
