"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CloseIcon, GripIcon, MoreIcon, PlusIcon, SearchIcon, TrashIcon } from "@/components/icons";

// Shared admin building blocks, matching the Admin page in Figma.

const STATUS_STYLE: Record<string, { bg: string; text: string; dot: string }> = {
  Published: { bg: "bg-[#dcfce7] dark:bg-[#14532d]", text: "text-[#166534] dark:text-[#bbf7d0]", dot: "bg-[#16a34a]" },
  "In review": { bg: "bg-[#fef3c7] dark:bg-[#78350f]", text: "text-[#92400e] dark:text-[#fde68a]", dot: "bg-[#d97706]" },
  Draft: { bg: "bg-chip", text: "text-muted", dot: "bg-muted" },
};

export function StatusPill({ status }: { status: string }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.Draft;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${s.bg} ${s.text}`}>
      <span aria-hidden className={`size-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

export function ErrorNote({ error }: { error: string }) {
  const setup = /permission|not exist|NOT_FOUND|offline|unavailable/i.test(error);
  return (
    <div role="alert" className="mb-6 rounded-[14px] border border-red-500/40 bg-red-500/10 p-4 text-sm">
      <p className="font-semibold">Couldn&apos;t reach the database.</p>
      <p className="mt-1 text-muted">{error}</p>
      {setup && <p className="mt-2">Check that the latest rules from <code>firestore.rules</code> are published in the Firebase console.</p>}
    </div>
  );
}

export const inputClass = "w-full rounded-[10px] border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-ink";
export const filterClass = "h-10 rounded-[10px] border border-line bg-surface px-3 text-sm font-medium outline-none focus:border-ink";

type BtnProps = { children: ReactNode; href?: string; onClick?: () => void; type?: "button" | "submit"; disabled?: boolean; target?: string };
const btn = "inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-bold whitespace-nowrap disabled:opacity-50";
function make(variant: string) {
  return function Btn({ children, href, onClick, type = "button", disabled, target }: BtnProps) {
    const cls = `${btn} ${variant}`;
    return href ? <Link href={href} target={target} className={cls}>{children}</Link> : <button type={type} onClick={onClick} disabled={disabled} className={cls}>{children}</button>;
  };
}
export const PrimaryButton = make("bg-accent text-on-accent");
export const SecondaryButton = make("border border-line bg-surface text-ink");
export const GhostButton = make("text-ink hover:bg-chip");

/** Page header: breadcrumb, title, optional subtitle and actions. */
export function AdminHeader({ crumbs, title, subtitle, after, actions }: { crumbs: string[]; title: ReactNode; subtitle?: ReactNode; after?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-6">
      <p className="mb-6 text-[13px] whitespace-pre text-muted">{crumbs.join("  /  ")}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] font-bold">{title}</h1>
            {after}
          </div>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </header>
  );
}

export function Card({ title, subtitle, children, className = "" }: { title?: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[14px] border border-line bg-surface p-5 ${className}`}>
      {title && <h2 className="text-[17px] font-bold">{title}</h2>}
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      <div className={`grid gap-4 ${title ? "mt-4" : ""}`}>{children}</div>
    </section>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="grid gap-1.5">
      <span className="text-[13px] font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** Key/value line used in the Publishing and settings cards. */
export function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <span className="text-muted">{label}</span>
      <span className="text-right font-semibold">{children}</span>
    </div>
  );
}

/** Chips with a remove button and an inline "Add…" input (aliases, connections). */
export function TagInput({ values, onChange, label, suggestions = [] }: { values: string[]; onChange: (v: string[]) => void; label: string; suggestions?: string[] }) {
  const [draft, setDraft] = useState("");
  const listId = `tags-${label.replace(/\W/g, "")}`;
  const add = () => {
    const v = draft.trim().replace(/,$/, "");
    if (v && !values.includes(v)) onChange([...values, v]);
    setDraft("");
  };
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-[10px] border border-line bg-surface px-2 py-1.5 focus-within:border-ink">
      {values.map((v) => (
        <span key={v} className="inline-flex items-center gap-1 rounded-md bg-chip py-1 pr-1 pl-2 text-[13px] font-medium">
          {v}
          <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="rounded p-0.5 hover:bg-line"><CloseIcon className="size-3" /></button>
        </span>
      ))}
      <input
        aria-label={label}
        list={suggestions.length ? listId : undefined}
        value={draft}
        onChange={(e) => (e.target.value.endsWith(",") ? (setDraft(e.target.value), setTimeout(add)) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); add(); }
          if (e.key === "Backspace" && !draft && values.length) onChange(values.slice(0, -1));
        }}
        onBlur={add}
        placeholder="Add…"
        className="min-w-24 flex-1 bg-transparent px-1 py-1 text-[13px] outline-none placeholder:text-muted"
      />
      {suggestions.length > 0 && <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
    </div>
  );
}

/** Rows you can edit, drag to reorder and delete (how-to steps, cues, drills). */
export function ListEditor({ items, onChange, numbered, addLabel }: { items: string[]; onChange: (v: string[]) => void; numbered?: boolean; addLabel: string }) {
  const [drag, setDrag] = useState<number | null>(null);
  const set = (i: number, v: string) => onChange(items.map((x, j) => (j === i ? v : x)));
  return (
    <div className="grid gap-2">
      {items.map((item, i) => (
        <div
          key={i}
          draggable
          onDragStart={() => setDrag(i)}
          onDragOver={(e) => {
            e.preventDefault();
            if (drag === null || drag === i) return;
            const next = [...items];
            const [moved] = next.splice(drag, 1);
            next.splice(i, 0, moved);
            onChange(next);
            setDrag(i);
          }}
          onDragEnd={() => setDrag(null)}
          className={`flex items-center gap-2.5 rounded-[10px] border border-line bg-surface px-3 py-1.5 ${drag === i ? "opacity-50" : ""}`}
        >
          <GripIcon className="size-4 shrink-0 cursor-grab text-muted" />
          {numbered && <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent text-[11px] font-bold text-on-accent">{i + 1}</span>}
          <input value={item} onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} aria-label={`${numbered ? "Step" : "Item"} ${i + 1}`} className="min-w-0 flex-1 bg-transparent py-1 text-sm outline-none" />
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Delete" className="rounded p-1 text-muted hover:text-ink"><TrashIcon className="size-4" /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, ""])} className="flex items-center gap-1.5 justify-self-start py-1 text-[13px] font-semibold">
        <PlusIcon className="size-3.5" /> {addLabel}
      </button>
    </div>
  );
}

/** Segmented control (difficulty). */
export function Segmented<T extends string | number>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-[10px] bg-chip p-1 text-[13px]">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)} className={`rounded-lg px-3.5 py-1.5 ${o.value === value ? "bg-surface font-bold shadow-sm" : "text-muted"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const STATUS_OPTIONS = ["Published", "In review", "Draft"] as const;

/** Appears when rows are selected: sets their status in one step. */
export function BulkBar({ count, busy, onSet, onClear }: { count: number; busy: boolean; onSet: (status: (typeof STATUS_OPTIONS)[number]) => void; onClear: () => void }) {
  if (count === 0) return null;
  return (
    <div className="sticky top-3 z-10 mb-3 flex flex-wrap items-center gap-2 rounded-[14px] bg-ink px-4 py-2.5 text-sm text-bg shadow-lg">
      <span className="mr-auto font-semibold">{count} selected</span>
      {STATUS_OPTIONS.map((s) => (
        <button key={s} type="button" disabled={busy} onClick={() => onSet(s)} className={`rounded-[10px] px-3 py-1.5 font-bold disabled:opacity-50 ${s === "Published" ? "bg-accent text-on-accent" : "bg-bg/15"}`}>
          {busy ? "Saving…" : s === "Published" ? "Publish" : s === "Draft" ? "Unpublish" : "Send to review"}
        </button>
      ))}
      <button type="button" onClick={onClear} className="rounded-[10px] px-3 py-1.5 font-semibold underline">Clear</button>
    </div>
  );
}

export const checkboxClass = "size-4 accent-[var(--ink)]";

/** "Dec 11 · You" style date for tables. */
export function edited(date?: Date, by?: string, me?: string | null) {
  if (!date) return "–";
  const d = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return by ? `${d} · ${by === me ? "You" : by.split("@")[0]}` : d;
}

/** The "..." button at the end of a table row. */
export function RowMenu({ label, items }: { label: string; items: { label: string; href?: string; onClick?: () => void; target?: string; danger?: boolean }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current?.contains(e.target as Node) || setOpen(false);
    addEventListener("mousedown", close);
    return () => removeEventListener("mousedown", close);
  }, [open]);
  return (
    <div ref={ref} className="relative inline-block">
      <button type="button" aria-label={`More for ${label}`} aria-expanded={open} onClick={() => setOpen(!open)} className="grid size-8 place-items-center rounded-lg text-ink hover:bg-chip">
        <MoreIcon className="size-[18px]" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-1 w-48 rounded-[12px] border border-line bg-surface p-1.5 text-left text-sm shadow-lg">
          {items.map((it) => {
            const cls = `block w-full rounded-lg px-3 py-2 text-left hover:bg-chip ${it.danger ? "text-red-600 dark:text-red-400" : ""}`;
            return it.href ? (
              <Link key={it.label} role="menuitem" href={it.href} target={it.target} className={cls} onClick={() => setOpen(false)}>{it.label}</Link>
            ) : (
              <button key={it.label} role="menuitem" type="button" className={cls} onClick={() => { setOpen(false); it.onClick?.(); }}>{it.label}</button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Search box used above admin tables. */
export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="relative flex h-10 w-full items-center sm:w-[310px]">
      <SearchIcon className="pointer-events-none absolute left-3 size-4 text-muted" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-10 w-full rounded-[10px] border border-line bg-surface pr-3 pl-9 text-sm outline-none placeholder:text-muted focus:border-ink" />
    </label>
  );
}

/** Admin table frame with uppercase column headings, as in Figma A1. */
export const tableWrap = "overflow-x-auto rounded-[14px] border border-line bg-surface";
export const thClass = "px-5 py-3.5 text-[11px] font-bold tracking-[1px] text-muted uppercase whitespace-nowrap";
export const tdClass = "px-5 py-3 whitespace-nowrap";

/** Gray square used where a move has no thumbnail yet. */
export function Thumb({ src, alt = "" }: { src?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} className="size-10 shrink-0 rounded-lg object-cover" /> : <span aria-hidden className="size-10 shrink-0 rounded-lg bg-chip" />;
}

/** Turns a thrown value into a message. */
export const errorText = (e: unknown) => (e instanceof Error ? e.message.replace("Firebase: ", "") : String(e));
