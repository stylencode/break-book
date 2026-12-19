import type { Metadata } from "next";
import { ArticleList } from "@/components/ArticleList";
import { ListLabel, TopNav } from "@/components/PageHeader";
import { getArticles } from "@/lib/learn";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Breaking concepts: the cypher, flow, musicality and more", socialTitle: "Concepts", description: "The ideas that hold breaking together, like the cypher, flow and musicality.", path: "/concepts" });

export default async function ConceptsPage() {
  const concepts = await getArticles("Concept");
  return (
    <>
      <TopNav back={{ href: "/bb", label: "Browse" }} />
      <header className="mt-2 mb-6">
        <h1 className="font-display text-[44px] leading-none tracking-[1px] uppercase">Concepts</h1>
        <p className="mt-2 text-base leading-[22px] text-muted">The ideas that hold breaking together.</p>
      </header>

      <section aria-label="Ideas">
        <ListLabel>Ideas</ListLabel>
        <ArticleList articles={concepts} empty="No concepts published yet." />
      </section>
    </>
  );
}
