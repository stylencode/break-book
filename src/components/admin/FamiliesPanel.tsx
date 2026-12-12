"use client";
import Link from "next/link";
import { useState } from "react";
import { listMoves } from "@/lib/admin-db";
import { FAMILIES, FAMILY_INFO, familySlug, type Family } from "@/lib/types";
import { useLoad } from "./useLoad";
import { AdminHeader, Card, ErrorNote, Meta, tableWrap, thClass } from "./ui";

/** Families with their move counts. Editing families and tags comes later. */
export function FamiliesPanel() {
  const { data: moves = [], error, loading } = useLoad(listMoves);
  const [picked, setPicked] = useState<Family>(FAMILIES[0]);
  const count = (f: Family, published = false) => moves.filter((m) => m.family === f && (!published || m.status === "Published")).length;
  return (
    <>
      <AdminHeader crumbs={["Content", "Families & tags"]} title="Families & tags" subtitle="Families group moves in Browse. Tags will power search filters." />
      {error && <ErrorNote error={error} />}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className={tableWrap}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-field">
              <tr>
                <th className={thClass}>Order in Browse</th>
                <th className={`${thClass} text-right`}>Moves</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {FAMILIES.map((f) => (
                <tr key={f} onClick={() => setPicked(f)} className={`cursor-pointer ${picked === f ? "bg-chip" : "hover:bg-field"}`}>
                  <td className="px-5 py-3">
                    <button type="button" onClick={() => setPicked(f)} className="text-left">
                      <span className="block font-bold">{f}</span>
                      <span className="line-clamp-1 text-xs text-muted">{FAMILY_INFO[f]}</span>
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right font-bold">{loading ? "–" : count(f)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Card title={picked}>
          <p className="text-sm">{FAMILY_INFO[picked]}</p>
          <Meta label="Moves">{loading ? "–" : count(picked)}</Meta>
          <Meta label="Published">{loading ? "–" : count(picked, true)}</Meta>
          <div className="flex gap-4 text-[13px] font-bold">
            <Link href={`/family/${familySlug(picked)}`} target="_blank" className="underline decoration-accent decoration-2">View in app</Link>
          </div>
          <p className="text-xs text-muted">Renaming and reordering families from here is coming soon. For now they&apos;re set in the code.</p>
        </Card>
      </div>
      <div className="mt-6">
        <Card title="Tags" subtitle="Extra labels for search and filtering. Difficulty levels are fixed: Beginner, Intermediate, Advanced.">
          <p className="text-sm text-muted">Coming soon.</p>
        </Card>
      </div>
    </>
  );
}
