import "server-only";
import { cacheLife } from "next/cache";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseCsv } from "./csv";
import { dated, readPublished, type Dated } from "./firestore-rest";
import { csvRowToMove, normalizeMove } from "./move-fields";
import { FAMILIES, familySlug, type Move, type MoveSummary } from "./types";

// Moves come from Firestore once they've been imported in the admin (only
// Published ones), and from content/moves.csv until then. Edits in the admin
// show up within a few minutes.
async function loadMoves(): Promise<(Move & Dated)[]> {
  "use cache";
  cacheLife("minutes");
  const remote = await readPublished("moves");
  if (remote) return remote.map((d) => ({ ...normalizeMove({ ...d, slug: String(d.slug || d.id) }), updatedAt: dated(d.updatedAt) }));
  return loadMovesFromCsv();
}

/** The starter moves bundled in the repo. The admin imports these into Firestore. Not cached on its own, so the import page always offers the file from the current deploy. */
export async function loadMovesFromCsv(): Promise<Move[]> {
  const text = await readFile(path.join(process.cwd(), "content", "moves.csv"), "utf8");
  return parseCsv(text).map(csvRowToMove);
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
  thumbnail: m.thumbnail,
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

/** Moves with a description and how-to steps. Thinner pages stay out of search until they're filled in. */
export const isIndexable = (m: Move) => Boolean(m.description) && m.howTo.length > 0;

/** The meta description for a move: its own description, or a plain fallback. */
export const moveDescription = (m: Move) => m.description || `${m.name}, a ${m.family.toLowerCase()} move in breaking.`;
