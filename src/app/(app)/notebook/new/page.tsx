import type { Metadata } from "next";
import { Suspense } from "react";
import { NoteEditor } from "@/components/NoteEditor";
import { getMoves } from "@/lib/content";
import { getArticles } from "@/lib/learn";
import { NOINDEX } from "@/lib/site";

export const metadata: Metadata = { title: "New note", robots: NOINDEX };

export default async function NewNotePage() {
  const [moves, articles] = await Promise.all([getMoves(), getArticles()]);
  return (
    <Suspense>
      <NoteEditor
        moves={moves.map(({ slug, name, family }) => ({ slug, name, family }))}
        articles={articles.map(({ slug, title, type }) => ({ slug, title, type }))}
      />
    </Suspense>
  );
}
