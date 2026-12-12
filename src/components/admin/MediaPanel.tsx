"use client";
import Link from "next/link";
import { useState } from "react";
import { listMoves } from "@/lib/admin-db";
import { CloseIcon, ImageIcon, UploadIcon, VideoIcon } from "@/components/icons";
import { useLoad } from "./useLoad";
import { AdminHeader, Card, ErrorNote, Meta, PrimaryButton, SearchBox } from "./ui";

type Item = { url: string; kind: "Clip" | "Image"; move: string; slug: string };
const fileName = (url: string) => decodeURIComponent(url.split("?")[0].split("/").pop() || url);
const isVideoFile = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url);
const FILTERS = ["All", "Clips", "Images"] as const;

/** Clips and images linked from moves. Uploading comes with Firebase Storage. */
export function MediaPanel() {
  const { data: moves = [], error, loading } = useLoad(listMoves);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [picked, setPicked] = useState<Item | null>(null);
  const items: Item[] = moves.flatMap((m) => [
    ...(m.clip ? [{ url: m.clip, kind: "Clip" as const, move: m.name, slug: m.slug }] : []),
    ...(m.thumbnail ? [{ url: m.thumbnail, kind: "Image" as const, move: m.name, slug: m.slug }] : []),
  ]);
  const needle = q.trim().toLowerCase();
  const shown = items.filter(
    (i) => (filter === "All" || (filter === "Clips") === (i.kind === "Clip")) && (!needle || fileName(i.url).toLowerCase().includes(needle) || i.move.toLowerCase().includes(needle)),
  );
  const missing = moves.filter((m) => !m.clip).length;

  return (
    <>
      <AdminHeader
        crumbs={["Content", "Media library"]}
        title="Media library"
        subtitle="Clips and images used on move pages."
        actions={<PrimaryButton disabled><UploadIcon className="size-4" /> Upload files</PrimaryButton>}
      />
      {error && <ErrorNote error={error} />}
      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-[14px] border border-dashed border-line bg-field p-5">
        <UploadIcon className="size-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-bold">Uploads are coming next</p>
          <p className="mt-0.5 text-[13px] text-muted">
            Uploading needs Firebase Storage, which needs the pay-as-you-go plan. Until then, paste a link to a clip or image on the move&apos;s edit page.
            {!loading && ` ${missing} of ${moves.length} moves still need a clip.`}
          </p>
        </div>
        <Link href="/admin/moves" className="text-[13px] font-bold underline decoration-accent decoration-2">Find moves missing media</Link>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <SearchBox value={q} onChange={setQ} placeholder="Search by file name or move" />
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${filter === f ? "bg-ink text-bg" : "bg-chip"}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          {loading && <p className="text-muted">Loading…</p>}
          {!loading && shown.length === 0 && (
            <p className="rounded-[14px] border border-line bg-surface p-5 text-sm text-muted">
              {items.length === 0 ? "No clips or images linked yet. Add a clip link on a move's edit page and it shows up here." : "Nothing matches."}
            </p>
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-4">
            {shown.map((i) => (
              <button
                key={i.kind + i.slug}
                type="button"
                onClick={() => setPicked(i)}
                className={`rounded-[12px] border bg-surface p-2 text-left ${picked === i ? "border-ink ring-1 ring-ink" : "border-line"}`}
              >
                <Preview item={i} />
                <p className="mt-2 truncate px-1 text-[13px] font-bold">{fileName(i.url)}</p>
                <p className="truncate px-1 pb-1 text-xs text-muted">Used in: {i.move}</p>
              </button>
            ))}
          </div>
        </div>
        {picked && (
          <Card>
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-[15px] font-bold">{fileName(picked.url)}</h2>
              <button type="button" aria-label="Close" onClick={() => setPicked(null)}><CloseIcon className="size-4" /></button>
            </div>
            <Preview item={picked} large />
            <Meta label="Type">{picked.kind === "Clip" ? "Looping clip" : "Image"}</Meta>
            <Meta label="Used in">{picked.move} ({picked.kind === "Clip" ? "clip" : "thumbnail"})</Meta>
            <a href={picked.url} target="_blank" rel="noreferrer" className="truncate text-[13px] underline">{picked.url}</a>
            <Link href={`/admin/moves/edit?slug=${picked.slug}`} className="text-[13px] font-bold underline decoration-accent decoration-2">Edit {picked.move}</Link>
          </Card>
        )}
      </div>
    </>
  );
}

function Preview({ item, large }: { item: Item; large?: boolean }) {
  const box = `relative w-full overflow-hidden rounded-lg bg-chip ${large ? "aspect-[4/3]" : "aspect-[4/3]"}`;
  return (
    <div className={box}>
      {item.kind === "Image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.url} alt="" className="size-full object-cover grayscale" />
      ) : isVideoFile(item.url) ? (
        <video src={item.url} muted playsInline preload="metadata" className="size-full object-cover" />
      ) : (
        <span className="grid size-full place-items-center text-muted"><VideoIcon className="size-6" /></span>
      )}
      <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-ink/80 px-1.5 py-0.5 text-[11px] font-semibold text-bg">
        {item.kind === "Clip" ? <VideoIcon className="size-3" /> : <ImageIcon className="size-3" />} {item.kind}
      </span>
    </div>
  );
}
