import { Suspense } from "react";
import { MoveEditor } from "@/components/admin/MoveEditor";

export default function EditMovePage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <MoveEditor />
    </Suspense>
  );
}
