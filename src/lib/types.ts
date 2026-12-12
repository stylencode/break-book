export const FAMILIES = ["Toprock", "Go-downs", "Footwork", "Freezes", "Power"] as const;
export type Family = (typeof FAMILIES)[number];

/** One-line description of each family, shown on its page. */
export const FAMILY_INFO: Record<Family, string> = {
  Toprock: "Upright steps danced before going to the floor. They open a set and show your style and timing.",
  "Go-downs": "The ways you get from standing to the floor, ideally on the beat and without breaking flow.",
  Footwork: "Floor work on hands and feet: steps, sweeps and patterns that circle the body.",
  Freezes: "Stopping in a held pose, usually to hit an accent in the music or end a set.",
  Power: "Continuous, momentum-driven spins and rotations. Build strength and foundation in freezes and footwork first.",
};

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
export type MoveSummary = Pick<Move, "slug" | "name" | "otherNames" | "family" | "difficulty" | "description" | "thumbnail">;

export const familySlug = (f: string) => f.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const moveSlug = familySlug;
