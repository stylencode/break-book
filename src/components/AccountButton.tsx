"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { firebaseAuth, firebaseConfigured } from "@/lib/firebase";

/** Shows "Sign in" when signed out, or the user's initial with a sign-out menu. */
export function AccountButton() {
  const [user, setUser] = useState<User | null | undefined>(firebaseConfigured ? undefined : null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (firebaseConfigured) return onAuthStateChanged(firebaseAuth(), setUser);
  }, []);

  if (user === undefined) return <span className="size-9" />;
  if (!user)
    return (
      <Link href="/sign-in" className="rounded-full bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent">
        Sign in
      </Link>
    );
  const initial = (user.displayName || user.email || "?").charAt(0).toUpperCase();
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account" className="grid size-9 place-items-center rounded-full bg-ink font-semibold text-bg">
        {initial}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-surface p-2 shadow-lg">
          <p className="truncate px-2 py-1 text-sm text-muted">{user.email}</p>
          <button type="button" onClick={() => signOut(firebaseAuth()).then(() => setOpen(false))} className="w-full rounded-lg px-2 py-2 text-left text-sm font-semibold hover:bg-chip">
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
