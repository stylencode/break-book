import Link from "next/link";
import { BackIcon } from "./icons";
import { AccountButton } from "./AccountButton";
import { ThemeToggle } from "./ThemeToggle";

export function PageHeader({ title, back }: { title: string; back?: { href: string; label: string } }) {
  return (
    <header className="mb-4">
      <div className="flex items-center justify-between">
        {back ? (
          <Link href={back.href} className="-ml-2 inline-flex items-center gap-1 rounded-full py-2 pr-3 pl-1 text-sm font-semibold text-muted hover:bg-chip">
            <BackIcon className="size-4" /> {back.label}
          </Link>
        ) : (
          <span />
        )}
        <span className="flex items-center gap-1">
          <ThemeToggle />
          <AccountButton />
        </span>
      </div>
      <h1 className="font-display text-4xl uppercase">{title}</h1>
    </header>
  );
}
