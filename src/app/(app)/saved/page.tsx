import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SavedView } from "@/components/SavedView";
import { getMoves, summarize } from "@/lib/content";

export const metadata: Metadata = { title: "Saved" };

export default async function SavedPage() {
  const moves = (await getMoves()).map(summarize);
  return (
    <>
      <PageHeader title="Saved" />
      <SavedView moves={moves} />
    </>
  );
}
