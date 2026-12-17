"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#090607] px-6 text-center text-[#F6EFE6]">
      <div className="max-w-md space-y-4 rounded-lg border border-[rgba(200,147,66,0.25)] bg-[#110B0D] p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C89342]">
          Unexpected Glitches Happen
        </p>
        <h1 className="font-serif text-2xl font-medium text-[#F6EFE6]">
          Could not render this keepsake screen
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[40px] cursor-pointer items-center rounded-full border border-[rgba(200,147,66,0.35)] px-4 py-2 font-serif text-sm text-[#F6EFE6] hover:border-[#D9A754]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center rounded-full bg-[#8B1E3B] px-5 py-2 font-serif text-sm font-medium text-[#FCF7F5] hover:bg-[#6E152D]"
          >
            ← Couple Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
