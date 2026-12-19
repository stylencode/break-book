import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { list } from "./csv";
import { dated, readPublished, type Dated } from "./firestore-rest";
import { normalizeArticle, type Article } from "./article-fields";

export type { Article };

export type TimelineEntry = { when: string; what: string; key?: boolean };

const DIR = path.join(process.cwd(), "content", "learn");

function parse(slug: string, text: string): Article {
  const m = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta: Record<string, string> = {};
  for (const line of (m?.[1] ?? "").split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return {
    slug,
    title: meta.title ?? slug,
    type: meta.type === "Concept" ? "Concept" : "History",
    order: Number(meta.order) || 99,
    dek: meta.dek ?? "",
    moves: list(meta.moves),
    body: m?.[2] ?? text,
  };
}

// Articles come from Firestore once imported in the admin, and from
// content/learn/*.md until then.
async function loadArticles(): Promise<(Article & Dated)[]> {
  "use cache";
  cacheLife("minutes");
  const remote = await readPublished("articles");
  const articles = remote ? remote.map((d) => ({ ...normalizeArticle({ ...d, slug: d.slug || d.id }), updatedAt: dated(d.updatedAt) })) : await loadArticlesFromFiles();
  return articles.sort((a, b) => a.type.localeCompare(b.type) || a.order - b.order);
}

/** The starter articles bundled in the repo. The admin imports these into Firestore. */
export async function loadArticlesFromFiles(): Promise<Article[]> {
  const files = (await readdir(DIR)).filter((f) => f.endsWith(".md"));
  const articles = await Promise.all(files.map(async (f) => parse(f.replace(/\.md$/, ""), await readFile(path.join(DIR, f), "utf8"))));
  return articles;
}

export async function getArticles(type?: Article["type"]) {
  const all = await loadArticles();
  return type ? all.filter((a) => a.type === type) : all;
}

export async function getArticle(slug: string) {
  return (await loadArticles()).find((a) => a.slug === slug);
}

export async function getTimeline(): Promise<TimelineEntry[]> {
  "use cache";
  return JSON.parse(await readFile(path.join(DIR, "timeline.json"), "utf8"));
}
