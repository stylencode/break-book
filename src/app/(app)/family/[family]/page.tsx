import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoveRow } from "@/components/MoveRow";
import { PageHeader } from "@/components/PageHeader";
import { getFamily, summarize } from "@/lib/content";
import { FAMILIES, familySlug } from "@/lib/types";

export function generateStaticParams() {
  return FAMILIES.map((f) => ({ family: familySlug(f) }));
}

export async function generateMetadata({ params }: PageProps<"/family/[family]">): Promise<Metadata> {
  const data = await getFamily((await params).family);
  return { title: data?.family ?? "Family" };
}

export default async function FamilyPage({ params }: PageProps<"/family/[family]">) {
  const data = await getFamily((await params).family);
  if (!data) notFound();
  return (
    <>
      <PageHeader title={data.family} back={{ href: "/", label: "Browse" }} />
      <p className="mb-4 text-sm text-muted">{data.moves.length} moves, easiest first</p>
      <ul className="grid gap-2">
        {data.moves.map((m) => (
          <li key={m.slug}><MoveRow move={summarize(m)} /></li>
        ))}
      </ul>
    </>
  );
}
