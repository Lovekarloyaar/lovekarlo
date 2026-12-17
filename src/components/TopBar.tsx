import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface TopBarProps {
  mode: "home" | "studio" | "open";
  toolLabel?: string;
  backHref?: string;
  backLabel?: string;
}

export default function TopBar({
  mode,
  toolLabel,
  backHref = "/",
  backLabel,
}: TopBarProps) {
  return (
    <header className="relative z-40 h-14 border-b border-[rgba(200,147,66,0.18)] bg-[#090607]/95 backdrop-blur-md lg:sticky lg:top-0">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <Link
            href={backHref}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 font-serif text-sm tracking-[0.03em] text-[#B8A9A1] transition-colors hover:text-[#F6EFE6]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#C89342]" aria-hidden="true" />
            <span>{backLabel ?? (mode === "studio" ? "Back to Love Karlo" : "Back")}</span>
          </Link>
          {toolLabel ? (
            <>
              <span aria-hidden="true" className="hidden h-3.5 w-px bg-[rgba(200,147,66,0.28)] sm:inline-block" />
              <span className="hidden truncate font-serif text-sm italic text-[#E2C2BA] sm:inline-block">
                {toolLabel}
              </span>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
