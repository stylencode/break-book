import { loadMovesFromCsv } from "@/lib/content";
import { loadArticlesFromFiles } from "@/lib/learn";
import { ImportPanel } from "@/components/admin/ImportPanel";

export default async function ImportPage() {
  const [moves, articles] = await Promise.all([loadMovesFromCsv(), loadArticlesFromFiles()]);
  return <ImportPanel starterMoves={moves} starterArticles={articles.map((a) => ({ ...a, status: "Draft" as const }))} />;
}
