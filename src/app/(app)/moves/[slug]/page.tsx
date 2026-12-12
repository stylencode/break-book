import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Difficulty } from "@/components/Difficulty";
import { PageHeader } from "@/components/PageHeader";
import { SaveButton } from "@/components/SaveButton";
import { findByName, getMove, getMoves } from "@/lib/content";
import { familySlug } from "@/lib/types";

export async function generateStaticParams() {
  const slugs = (await getMoves()).map((m) => ({ slug: m.slug }));
  // Cache Components needs at least one path; an unknown one renders the 404 page.
  return slugs.length ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/moves/[slug]">): Promise<Metadata> {
  const move = await getMove((await params).slug);
  if (!move) return { title: "Move" };
  return { title: move.name, description: move.description || `${move.name}, a ${move.family.toLowerCase()} move in breaking.` };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-sm font-bold tracking-wide text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

async function MoveLinks({ names }: { names: string[] }) {
  const found = await Promise.all(names.map(async (n) => ({ name: n, move: await findByName(n) })));
  return (
    <ul className="flex flex-wrap gap-2">
      {found.map(({ name, move }) => (
        <li key={name}>
          {move ? (
            <Link href={`/moves/${move.slug}`} className="inline-block rounded-full bg-chip px-3 py-1 text-sm font-medium hover:bg-accent hover:text-on-accent">{name}</Link>
          ) : (
            <span className="inline-block rounded-full border border-line px-3 py-1 text-sm text-muted">{name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

const Bullets = ({ items, ordered }: { items: string[]; ordered?: boolean }) => {
  const Tag = ordered ? "ol" : "ul";
  return <Tag className={`grid gap-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}>{items.map((i) => <li key={i}>{i}</li>)}</Tag>;
};

export default async function MovePage({ params }: PageProps<"/moves/[slug]">) {
  const move = await getMove((await params).slug);
  if (!move) notFound();
  const sourceLinks = move.sources.map((s) => (s.startsWith("http") ? { href: s, label: new URL(s).hostname.replace("www.", "") + new URL(s).pathname } : { label: s }));

  return (
    <article>
      <PageHeader title={move.name} back={{ href: `/family/${familySlug(move.family)}`, label: move.family }} />
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
        <Link href={`/family/${familySlug(move.family)}`} className="rounded-full bg-chip px-3 py-1 font-medium text-ink">{move.family}</Link>
        <Difficulty level={move.difficulty} />
        {move.otherNames.length > 0 && <span>Also: {move.otherNames.join(", ")}</span>}
      </div>

      <div className="mt-4 grid aspect-video place-items-center rounded-2xl bg-chip text-sm text-muted">
        {move.clip ? <video src={move.clip} autoPlay loop muted playsInline className="size-full rounded-2xl object-cover" /> : "Clip coming soon"}
      </div>

      {move.description && <p className="mt-4 text-lg leading-snug">{move.description}</p>}
      <div className="mt-4"><SaveButton slug={move.slug} /></div>

      {move.howTo.length > 0 && <Section title="How to"><Bullets items={move.howTo} ordered /></Section>}
      {move.cues.length > 0 && <Section title="Cues"><Bullets items={move.cues} /></Section>}
      {move.mistakes.length > 0 && <Section title="Common mistakes"><Bullets items={move.mistakes} /></Section>}
      {move.safety && <Section title="Safety"><p>{move.safety}</p></Section>}
      {move.drills.length > 0 && <Section title="Drills"><Bullets items={move.drills} /></Section>}
      {move.variations.length > 0 && <Section title="Variations"><MoveLinks names={move.variations} /></Section>}
      {move.prerequisites.length > 0 && <Section title="Learn first"><MoveLinks names={move.prerequisites} /></Section>}
      {move.leadsInto.length > 0 && <Section title="Leads into"><MoveLinks names={move.leadsInto} /></Section>}
      {move.related.length > 0 && <Section title="Related"><MoveLinks names={move.related} /></Section>}
      {(move.history || move.creditedTo) && (
        <Section title="History">
          {move.creditedTo && <p className="mb-2"><span className="font-semibold">Credited to:</span> {move.creditedTo}</p>}
          {move.history && <p>{move.history}</p>}
        </Section>
      )}
      {sourceLinks.length > 0 && (
        <Section title="Sources">
          <ul className="grid gap-1 text-sm">
            {sourceLinks.map((s) => (
              <li key={s.label}>{s.href ? <a href={s.href} className="underline decoration-accent decoration-2 underline-offset-2" target="_blank" rel="noreferrer">{s.label}</a> : s.label}</li>
            ))}
          </ul>
        </Section>
      )}
    </article>
  );
}
