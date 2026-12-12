import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FamilyList } from "@/components/FamilyList";
import { TopNav } from "@/components/PageHeader";
import { getFamily, summarize } from "@/lib/content";
import { FAMILIES, FAMILY_INFO, familySlug } from "@/lib/types";

export function generateStaticParams() {
  return FAMILIES.map((f) => ({ family: familySlug(f) }));
}

export async function generateMetadata({ params }: PageProps<"/family/[family]">): Promise<Metadata> {
  const data = await getFamily((await params).family);
  return { title: data?.family ?? "Family", description: data ? FAMILY_INFO[data.family] : undefined };
}

export default async function FamilyPage({ params }: PageProps<"/family/[family]">) {
  const data = await getFamily((await params).family);
  if (!data) notFound();
  return (
    <>
      <TopNav back={{ href: "/browse", label: "Browse" }} />
      <header className="mt-2 mb-6">
        <h1 className="font-display text-[44px] leading-[1] tracking-[1px] uppercase">{data.family === "Power" ? "Power moves" : data.family}</h1>
        <p className="mt-2 text-base leading-[22px] text-muted">{FAMILY_INFO[data.family]}</p>
      </header>
      <FamilyList moves={data.moves.map(summarize)} />
    </>
  );
}
