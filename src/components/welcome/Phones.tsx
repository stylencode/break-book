/* Small, static copies of BreakBook screens for the welcome page, drawn from real content. */
import Image from "next/image";
import type { ReactNode } from "react";
import { levelName } from "@/components/Difficulty";
import { BrowseIcon, NotebookIcon, SavedIcon, SearchIcon, BackIcon } from "@/components/icons";
import { LogoGlyph } from "@/components/icons";
import type { TimelineEntry } from "@/lib/learn";
import type { Move } from "@/lib/types";

export function Phone({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`w-[248px] shrink-0 rounded-[40px] border-[7px] border-[#1f1f1f] bg-[#0a0a0a] shadow-2xl shadow-black/60 ring-1 ring-white/10 sm:w-[268px] ${className}`}>
      <div className="relative flex aspect-[390/800] flex-col overflow-hidden rounded-[33px] bg-[#0a0a0a] text-white">
        <div aria-hidden className="absolute top-2 left-1/2 z-20 h-[18px] w-[74px] -translate-x-1/2 rounded-full bg-black" />
        {children}
      </div>
    </div>
  );
}

function MiniLogo() {
  return (
    <span className="inline-flex items-center gap-1 font-display text-[15px] leading-none tracking-[0.5px] uppercase">
      <span className="grid size-[18px] place-items-center rounded-full bg-accent text-black"><LogoGlyph className="size-[10px]" /></span>
      Break<span className="bg-accent px-[2px] text-black">Book</span>
    </span>
  );
}

function Tabs({ on }: { on: "Browse" | "Search" | "Saved" | "Notebook" }) {
  const tabs = [
    ["Browse", BrowseIcon],
    ["Search", SearchIcon],
    ["Saved", SavedIcon],
    ["Notebook", NotebookIcon],
  ] as const;
  return (
    <div className="mt-auto grid grid-cols-4 border-t border-white/10 bg-[#0a0a0a] px-2 pt-1.5 pb-3">
      {tabs.map(([name, Icon]) => (
        <span key={name} className={`flex flex-col items-center gap-0.5 text-[8px] font-semibold ${name === on ? "text-white" : "text-white/50"}`}>
          <span className={`grid h-[18px] w-8 place-items-center rounded-full ${name === on ? "bg-accent text-black" : ""}`}>
            <Icon className="size-3" />
          </span>
          {name}
        </span>
      ))}
    </div>
  );
}

export function HomeScreen({ motd, contents }: { motd?: Move; contents: { name: string; count: string }[] }) {
  return (
    <>
      <div className="relative h-[42%] shrink-0">
        <Image src="/images/cypher-hero.jpg" alt="" fill sizes="268px" className="object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent via-35% to-black/80" />
        <div className="absolute inset-x-3.5 top-8 flex items-center justify-between">
          <MiniLogo />
          <span className="rounded-full bg-accent px-2 py-1 text-[8px] font-bold text-black">Sign in</span>
        </div>
        {motd && (
          <div className="absolute inset-x-3.5 bottom-3">
            <p className="text-[7px] font-extrabold tracking-widest text-accent uppercase">Move of the day · {motd.family}</p>
            <p className="font-display text-[30px] leading-none uppercase">{motd.name}</p>
            <p className="mt-1 line-clamp-2 text-[8.5px] leading-snug text-white/85">{motd.description}</p>
          </div>
        )}
      </div>
      <div className="mx-3.5 mt-3 flex h-7 items-center gap-1.5 rounded-lg bg-white/10 px-2 text-[8.5px] text-white/60">
        <SearchIcon className="size-3" /> Search moves, concepts, history
      </div>
      <p className="mx-3.5 mt-3 text-[7px] font-extrabold tracking-widest text-white/50 uppercase">Contents</p>
      <ol className="mx-3.5">
        {contents.map((c, i) => (
          <li key={c.name} className="flex items-baseline gap-2 border-b border-white/10 py-[5px]">
            <span className="w-3.5 font-display text-[8px] text-white/50">{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1 font-display text-[17px] leading-none uppercase">{c.name}</span>
            <span className="text-[7.5px] text-white/50">{c.count}</span>
          </li>
        ))}
      </ol>
      <Tabs on="Browse" />
    </>
  );
}

export function MoveScreen({ move }: { move: Move }) {
  return (
    <>
      <div className="flex items-center gap-1 px-3.5 pt-9 text-[9px] text-white/60"><BackIcon className="size-3" /> {move.family}</div>
      <div className="relative mx-3.5 mt-2 h-[118px] shrink-0 overflow-hidden rounded-xl bg-white/10">
        <Image src={move.thumbnail || "/images/cypher-hero.jpg"} unoptimized={Boolean(move.thumbnail)} alt="" fill sizes="240px" className="object-cover grayscale" />
      </div>
      <div className="px-3.5">
        <p className="mt-2.5 font-display text-[30px] leading-none uppercase">{move.name}</p>
        <div className="mt-1.5 flex gap-1">
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[8px] font-semibold">{move.family}</span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-[8px] font-semibold text-black">{levelName(move.difficulty)}</span>
        </div>
        <p className="mt-2 text-[9px] leading-snug text-white/80">{move.description}</p>
        <p className="mt-2.5 text-[10px] font-bold">How to</p>
        <ol className="mt-1 space-y-1">
          {move.howTo.slice(0, 3).map((s, i) => (
            <li key={s} className="flex gap-1.5 text-[8.5px] leading-snug text-white/80">
              <span className="grid size-3.5 shrink-0 place-items-center rounded-full bg-accent text-[7px] font-bold text-black">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        {move.cues.length > 0 && (
          <>
            <p className="mt-2.5 text-[10px] font-bold">Cues</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {move.cues.slice(0, 3).map((c) => <span key={c} className="rounded-full border border-white/15 px-1.5 py-0.5 text-[7.5px]">{c}</span>)}
            </div>
          </>
        )}
      </div>
      <Tabs on="Browse" />
    </>
  );
}

export function TimelineScreen({ timeline }: { timeline: TimelineEntry[] }) {
  return (
    <>
      <div className="px-3.5 pt-9">
        <p className="font-display text-[30px] leading-none uppercase">Learn</p>
        <p className="mt-1 text-[9px] leading-snug text-white/60">Where breaking comes from, and the ideas that hold it together.</p>
        <p className="mt-3 text-[7px] font-extrabold tracking-widest text-white/50 uppercase">Timeline</p>
      </div>
      <ol className="mx-3.5 mt-2 border-l border-white/15 pl-3">
        {timeline.slice(0, 7).map((t) => (
          <li key={t.when + t.what} className="relative pb-2.5">
            <span className={`absolute top-[3px] -left-[16.5px] rounded-full ${t.key ? "size-2 bg-accent" : "size-[6px] -translate-x-[-1px] bg-white/40"}`} />
            <p className="text-[7.5px] text-white/50">{t.when}</p>
            <p className={`text-[9px] leading-snug ${t.key ? "font-bold" : "text-white/85"}`}>{t.what}</p>
          </li>
        ))}
      </ol>
      <Tabs on="Browse" />
    </>
  );
}

export function ReviewScreen({ move, total }: { move: Move; total: number }) {
  const points = move.cues.length ? move.cues : move.howTo;
  return (
    <>
      <div className="px-3.5 pt-9">
        <p className="font-display text-[30px] leading-none uppercase">Review</p>
        <p className="mt-2 text-[7px] font-bold tracking-widest text-white/50 uppercase">Card 1 of {total}</p>
        <div className="mt-2 rounded-2xl border border-white/10 bg-[#18181b] p-3.5">
          <p className="text-[8px] text-white/60">{move.family} · {levelName(move.difficulty)}</p>
          <p className="mt-0.5 font-display text-[24px] leading-none uppercase">{move.name}</p>
          <p className="mt-3 text-[9.5px] font-bold">Key cues</p>
          <ul className="mt-1 space-y-1">
            {points.slice(0, 4).map((p) => <li key={p} className="text-[8.5px] leading-snug text-white/85">• {p}</li>)}
          </ul>
          <p className="mt-3 text-[9.5px] font-bold">Your notes</p>
          <p className="mt-1 rounded-lg bg-white/5 p-2 text-[8.5px] leading-snug text-white/85">Hips high on the first rotation. Drill it from a <span className="bg-accent px-0.5 font-semibold text-black">@Chair freeze</span>.</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <span className="grid h-7 place-items-center rounded-lg border border-white/15 text-[9px] font-semibold text-white/50">Previous</span>
          <span className="grid h-7 place-items-center rounded-lg bg-accent text-[9px] font-bold text-black">Next</span>
        </div>
      </div>
      <Tabs on="Saved" />
    </>
  );
}

export function NotebookScreen({ move }: { move: Move }) {
  const tag = (s: string) => <span className="bg-accent px-0.5 font-semibold text-black">@{s}</span>;
  return (
    <>
      <div className="px-3.5 pt-9">
        <p className="font-display text-[30px] leading-none uppercase">Notebook</p>
        <div className="mt-3 rounded-xl border border-white/10 p-2.5">
          <p className="text-[9px] text-white/80">Session plan: {tag(move.name)}<span className="animate-pulse">|</span></p>
          <div className="mt-1.5 overflow-hidden rounded-lg border border-white/10 bg-[#18181b] text-[8.5px]">
            <p className="bg-white/10 px-2 py-1 font-semibold">{move.name} <span className="text-white/50">· {move.family}</span></p>
            {move.leadsInto.slice(0, 2).map((m) => <p key={m} className="px-2 py-1 text-white/70">{m}</p>)}
          </div>
        </div>
        {[
          <>Keep hips high on the first {tag(move.name)} rotation. Drill from {tag(move.prerequisites[1] || "Chair freeze")}.</>,
          <>Toprock warm-up: 8 counts {tag("Indian step")}, then {tag("Salsa rock")}. Stay on the beat.</>,
        ].map((n, i) => (
          <div key={i} className="mt-2 rounded-xl border border-white/10 bg-[#18181b] p-2.5">
            <p className="text-[9px] leading-relaxed">{n}</p>
            <p className="mt-1 text-[7.5px] text-white/40">Saved {i === 0 ? "today" : "yesterday"}</p>
          </div>
        ))}
      </div>
      <Tabs on="Notebook" />
    </>
  );
}
