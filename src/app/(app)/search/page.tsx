import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SearchView } from "@/components/SearchView";
import { getMoves, summarize } from "@/lib/content";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  const moves = (await getMoves()).map(summarize);
  return (
    <>
      <PageHeader title="Search" />
      <SearchView moves={moves} />
    </>
  );
}
