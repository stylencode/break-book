import { LogoMark } from "./LogoMark";

/** BreakBook lockup: the bookmark mark, BREAK, and BOOK on a yellow block. */
export function Logo({ size = "small" }: { size?: "small" | "large" }) {
  const big = size === "large";
  return (
    <span className={`inline-flex items-center font-display leading-none tracking-[1px] uppercase ${big ? "gap-3 text-5xl" : "gap-[7px] text-2xl"}`}>
      <LogoMark className={`shrink-0 ${big ? "size-12" : "size-7"}`} />
      <span className="inline-flex items-center gap-0.5">
        Break<span className={`bg-accent text-on-accent ${big ? "px-1.5" : "px-[3px]"}`}>Book</span>
      </span>
    </span>
  );
}
