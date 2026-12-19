import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { AtIcon, CardsIcon, ClockIcon, MoonIcon, PersonIcon, SearchIcon } from "@/components/icons";
import { InstallButton, InstallSteps, OpenInstalledApp } from "@/components/welcome/Install";
import { HomeScreen, MoveScreen, NotebookScreen, Phone, ReviewScreen, TimelineScreen } from "@/components/welcome/Phones";
import { articlePath } from "@/lib/article-fields";
import { getMove, getMoveOfTheDay, getMoves, isIndexable } from "@/lib/content";
import { getArticles, getTimeline } from "@/lib/learn";
import { absolute, JsonLd } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { FAMILIES, FAMILY_INFO, familySlug } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: "BreakBook · The breaking reference in your pocket" },
  description: "Look up any breaking move, from toprock to power. How-to steps, cues, history and concepts. Free, and installs straight from your browser.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "BreakBook · The breaking reference in your pocket",
    description: "Look up any breaking move, from toprock to power. How-to steps, cues, history and concepts.",
    url: "/",
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
};

export default async function WelcomePage() {
  const [moves, motd, history, concepts, timeline, windmill] = await Promise.all([
    getMoves(),
    getMoveOfTheDay(),
    getArticles("History"),
    getArticles("Concept"),
    getTimeline(),
    getMove("windmill"),
  ]);
  const star = windmill ?? motd ?? moves[0];
  const count = (f: string) => moves.filter((m) => m.family === f).length;
  const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const contents = [
    ...FAMILIES.map((f) => ({ name: f, count: plural(count(f), "move") })),
    { name: "History", count: plural(history.length, "story", "stories") },
    { name: "Concepts", count: plural(concepts.length, "idea") },
  ];

  // Every family with its moves, as plain links, so visitors and search
  // engines reach each move page in one step from the home page.
  const index = FAMILIES.map((f) => ({
    family: f,
    moves: moves.filter((m) => m.family === f && isIndexable(m)).sort((a, b) => a.difficulty - b.difficulty || a.name.localeCompare(b.name)),
  }));

  return (
    <div className="dark min-h-screen overflow-x-hidden bg-[#0a0a0a] text-white">
      <OpenInstalledApp />
      <JsonLd
        data={{
          "@type": "WebSite",
          name: SITE_NAME,
          url: absolute("/"),
          description: "A breaking reference: moves, concepts, how-tos and history.",
        }}
      />
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/80 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/" aria-label="BreakBook"><Logo /></Link>
          <nav className="flex items-center gap-1 sm:gap-3">
            <a href="#moves" className="hidden px-3 py-2 text-sm font-semibold text-white/70 hover:text-accent sm:block">Moves</a>
            <a href="#features" className="hidden px-3 py-2 text-sm font-semibold text-white/70 hover:text-accent sm:block">Features</a>
            <a href="#install" className="hidden px-3 py-2 text-sm font-semibold text-white/70 hover:text-accent sm:block">Install</a>
            <Link href="/bb" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition hover:bg-accent">Open app</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <Image src="/images/cypher-hero.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover object-[50%_35%] opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0a0a0a]/40 via-[#0a0a0a]/70 to-[#0a0a0a]" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-12 pb-20 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div className="min-w-0 text-center md:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-black/50 px-3 py-1 text-xs font-bold text-accent">
              <span className="size-1.5 animate-pulse rounded-full bg-accent" /> Free · No app store needed
            </span>
            <h1 className="mt-5 font-display text-[3.4rem] leading-[0.95] uppercase sm:text-7xl lg:text-8xl">
              Look it up.
              <br />
              <span className="mt-2 inline-block -rotate-2 bg-accent px-3 text-black">Then drill it.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-lg text-lg leading-relaxed text-white/75 md:mx-0">
              BreakBook is the breaking reference in your pocket. {moves.length} moves from toprock to power, each broken down into steps,
              cues and the mistakes to avoid, plus the history and ideas behind the dance.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
              <InstallButton className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-4 font-display text-xl tracking-wide text-black uppercase shadow-[0_0_40px_-8px] shadow-accent/70 transition hover:-translate-y-0.5 active:scale-[0.98]" />
              <Link href="/bb" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 font-display text-xl tracking-wide uppercase transition hover:-translate-y-0.5 hover:border-accent hover:text-accent">
                Try it in the browser →
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-white/60 md:justify-start">
              {["iPhone, Android & computer", "Light and dark", "No account needed to browse"].map((t) => (
                <span key={t} className="flex items-center gap-1.5"><span className="text-accent">✓</span> {t}</span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto flex h-[540px] w-full max-w-[460px] items-center justify-center">
            <Phone className="absolute top-12 -left-4 hidden scale-[0.86] -rotate-[10deg] opacity-70 sm:block"><TimelineScreen timeline={timeline} /></Phone>
            <Phone className="absolute top-12 -right-4 hidden scale-[0.86] rotate-[10deg] opacity-70 sm:block"><MoveScreen move={star} /></Phone>
            <Phone className="relative z-10"><HomeScreen motd={motd} contents={contents} /></Phone>
            <div className="absolute right-0 bottom-20 z-20 rotate-3 rounded-2xl bg-accent px-4 py-3 text-black shadow-xl sm:right-2">
              <p className="text-[10px] font-bold tracking-wider uppercase opacity-60">Saved for review</p>
              <p className="font-display text-lg leading-tight uppercase">{star.name} ✓</p>
            </div>
            <div className="absolute top-20 left-0 z-20 -rotate-3 rounded-2xl border border-white/10 bg-[#18181b] px-4 py-3 shadow-xl sm:left-2">
              <p className="text-[10px] font-bold tracking-wider text-white/50 uppercase">Move of the day</p>
              <p className="font-display text-lg leading-tight uppercase">{motd?.name ?? star.name} 🔥</p>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="mx-auto flex max-w-6xl flex-wrap justify-around gap-y-8 px-5 py-16">
        {[
          [String(moves.length), "moves broken down"],
          [String(FAMILIES.length), "families, toprock to power"],
          [String(timeline.length), "moments in the timeline"],
          [String(concepts.length), "core concepts"],
        ].filter(([n]) => n !== "0").map(([n, l]) => (
          <div key={l} className="w-1/2 text-center md:w-auto md:min-w-48">
            <p className="font-display text-6xl leading-none text-accent">{n}</p>
            <p className="mt-2 text-xs font-bold tracking-widest text-white/60 uppercase">{l}</p>
          </div>
        ))}
      </section>

      {/* Move index */}
      <section id="moves" aria-labelledby="moves-title" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold tracking-[0.25em] text-accent uppercase">Browse the moves</p>
          <h2 id="moves-title" className="mt-3 font-display text-5xl leading-none uppercase sm:text-6xl">Pick a move, learn it</h2>
          <p className="mt-4 text-white/65">Every move has steps, cues, common mistakes and where it came from. Free to read, no account needed.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {index.map(({ family, moves: list }) => (
            <div key={family} className="rounded-3xl border border-white/10 bg-[#141414] p-6">
              <h3 className="font-display text-3xl leading-none uppercase">
                <Link href={`/family/${familySlug(family)}`} className="decoration-accent decoration-4 underline-offset-4 hover:underline">{family}</Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{FAMILY_INFO[family]}</p>
              <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 text-sm">
                {list.map((m) => (
                  <li key={m.slug}><Link href={`/moves/${m.slug}`} className="font-semibold text-white/85 hover:text-accent">{m.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div className="rounded-3xl border border-white/10 bg-[#141414] p-6">
            <h3 className="font-display text-3xl leading-none uppercase">
              <Link href="/concepts" className="decoration-accent decoration-4 underline-offset-4 hover:underline">Concepts</Link>
              <span className="text-white/30"> & </span>
              <Link href="/history" className="decoration-accent decoration-4 underline-offset-4 hover:underline">History</Link>
            </h3>
            <ul className="mt-4 grid gap-1.5 text-sm">
              {[...concepts, ...history].map((a) => (
                <li key={a.slug}><Link href={articlePath(a)} className="font-semibold text-white/85 hover:text-accent">{a.title}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold tracking-[0.25em] text-accent uppercase">What&apos;s inside</p>
          <h2 className="mt-3 font-display text-5xl leading-none uppercase sm:text-6xl">Every move. Every story.</h2>
          <p className="mt-4 text-white/65">A reference, not a feed. Look up what you saw in the cypher, learn where it came from, and get back to the floor.</p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Feature n="01" icon={<PersonIcon className="size-5" />} title="Every move, broken down">
            How-to steps, quick cues, common mistakes, safety notes and drills for each move, with animated clips to watch the shape.
          </Feature>
          <Feature n="02" icon={<span className="font-display text-sm">5</span>} title="Five families">
            {FAMILIES.join(", ")}. Browse by family and difficulty, and follow what to learn first and what a move leads into.
          </Feature>
          <Feature n="03" icon={<ClockIcon className="size-5" />} title="History & credits">
            From the Bronx in the &apos;70s to the Olympics. Read the stories, walk the timeline, and see who&apos;s credited with each move.
          </Feature>
          <Feature n="04" icon={<span className="font-display text-sm">∞</span>} title="Concepts">
            The ideas that hold the dance together: the cypher, musicality, flow, battle rocking and more, in plain words.
          </Feature>
          <Feature n="05" icon={<SearchIcon className="size-5" />} title="Search it all">
            Heard a name in the circle? Search moves, other names, concepts and history from one box.
          </Feature>
          <Feature n="06" icon={<CardsIcon className="size-5" />} title="Save & review">
            Save the moves you&apos;re working on, then flip through them as review cards before practice.
          </Feature>
          <Feature n="07" icon={<AtIcon className="size-5" />} title="Notebook">
            Jot down session notes and type @ to tag a move. Your notes show up right on that move&apos;s page.
          </Feature>
          <Feature n="08" icon={<MoonIcon className="size-5" />} title="Light or dark">
            Dark for the practice room, light for daylight. BreakBook follows your phone or your pick.
          </Feature>
          <Feature n="09" icon={<span className="font-display text-sm">↓</span>} title="Feels like an app">
            Install it to your home screen and it opens full screen, no app store or big download.
          </Feature>
        </div>
      </section>

      {/* Showcase */}
      <section className="border-t border-white/10 bg-gradient-to-b from-[#111] to-[#0a0a0a] py-20">
        <div className="mx-auto max-w-6xl space-y-24 px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-extrabold tracking-[0.25em] text-accent uppercase">Take a peek</p>
            <h2 className="mt-3 font-display text-5xl leading-none uppercase sm:text-6xl">From the cypher to the floor</h2>
          </div>
          <Showcase step="01 · Look it up" title={`Learn the ${star.name}`} phone={<MoveScreen move={star} />} points={[
            "Steps in order, numbered, so you know where to start.",
            "Cues you can remember mid-set, and the mistakes to watch for.",
            "What to learn first, what it leads into, and its variations.",
          ]} />
          <Showcase flip step="02 · Know the roots" title="Walk the timeline" phone={<TimelineScreen timeline={timeline} />} points={[
            "From 1973 at 1520 Sedgwick Avenue to the world stage.",
            "Stories on the crews, films and battles that shaped the dance.",
            "Credits on every move, with sources you can check.",
          ]} />
          <Showcase step="03 · Drill it" title="Review before practice" phone={<ReviewScreen move={star} total={5} />} points={[
            "Save the moves you're working on with one tap.",
            "Flip through them as cards: the key cues, then your own notes.",
            "Open the full move whenever you need the details.",
          ]} />
          <Showcase flip step="04 · Write it down" title="Keep a notebook" phone={<NotebookScreen move={star} />} points={[
            "Type @ and pick a move to tag it in your note.",
            "Tagged notes show up on that move's page next time you look.",
            "Saved moves and notes stay on your phone, no sign-in needed.",
          ]} />
        </div>
      </section>

      {/* Install */}
      <section id="install" className="scroll-mt-16 px-5 py-20">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[40px] bg-accent p-8 text-black sm:p-12">
          <span aria-hidden className="pointer-events-none absolute -top-10 -right-6 font-display text-[11rem] leading-none uppercase opacity-10">Book</span>
          <div className="relative text-center">
            <p className="text-xs font-extrabold tracking-[0.25em] uppercase opacity-70">Get the app</p>
            <h2 className="mt-2 font-display text-5xl leading-none uppercase sm:text-6xl">Put BreakBook on your home screen</h2>
            <p className="mx-auto mt-4 max-w-xl font-medium opacity-80">No app store, no big download. It installs straight from your browser in about 10 seconds.</p>
          </div>
          <div className="relative">
            <InstallSteps />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-5 py-10 text-center text-xs text-white/45">
        <span className="text-white"><Logo /></span>
        <p className="mt-4">Made for the cypher. Move clips and sources are credited on each move&apos;s page.</p>
        <nav aria-label="Site" className="mx-auto mt-5 flex max-w-2xl flex-wrap justify-center gap-x-5 gap-y-2 font-semibold text-white/70">
          {FAMILIES.map((f) => <Link key={f} href={`/family/${familySlug(f)}`} className="hover:text-accent">{f}</Link>)}
          <Link href="/concepts" className="hover:text-accent">Concepts</Link>
          <Link href="/history" className="hover:text-accent">History</Link>
          <Link href="/bb" className="hover:text-accent">Open BreakBook</Link>
        </nav>
      </footer>
    </div>
  );
}

function Feature({ n, icon, title, children }: { n: string; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#141414] p-6 transition duration-300 hover:-translate-y-1 hover:-rotate-1 hover:border-accent/60 hover:bg-[#18181b]">
      <span aria-hidden className="pointer-events-none absolute -top-3 -right-1 font-display text-7xl text-white/5 transition group-hover:text-accent/20">{n}</span>
      <div className="mb-4 grid size-11 place-items-center rounded-2xl bg-accent text-black transition group-hover:rotate-12">{icon}</div>
      <h3 className="font-display text-2xl leading-none uppercase">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/65">{children}</p>
    </div>
  );
}

function Showcase({ step, title, points, phone, flip }: { step: string; title: string; points: string[]; phone: ReactNode; flip?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-10 md:flex-row md:gap-20 ${flip ? "md:flex-row-reverse" : ""}`}>
      <div className="relative">
        <div aria-hidden className="absolute inset-0 -z-10 scale-110 rounded-full bg-accent/15 blur-3xl" />
        <Phone className={flip ? "rotate-2" : "-rotate-2"}>{phone}</Phone>
      </div>
      <div className="max-w-md text-center md:text-left">
        <p className="text-xs font-extrabold tracking-[0.25em] text-accent uppercase">{step}</p>
        <h3 className="mt-2 font-display text-4xl leading-none uppercase sm:text-5xl">{title}</h3>
        <ul className="mt-6 space-y-3 text-left">
          {points.map((p) => (
            <li key={p} className="flex gap-3 text-white/75">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-black text-black">✓</span>
              <span className="text-[15px] leading-relaxed">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
