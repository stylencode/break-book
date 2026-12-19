import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FamilyList } from "@/components/FamilyList";
import { TopNav } from "@/components/PageHeader";
import { getFamily, summarize } from "@/lib/content";
import { absolute, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { FAMILIES, FAMILY_INFO, familySlug } from "@/lib/types";

export function generateStaticParams() {
  return FAMILIES.map((f) => ({ family: familySlug(f) }));
}

export async function generateMetadata({ params }: PageProps<"/family/[family]">): Promise<Metadata> {
  const data = await getFamily((await params).family);
  if (!data) return { title: "Family" };
  return pageMeta({
    title: `${familyTitle(data.family)} in breaking: every move, step by step`,
    socialTitle: familyTitle(data.family),
    description: FAMILY_INFO[data.family],
    path: `/family/${familySlug(data.family)}`,
  });
}

export default async function FamilyPage({ params }: PageProps<"/family/[family]">) {
  const data = await getFamily((await params).family);
  if (!data) notFound();
  return (
    <>
      <JsonLd
        data={[
          {
            "@type": "CollectionPage",
            name: familyTitle(data.family),
            description: FAMILY_INFO[data.family],
            url: absolute(`/family/${familySlug(data.family)}`),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: data.moves.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, url: absolute(`/moves/${m.slug}`) })),
            },
          },
          breadcrumbs([[familyTitle(data.family), `/family/${familySlug(data.family)}`]]),
        ]}
      />
      <TopNav back={{ href: "/bb", label: "Browse" }} />
      <header className="mt-2 mb-6">
        <h1 className="font-display text-[44px] leading-[1] tracking-[1px] uppercase">{familyTitle(data.family)}</h1>
        <p className="mt-2 text-base leading-[22px] text-muted">{FAMILY_INFO[data.family]}</p>
      </header>
      <FamilyList moves={data.moves.map(summarize)} />
    </>
  );
}

const familyTitle = (f: string) => (f === "Power" ? "Power moves" : f);
