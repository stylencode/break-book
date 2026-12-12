export const FAMILIES = ["Toprock", "Go-downs", "Footwork", "Freezes", "Power"] as const;
export type Family = (typeof FAMILIES)[number];

export type Move = {
  slug: string;
  name: string;
  otherNames: string[];
  family: Family;
  difficulty: number;
  curriculumLevel: string;
  status: "Draft" | "In review" | "Published";
  description: string;
  prerequisites: string[];
  leadsInto: string[];
  related: string[];
  variations: string[];
  creditedTo: string;
  sources: string[];
  clip: string;
  thumbnail: string;
  howTo: string[];
  cues: string[];
  mistakes: string[];
  safety: string;
  drills: string[];
  history: string;
};

/** The small slice of a move that client components need for lists and search. */
export type MoveSummary = Pick<Move, "slug" | "name" | "otherNames" | "family" | "difficulty" | "description">;

export const familySlug = (f: string) => f.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const moveSlug = familySlug;
