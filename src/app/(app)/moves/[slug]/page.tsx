import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Chip } from "@/components/Chip";
import { levelName } from "@/components/Difficulty";
import { AlertIcon, EditIcon, LinkIcon } from "@/components/icons";
import { MoveNotes } from "@/components/MoveNotes";
import { MoveRow } from "@/components/MoveRow";
import { SectionTitle, TopNav } from "@/components/PageHeader";
import { SaveButton } from "@/components/SaveButton";
import { findByName, getMove, getMoves, isIndexable, moveDescription, summarize } from "@/lib/content";
import { absolute, breadcrumbs, JsonLd, pageMeta } from "@/lib/seo";
import { NOINDEX, SITE_NAME } from "@/lib/site";
import { familySlug } from "@/lib/types";

export async function generateStaticParams() {
  const slugs = (await getMoves()).map((m) => ({ slug: m.slug }));
  // Cache Components needs at least one path; an unknown one renders the 404 page.
  return slugs.length ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/moves/[slug]">): Promise<Metadata> {
  const move = await getMove((await params).slug);
  if (!move) return { title: "Move" };
  const meta = pageMeta({
    title: move.howTo.length > 0 ? `${move.name}: how to do it, step by step` : `${move.name} (breaking move)`,
    socialTitle: move.name,
    description: moveDescription(move),
    path: `/moves/${move.slug}`,
    type: "article",
  });
  return isIndexable(move) ? meta : { ...meta, robots: NOINDEX };
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </section>
  );
}

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="flex flex-col gap-3">
    {items.map((i) => (
      <li key={i} className="flex gap-2.5 text-[15px] leading-[22px]">
        <span aria-hidden className="font-bold text-muted">•</span>
        <span>{i}</span>
      </li>
    ))}
  </ul>
);

async function resolve(names: string[]) {
  return Promise.all(names.map(async (name) => ({ name, move: await findByName(name) })));
}

/** Names joined with commas, each linked when the move exists. */
async function NameList({ names }: { names: string[] }) {
  const found = await resolve(names);
  return (
    <>
      {found.map(({ name, move }, i) => (
        <span key={name}>
          {i > 0 && ", "}
          {move ? <Link href={`/moves/${move.slug}`} className="hover:underline">{move.name}</Link> : name}
        </span>
      ))}
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 border-b border-line py-2.5 text-sm">
      <dt className="w-[110px] shrink-0 text-muted">{label}</dt>
      <dd className="flex-1 font-semibold">{children}</dd>
    </div>
  );
}

export default async function MovePage({ params }: PageProps<"/moves/[slug]">) {
  const move = await getMove((await params).slug);
  if (!move) notFound();
  const family = `/family/${familySlug(move.family)}`;
  const variations = await resolve(move.variations);
  const related = (await resolve(move.related)).flatMap((r) => (r.move ? [summarize(r.move)] : []));
  const sources = move.sources.map((s) => {
    if (!s.startsWith("http")) return { label: s };
    const url = new URL(s);
    return { href: s, label: url.hostname.replace("www.", "") + decodeURIComponent(url.pathname) };
  });

  const path = `/moves/${move.slug}`;
  const structured = [
    {
      "@type": "Article",
      headline: move.name,
      ...(move.otherNames.length > 0 && { alternativeHeadline: move.otherNames.join(", ") }),
      description: moveDescription(move),
      url: absolute(path),
      mainEntityOfPage: absolute(path),
      about: { "@type": "Thing", name: `${move.name} (breaking move)` },
      articleSection: move.family,
      publisher: { "@type": "Organization", name: SITE_NAME, url: absolute("/") },
      ...(move.updatedAt && { dateModified: move.updatedAt }),
      ...(move.thumbnail && { image: move.thumbnail }),
    },
    breadcrumbs([[move.family, family], [move.name, path]]),
  ];

  return (
    <article>
      <JsonLd data={structured} />
      <TopNav
        back={{ href: family, label: move.family }}
        actions={
          <>
            <Link href={`/notebook/new?tag=${move.slug}`} aria-label={`Write a note about ${move.name}`}><EditIcon className="size-[22px]" /></Link>
            <SaveButton slug={move.slug} name={move.name} />
          </>
        }
      />

      <div className="relative -mx-6 h-60 overflow-hidden bg-ink md:mx-0 md:h-[440px] md:rounded-2xl standalone:-mx-6 standalone:h-60 standalone:rounded-none">
        {move.clip ? (
          <video src={move.clip} poster={move.thumbnail || undefined} autoPlay loop muted playsInline className="size-full object-cover" />
        ) : (
          <Image src={move.thumbnail || "/images/cypher-hero.jpg"} unoptimized={Boolean(move.thumbnail)} alt="" fill priority sizes="(min-width: 768px) 976px, 448px" className="object-cover opacity-80 grayscale" />
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
          {move.clip ? "Looping clip" : "Clip coming soon"}
        </span>
      </div>

      <div className="flex flex-col gap-7 pt-6">
        <header className="flex flex-col gap-2.5">
          <h1 className="font-display text-5xl leading-[52px] tracking-[1px] uppercase">{move.name}</h1>
          {move.otherNames.length > 0 && <p className="text-sm text-muted">Also called: {move.otherNames.join(", ")}</p>}
          <div className="flex flex-wrap gap-2">
            <Chip href={family}>{move.family}</Chip>
            <Chip tone="accent">{levelName(move.difficulty)}</Chip>
            {move.curriculumLevel && <Chip>{move.curriculumLevel}</Chip>}
          </div>
        </header>

        {move.description && <p className="text-base leading-[25px]">{move.description}</p>}

        <Section title="Quick facts">
          <dl>
            <Fact label="Family"><Link href={family} className="hover:underline">{move.family}</Link></Fact>
            <Fact label="Difficulty">{levelName(move.difficulty)}</Fact>
            {move.creditedTo && <Fact label="Credited to">{move.creditedTo}</Fact>}
            {move.prerequisites.length > 0 && <Fact label="Prerequisites"><NameList names={move.prerequisites} /></Fact>}
            {move.leadsInto.length > 0 && <Fact label="Leads into"><NameList names={move.leadsInto} /></Fact>}
          </dl>
        </Section>

        {move.howTo.length > 0 && (
          <Section title="How to">
            <ol className="flex flex-col gap-3">
              {move.howTo.map((step, i) => (
                <li key={step} className="flex gap-3 text-[15px] leading-[22px]">
                  <span aria-hidden className="grid size-[26px] shrink-0 place-items-center rounded-full bg-accent text-[13px] font-bold text-on-accent">{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </Section>
        )}
        {move.cues.length > 0 && <Section title="Key cues"><Bullets items={move.cues} /></Section>}
        {move.mistakes.length > 0 && <Section title="Common mistakes"><Bullets items={move.mistakes} /></Section>}
        {move.safety && (
          <aside className="flex gap-3 rounded-[14px] border-l-4 border-accent bg-chip p-4 text-sm leading-[21px]">
            <AlertIcon className="size-5 shrink-0" />
            <p>Safety: {move.safety}</p>
          </aside>
        )}
        {variations.length > 0 && (
          <Section title="Variations">
            <div className="flex flex-wrap gap-2">
              {variations.map((v) => <Chip key={v.name} href={v.move ? `/moves/${v.move.slug}` : undefined}>{v.name}</Chip>)}
            </div>
          </Section>
        )}
        {move.drills.length > 0 && <Section title="Drills"><Bullets items={move.drills} /></Section>}
        {move.history && (
          <Section title="History & origin">
            <p className="text-[15px] leading-[23px]">{move.history}</p>
          </Section>
        )}
        <Section title="Your notes">
          <MoveNotes slug={move.slug} name={move.name} />
        </Section>
        {sources.length > 0 && (
          <Section title="References">
            <ul className="flex flex-col gap-3">
              {sources.map((s) => (
                <li key={s.label} className="flex items-center gap-2.5 text-sm leading-5 text-muted">
                  <LinkIcon className="size-[18px] shrink-0" />
                  {s.href ? <a href={s.href} target="_blank" rel="noreferrer" className="break-all underline underline-offset-2 hover:text-ink">{s.label}</a> : <span>{s.label}</span>}
                </li>
              ))}
            </ul>
          </Section>
        )}
        {related.length > 0 && (
          <Section title="Related moves">
            <div>{related.map((m) => <MoveRow key={m.slug} move={m} />)}</div>
          </Section>
        )}
      </div>
    </article>
  );
}
