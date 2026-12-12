"use client";
import { useSyncExternalStore } from "react";
import { SavedIcon } from "./icons";
import { savedStore } from "@/lib/saved";

export function SaveButton({ slug }: { slug: string }) {
  const saved = useSyncExternalStore(savedStore.subscribe, () => savedStore.has(slug), () => false);
  return (
    <button
      type="button"
      onClick={() => savedStore.toggle(slug)}
      aria-pressed={saved}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${saved ? "bg-accent text-on-accent" : "border border-line"}`}
    >
      <SavedIcon className="size-4" filled={saved} />
      {saved ? "Saved for review" : "Save for review"}
    </button>
  );
}
