import { ArticleView, articleMetadata, articleParams } from "@/components/ArticleView";

export function generateStaticParams() {
  return articleParams("History");
}

export async function generateMetadata({ params }: PageProps<"/history/[slug]">) {
  return articleMetadata("History", (await params).slug);
}

export default async function HistoryArticlePage({ params }: PageProps<"/history/[slug]">) {
  return <ArticleView type="History" slug={(await params).slug} />;
}
