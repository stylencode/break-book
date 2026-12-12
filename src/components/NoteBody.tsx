import Link from "next/link";
import { Fragment } from "react";
import type { MoveSummary } from "@/lib/types";

const TAG = /@([A-Za-z0-9-]+)/g;

/** A note's text with @move tags shown bold and underlined, linking to the move (Figma). */
export function NoteBody({ body, moves, clamp }: { body: string; moves: Pick<MoveSummary, "slug" | "name">[]; clamp?: boolean }) {
  const parts = body.split(TAG);
  return (
    <p className={`text-[15px] leading-[22px] whitespace-pre-wrap ${clamp ? "line-clamp-2" : ""}`}>
      {parts.map((p, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{p}</Fragment>;
        const move = moves.find((m) => m.slug === p.toLowerCase());
        return move ? (
          <Link key={i} href={`/moves/${move.slug}`} className="font-bold underline underline-offset-2">@{move.name}</Link>
        ) : (
          <Fragment key={i}>@{p}</Fragment>
        );
      })}
    </p>
  );
}

export const noteDate = (t: number) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
