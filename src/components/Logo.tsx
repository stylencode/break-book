import { LogoGlyph } from "./icons";

/** BreakBook lockup from Figma: round yellow badge, BREAK, and BOOK on a yellow block. */
export function Logo({ size = "small" }: { size?: "small" | "large" }) {
  const big = size === "large";
  return (
    <span className={`inline-flex items-center font-display leading-none tracking-[1px] uppercase ${big ? "gap-3 text-5xl" : "gap-[7px] text-2xl"}`}>
      <span aria-hidden className={`grid shrink-0 place-items-center rounded-full bg-accent text-on-accent ${big ? "size-12" : "size-7"}`}>
        <LogoGlyph className={big ? "size-[26px]" : "size-[15px]"} />
      </span>
      <span className="inline-flex items-center gap-0.5">
        Break<span className={`bg-accent text-on-accent ${big ? "px-1.5" : "px-[3px]"}`}>Book</span>
      </span>
    </span>
  );
}
