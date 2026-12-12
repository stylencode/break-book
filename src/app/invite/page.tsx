import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { InviteAccept } from "@/components/InviteAccept";

export const metadata: Metadata = { title: "Editor invite", robots: { index: false, follow: false } };

export default function InvitePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-10">
      <Logo size="large" />
      <Suspense fallback={<p className="mt-8 text-muted">Loading…</p>}>
        <InviteAccept />
      </Suspense>
    </main>
  );
}
