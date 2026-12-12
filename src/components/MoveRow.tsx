import Image from "next/image";
import Link from "next/link";
import type { MoveSummary } from "@/lib/types";
import { levelName } from "./Difficulty";
import { SaveButton } from "./SaveButton";

/** Move list row from Figma: thumbnail, name, meta line, bookmark. */
export function MoveRow({ move, meta }: { move: MoveSummary & { thumbnail?: string }; meta?: string }) {
  return (
    <div className="flex items-center gap-3.5 border-b border-line py-2.5">
      <Link href={`/moves/${move.slug}`} className="flex min-w-0 flex-1 items-center gap-3.5">
        <span className="relative size-[52px] shrink-0 overflow-hidden rounded-xl bg-chip">
          <Image src={move.thumbnail || "/images/cypher-hero.jpg"} unoptimized={Boolean(move.thumbnail)} alt="" fill sizes="52px" className="object-cover grayscale" />
        </span>
        <span className="flex min-w-0 flex-col gap-[3px]">
          <span className="text-base font-bold">{move.name}</span>
          <span className="line-clamp-2 text-[13px] leading-[17px] text-muted">{meta ?? `${move.family} · ${levelName(move.difficulty)}`}</span>
        </span>
      </Link>
      <SaveButton slug={move.slug} name={move.name} size="sm" />
    </div>
  );
}
