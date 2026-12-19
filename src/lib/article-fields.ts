// Shared by the public site and the admin.
export type Article = {
  slug: string;
  title: string;
  type: "History" | "Concept";
  order: number;
  dek: string;
  moves: string[];
  body: string;
  status?: "Draft" | "In review" | "Published";
};

export const ARTICLE_TYPES: Article["type"][] = ["History", "Concept"];

export function normalizeArticle(d: Record<string, unknown>): Article {
  return {
    slug: String(d.slug ?? ""),
    title: String(d.title ?? d.slug ?? ""),
    type: d.type === "Concept" ? "Concept" : "History",
    order: Number(d.order) || 99,
    dek: String(d.dek ?? ""),
    moves: Array.isArray(d.moves) ? d.moves.map(String) : [],
    body: String(d.body ?? ""),
    status: d.status === "Published" || d.status === "In review" ? d.status : "Draft",
  };
}

/** Where an article lives on the site: /concepts/the-cypher or /history/where-breaking-began. */
export const articlePath = (a: Pick<Article, "slug" | "type">) => `/${a.type === "Concept" ? "concepts" : "history"}/${a.slug}`;
