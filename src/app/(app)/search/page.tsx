import type { Metadata } from "next";
import { PageTitle } from "@/components/PageHeader";
import { SearchView } from "@/components/SearchView";
import { getMoves, summarize } from "@/lib/content";
import { getArticles } from "@/lib/learn";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  const [moves, articles] = await Promise.all([getMoves(), getArticles()]);
  return (
    <>
      <PageTitle>Search</PageTitle>
      <SearchView moves={moves.map(summarize)} articles={articles.map(({ slug, title, type, dek }) => ({ slug, title, type, dek }))} />
    </>
  );
}
