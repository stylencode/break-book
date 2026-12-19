import { cacheLife } from "next/cache";
import { levelName } from "@/components/Difficulty";
import { articlePath } from "@/lib/article-fields";
import { getMoves, isIndexable } from "@/lib/content";
import { getArticles } from "@/lib/learn";
import { absolute } from "@/lib/seo";
import { FAMILIES, FAMILY_INFO, familySlug } from "@/lib/types";

// /llms.txt (https://llmstxt.org): a plain Markdown guide to the site for AI
// tools, listing every move, concept and history story with a one-line summary.

const line = (s: string) => s.replace(/\s+/g, " ").trim();

async function build() {
  "use cache";
  cacheLife("hours");
  const [moves, articles] = await Promise.all([getMoves(), getArticles()]);
  const out = [
    "# BreakBook",
    "",
    "> A free reference for breaking (breakdance): how to do each move step by step, with cues, common mistakes, safety notes, drills and history, plus articles on the concepts and history of the dance.",
    "",
    "Each move page has the move's other names, family, difficulty, prerequisites, what it leads into, numbered how-to steps, key cues, common mistakes, variations, drills, its origin and sources.",
    "",
  ];
  for (const f of FAMILIES) {
    const list = moves.filter((m) => m.family === f && isIndexable(m)).sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name));
    if (!list.length) continue;
    out.push(`## ${f}`, "", line(FAMILY_INFO[f]), "", `- [All ${f.toLowerCase()} moves](${absolute(`/family/${familySlug(f)}`)})`);
    for (const m of list) out.push(`- [${m.name}](${absolute(`/moves/${m.slug}`)}): ${levelName(m.difficulty)}. ${line(m.description)}`);
    out.push("");
  }
  for (const [type, heading] of [["Concept", "Concepts"], ["History", "History"]] as const) {
    const list = articles.filter((a) => a.type === type);
    if (!list.length) continue;
    out.push(`## ${heading}`, "");
    for (const a of list) out.push(`- [${a.title}](${absolute(articlePath(a))}): ${line(a.dek)}`);
    out.push("");
  }
  out.push("## Optional", "", `- [Sitemap](${absolute("/sitemap.xml")})`, `- [Browse in the app](${absolute("/bb")})`, "");
  return out.join("\n");
}

export async function GET() {
  return new Response(await build(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
