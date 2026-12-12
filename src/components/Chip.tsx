import Link from "next/link";
import type { ReactNode } from "react";

/** Filter or tag pill from Figma. "on" is the dark selected filter, "accent" the yellow tag. */
export function Chip({ children, href, tone = "default", onClick, small }: { children: ReactNode; href?: string; tone?: "default" | "on" | "accent"; onClick?: () => void; small?: boolean }) {
  const cls = `inline-flex shrink-0 items-center rounded-full font-semibold whitespace-nowrap ${small ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-[13px]"} ${
    tone === "on" ? "bg-ink text-bg" : tone === "accent" ? "bg-accent text-on-accent" : "bg-chip text-ink"
  }`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  if (onClick) return <button type="button" onClick={onClick} aria-pressed={tone === "on"} className={cls}>{children}</button>;
  return <span className={cls}>{children}</span>;
}
