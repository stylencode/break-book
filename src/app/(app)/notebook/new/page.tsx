import type { Metadata } from "next";
import { Suspense } from "react";
import { NoteEditor } from "@/components/NoteEditor";
import { getMoves } from "@/lib/content";
import { getArticles } from "@/lib/learn";

export const metadata: Metadata = { title: "New note" };

export default async function NewNotePage() {
  const [moves, articles] = await Promise.all([getMoves(), getArticles()]);
  return (
    <Suspense>
      <NoteEditor
        moves={moves.map(({ slug, name, family }) => ({ slug, name, family }))}
        articles={articles.map(({ slug, title }) => ({ slug, title }))}
      />
    </Suspense>
  );
}
