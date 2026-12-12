import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { list } from "./csv";

export type Article = {
  slug: string;
  title: string;
  type: "History" | "Concept";
  order: number;
  dek: string;
  moves: string[];
  body: string;
};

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

async function loadArticles(): Promise<Article[]> {
  "use cache";
  const files = (await readdir(DIR)).filter((f) => f.endsWith(".md"));
  const articles = await Promise.all(files.map(async (f) => parse(f.replace(/\.md$/, ""), await readFile(path.join(DIR, f), "utf8"))));
  return articles.sort((a, b) => a.type.localeCompare(b.type) || a.order - b.order);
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
