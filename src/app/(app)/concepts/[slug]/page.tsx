import { ArticleView, articleMetadata, articleParams } from "@/components/ArticleView";

export function generateStaticParams() {
  return articleParams("Concept");
}

export async function generateMetadata({ params }: PageProps<"/concepts/[slug]">) {
  return articleMetadata("Concept", (await params).slug);
}

export default async function ConceptArticlePage({ params }: PageProps<"/concepts/[slug]">) {
  return <ArticleView type="Concept" slug={(await params).slug} />;
}
