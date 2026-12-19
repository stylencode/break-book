import type { Metadata } from "next";
import { LearnRedirect } from "@/components/LearnRedirect";
import { NOINDEX } from "@/lib/site";

// /learn used to hold History and Concepts on one page, linked as
// /learn#history and /learn#concepts. They have their own pages now.
export const metadata: Metadata = { robots: NOINDEX };

export default function LearnPage() {
  return <LearnRedirect />;
}
