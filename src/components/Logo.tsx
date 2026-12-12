export function Logo({ size = "small" }: { size?: "small" | "large" }) {
  const big = size === "large";
  return (
    <span className={`inline-flex items-center gap-2 font-display uppercase leading-none ${big ? "text-4xl" : "text-xl"}`}>
      <span
        aria-hidden
        className={`grid place-items-center rounded-lg bg-accent text-on-accent ${big ? "size-11 text-2xl" : "size-7 text-base"}`}
      >
        B
      </span>
      <span>
        Break<span className="ml-0.5 bg-accent px-1 text-on-accent">Book</span>
      </span>
    </span>
  );
}
