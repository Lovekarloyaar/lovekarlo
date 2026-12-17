import React, { Suspense } from "react";
import WorkspaceStudio from "@/components/studio/WorkspaceStudio";

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-parchment font-serif text-lg text-espresso/75">
          Opening stationery desk...
        </div>
      }
    >
      <WorkspaceStudio />
    </Suspense>
  );
}
