import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { MoveRow } from "@/components/MoveRow";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AccountButton } from "@/components/AccountButton";
import { ChevronIcon } from "@/components/icons";
import { getMoves, summarize } from "@/lib/content";
import { FAMILIES, familySlug } from "@/lib/types";

const FAMILY_BLURB: Record<string, string> = {
  Toprock: "The standing dance that opens a set",
  "Go-downs": "Getting from standing to the floor",
  Footwork: "Steps on the floor, hands and feet",
  Freezes: "Holds that stop the motion",
  Power: "Spins and continuous rotations",
};

export default async function BrowsePage() {
  const moves = await getMoves();
  const starters = moves.filter((m) => m.difficulty === 1 && m.description).slice(0, 4);
  return (
    <>
      <header className="flex items-center justify-between">
        <Logo />
        <span className="flex items-center gap-1">
          <ThemeToggle />
          <AccountButton />
        </span>
      </header>

      <div className="relative -mx-5 mt-4 h-44 overflow-hidden">
        <Image src="/images/cypher-hero.jpg" alt="Dancers in a cypher" fill priority sizes="448px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <p className="absolute bottom-4 left-5 font-display text-3xl text-white uppercase">
          Look it up.
          <br />
          <span className="bg-accent px-1 text-on-accent">Then drill it.</span>
        </p>
      </div>

      <section className="mt-6" aria-labelledby="families">
        <h2 id="families" className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">Families</h2>
        <ul className="grid gap-2">
          {FAMILIES.map((f) => (
            <li key={f}>
              <Link href={`/family/${familySlug(f)}`} className="flex items-center justify-between rounded-xl border border-line bg-surface p-4 hover:bg-chip">
                <span>
                  <span className="block font-semibold">{f}</span>
                  <span className="text-sm text-muted">{FAMILY_BLURB[f]}</span>
                </span>
                <span className="flex items-center gap-2 text-sm text-muted">
                  {moves.filter((m) => m.family === f).length}
                  <ChevronIcon className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8" aria-labelledby="learn">
        <h2 id="learn" className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">Learn</h2>
        <div className="grid grid-cols-2 gap-2">
          <Link href="/learn#history" className="rounded-xl bg-ink p-4 text-bg hover:opacity-90">
            <span className="block font-display text-2xl uppercase">History</span>
            <span className="text-sm opacity-80">Bronx to the Olympics</span>
          </Link>
          <Link href="/learn#concepts" className="rounded-xl bg-accent p-4 text-on-accent hover:opacity-90">
            <span className="block font-display text-2xl uppercase">Concepts</span>
            <span className="text-sm opacity-80">Cypher, flow, stacks…</span>
          </Link>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="start">
        <h2 id="start" className="mb-3 text-sm font-bold tracking-wide text-muted uppercase">Start here</h2>
        <ul className="grid gap-2">
          {starters.map((m) => (
            <li key={m.slug}><MoveRow move={summarize(m)} /></li>
          ))}
        </ul>
      </section>
    </>
  );
}
