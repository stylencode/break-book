import { Suspense } from "react";
import { ArticleEditor } from "@/components/admin/ArticleEditor";

export default function EditArticlePage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <ArticleEditor />
    </Suspense>
  );
}
