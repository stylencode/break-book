import type { Metadata } from "next";
import Link from "next/link";
import { PlusIcon } from "@/components/icons";
import { NotebookView } from "@/components/NotebookView";
import { PageTitle } from "@/components/PageHeader";
import { getMoves, summarize } from "@/lib/content";
import { NOINDEX } from "@/lib/site";

export const metadata: Metadata = { title: "Notebook", robots: NOINDEX };

export default async function NotebookPage() {
  const moves = (await getMoves()).map(summarize);
  return (
    <>
      <PageTitle action={<Link href="/notebook/new" aria-label="New note" className="grid size-10 place-items-center rounded-full bg-accent text-on-accent"><PlusIcon className="size-5" /></Link>}>
        Notebook
      </PageTitle>
      <NotebookView moves={moves} />
    </>
  );
}
