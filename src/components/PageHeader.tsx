import Link from "next/link";
import type { ReactNode } from "react";
import { BackIcon } from "./icons";

/** Top nav on detail pages (Figma): back link on the left, icon actions on the right. */
export function TopNav({ back, actions }: { back: { href: string; label: string }; actions?: ReactNode }) {
  return (
    <nav className="flex h-14 items-center justify-between">
      <Link href={back.href} className="-ml-1 inline-flex items-center gap-1.5 py-2 pr-2 text-[15px] font-semibold">
        <BackIcon className="size-[22px]" /> {back.label}
      </Link>
      {actions && <span className="flex items-center gap-[18px]">{actions}</span>}
    </nav>
  );
}

/** Title on tab pages (Search, Saved, Notebook). */
export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-5 flex items-center justify-between pt-5">
      <h1 className="text-[28px] font-bold tracking-tight">{children}</h1>
      {action}
    </header>
  );
}

/** Section heading inside pages: Inter bold 19px. */
export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return <h2 id={id} className="text-[19px] font-bold">{children}</h2>;
}

/** Small uppercase label above a list (MOVES, IN YOUR NOTES). */
export function ListLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-1 text-xs font-bold tracking-[1.2px] text-muted uppercase">{children}</h2>;
}
