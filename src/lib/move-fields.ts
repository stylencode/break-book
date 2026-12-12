// Shared by the public site and the admin: turns a CSV row or a Firestore
// document into a Move, with every field present.
import { list } from "./csv";
import { FAMILIES, moveSlug, type Family, type Move } from "./types";

export const STATUSES: Move["status"][] = ["Draft", "In review", "Published"];

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const arr = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : typeof v === "string" ? list(v) : []);

export function normalizeMove(d: Record<string, unknown>): Move {
  const name = str(d.name);
  return {
    slug: str(d.slug) || moveSlug(name),
    name,
    otherNames: arr(d.otherNames),
    family: (FAMILIES.find((f) => f === d.family) ?? "Footwork") as Family,
    difficulty: Math.min(5, Math.max(1, Number(d.difficulty) || 1)),
    curriculumLevel: str(d.curriculumLevel),
    status: STATUSES.find((s) => s === d.status) ?? "Draft",
    description: str(d.description),
    prerequisites: arr(d.prerequisites),
    leadsInto: arr(d.leadsInto),
    related: arr(d.related),
    variations: arr(d.variations),
    creditedTo: str(d.creditedTo),
    sources: arr(d.sources),
    clip: str(d.clip),
    thumbnail: str(d.thumbnail),
    howTo: arr(d.howTo),
    cues: arr(d.cues),
    mistakes: arr(d.mistakes),
    safety: str(d.safety),
    drills: arr(d.drills),
    history: str(d.history),
  };
}

/** Maps a row of moves.csv (the import format) to a Move. */
export function csvRowToMove(r: Record<string, string>): Move {
  return normalizeMove({
    slug: r.slug,
    name: r.name,
    otherNames: r.other_names,
    family: r.family,
    difficulty: r.difficulty,
    curriculumLevel: r.curriculum_level,
    status: r.status,
    description: r.description,
    prerequisites: r.prerequisites,
    leadsInto: r.leads_into,
    related: r.related_moves,
    variations: r.variations,
    creditedTo: r.credited_to,
    sources: r.sources,
    clip: r.clip,
    thumbnail: r.thumbnail,
    howTo: r.how_to_steps,
    cues: r.cues,
    mistakes: r.common_mistakes,
    safety: r.safety,
    drills: r.drills,
    history: r.history,
  });
}

const CSV_COLUMNS: [string, (m: Move) => string][] = [
  ["slug", (m) => m.slug],
  ["name", (m) => m.name],
  ["other_names", (m) => m.otherNames.join("|")],
  ["family", (m) => m.family],
  ["difficulty", (m) => String(m.difficulty)],
  ["curriculum_level", (m) => m.curriculumLevel],
  ["status", (m) => m.status],
  ["description", (m) => m.description],
  ["prerequisites", (m) => m.prerequisites.join("|")],
  ["leads_into", (m) => m.leadsInto.join("|")],
  ["related_moves", (m) => m.related.join("|")],
  ["variations", (m) => m.variations.join("|")],
  ["credited_to", (m) => m.creditedTo],
  ["sources", (m) => m.sources.join("|")],
  ["clip", (m) => m.clip],
  ["thumbnail", (m) => m.thumbnail],
  ["how_to_steps", (m) => m.howTo.join("|")],
  ["cues", (m) => m.cues.join("|")],
  ["common_mistakes", (m) => m.mistakes.join("|")],
  ["safety", (m) => m.safety],
  ["drills", (m) => m.drills.join("|")],
  ["history", (m) => m.history],
];

/** Writes moves in the same CSV format the import accepts. */
export function movesToCsv(moves: Move[]) {
  const cell = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [CSV_COLUMNS.map(([h]) => h).join(","), ...moves.map((m) => CSV_COLUMNS.map(([, get]) => cell(get(m))).join(","))].join("\n") + "\n";
}
