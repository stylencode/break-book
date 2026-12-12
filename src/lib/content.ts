import "server-only";
import { cacheLife } from "next/cache";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { list, parseCsv } from "./csv";
import { FAMILIES, familySlug, moveSlug, type Family, type Move, type MoveSummary } from "./types";

// Content lives in content/moves.csv for now: the same file the admin's
// "Import CSV" will accept. It moves to Firestore once the admin is built.
async function loadMoves(): Promise<Move[]> {
  "use cache";
  const text = await readFile(path.join(process.cwd(), "content", "moves.csv"), "utf8");
  return parseCsv(text).map((r) => ({
    slug: r.slug || moveSlug(r.name),
    name: r.name,
    otherNames: list(r.other_names),
    family: (FAMILIES.find((f) => f === r.family) ?? "Footwork") as Family,
    difficulty: Number(r.difficulty) || 1,
    curriculumLevel: r.curriculum_level,
    status: (r.status as Move["status"]) || "Draft",
    description: r.description,
    prerequisites: list(r.prerequisites),
    leadsInto: list(r.leads_into),
    related: list(r.related_moves),
    variations: list(r.variations),
    creditedTo: r.credited_to,
    sources: list(r.sources),
    clip: r.clip,
    thumbnail: r.thumbnail,
    howTo: list(r.how_to_steps),
    cues: list(r.cues),
    mistakes: list(r.common_mistakes),
    safety: r.safety,
    drills: list(r.drills),
    history: r.history,
  }));
}

export async function getMoves() {
  return loadMoves();
}

export async function getMove(slug: string) {
  return (await loadMoves()).find((m) => m.slug === slug);
}

/** Finds a move by name or other name, for linking names in prerequisite and related lists. */
export async function findByName(name: string) {
  const n = name.toLowerCase();
  return (await loadMoves()).find(
    (m) => m.name.toLowerCase() === n || m.otherNames.some((o) => o.toLowerCase() === n),
  );
}

export async function getFamily(slug: string) {
  const family = FAMILIES.find((f) => familySlug(f) === slug);
  if (!family) return undefined;
  const moves = (await loadMoves()).filter((m) => m.family === family).sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name));
  return { family, moves };
}

export const summarize = (m: Move): MoveSummary => ({
  slug: m.slug,
  name: m.name,
  otherNames: m.otherNames,
  family: m.family,
  difficulty: m.difficulty,
  description: m.description,
});

/**
 * Picks the move of the day: rotates daily through moves that have
 * coaching content, so the home page changes each day without a deploy.
 */
export async function getMoveOfTheDay() {
  "use cache";
  cacheLife("hours");
  const pool = (await loadMoves()).filter((m) => m.description && m.howTo.length > 0);
  const day = Math.floor(Date.now() / 86_400_000);
  return pool[day % pool.length];
}
