import type { Metadata } from "next";
import { NotebookView } from "@/components/NotebookView";
import { PageHeader } from "@/components/PageHeader";
import { getMoves, summarize } from "@/lib/content";

export const metadata: Metadata = { title: "Notebook" };

export default async function NotebookPage() {
  const moves = (await getMoves()).map(summarize);
  return (
    <>
      <PageHeader title="Notebook" />
      <NotebookView moves={moves} />
    </>
  );
}
