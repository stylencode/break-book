import type { Metadata } from "next";
import { PageTitle } from "@/components/PageHeader";
import { SavedView } from "@/components/SavedView";
import { getMoves, summarize } from "@/lib/content";
import { getArticles } from "@/lib/learn";

export const metadata: Metadata = { title: "Saved" };

export default async function SavedPage() {
  const [moves, articles] = await Promise.all([getMoves(), getArticles()]);
  return (
    <>
      <PageTitle>Saved</PageTitle>
      <SavedView moves={moves.map(summarize)} articles={articles.map(({ slug, title, type, dek }) => ({ slug, title, type, dek }))} />
    </>
  );
}
