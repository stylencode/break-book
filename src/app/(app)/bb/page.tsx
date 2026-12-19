import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AccountButton } from "@/components/AccountButton";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchIcon } from "@/components/icons";
import { getMoveOfTheDay, getMoves } from "@/lib/content";
import { getArticles } from "@/lib/learn";
import { pageMeta } from "@/lib/seo";
import { FAMILIES, familySlug } from "@/lib/types";

export const metadata: Metadata = pageMeta({
  title: "Browse breaking moves",
  description: "Every breaking move by family, from toprock and go-downs to footwork, freezes and power, plus the history and concepts behind the dance.",
  path: "/bb",
});

export default async function HomePage() {
  const [moves, motd, history, concepts] = await Promise.all([getMoves(), getMoveOfTheDay(), getArticles("History"), getArticles("Concept")]);
  const contents = [
    ...FAMILIES.map((f) => ({ name: f, href: `/family/${familySlug(f)}`, count: plural(moves.filter((m) => m.family === f).length, "move") })),
    { name: "History", href: "/history", count: plural(history.length, "story", "stories") },
    { name: "Concepts", href: "/concepts", count: plural(concepts.length, "idea") },
  ];

  return (
    <>
      <section className="relative -mx-6 -mt-4 h-[300px] overflow-hidden text-white md:mx-0 md:mt-2 md:h-[380px] md:rounded-2xl standalone:-mx-6 standalone:-mt-4 standalone:h-[300px] standalone:rounded-none">
        <Image src="/images/cypher-hero.jpg" alt="Black and white photo of a b-boy freezing in a cypher" fill priority sizes="(min-width: 768px) 976px, 448px" className="object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent via-35% to-black/75" />
        <header className="absolute inset-x-6 top-4 flex items-center justify-between md:hidden standalone:flex [&_button]:text-white">
          <Logo />
          <span className="flex items-center gap-1">
            <ThemeToggle />
            <AccountButton />
          </span>
        </header>
        {motd && (
          <Link href={`/moves/${motd.slug}`} className="absolute inset-x-6 bottom-5 block">
            <span className="text-xs font-extrabold tracking-widest text-accent uppercase">Move of the day · {motd.family}</span>
            <span className="mt-1 block font-display text-5xl leading-none uppercase">{motd.name}</span>
            <span className="mt-1.5 line-clamp-2 block text-sm text-white/85">{motd.description}</span>
          </Link>
        )}
      </section>

      <Link href="/search" className="mt-4 flex h-12 items-center gap-2.5 rounded-xl bg-field px-3.5 text-muted dark:bg-chip ring-line hover:ring-2">
        <SearchIcon className="size-5" />
        Search {moves.length} moves, concepts, history
      </Link>

      <nav aria-labelledby="contents" className="mt-5">
        <h2 id="contents" className="text-xs font-extrabold tracking-widest text-muted uppercase">Contents</h2>
        <ol>
          {contents.map((c, i) => (
            <li key={c.name}>
              <Link href={c.href} className="group flex items-baseline gap-3.5 border-b border-line py-2.5">
                <span className="w-6 font-display text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-display text-[28px] leading-none uppercase decoration-accent decoration-4 group-hover:underline">{c.name}</span>
                <span className="text-xs text-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
