import type { Metadata } from "next";
import Image from "next/image";
import { Logo } from "@/components/Logo";
import { SignInForm } from "@/components/SignInForm";
import { NOINDEX } from "@/lib/site";

export const metadata: Metadata = { title: "Sign in", robots: NOINDEX };

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pt-10 pb-8">
      <div className="text-center">
        <Logo size="large" />
        <p className="mt-2 text-sm text-muted">The breaking reference. Moves, concepts, history.</p>
      </div>
      <div className="relative -mx-6 my-6 min-h-48 flex-1">
        <Image src="/images/cypher-hero.jpg" alt="Dancers in a cypher" fill priority sizes="448px" className="object-cover" />
      </div>
      <SignInForm />
    </main>
  );
}
