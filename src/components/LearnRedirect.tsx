"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Sends old /learn links to /concepts or /history. The #anchor only exists in the browser. */
export function LearnRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace(window.location.hash === "#concepts" ? "/concepts" : "/history");
  }, [router]);
  return null;
}
