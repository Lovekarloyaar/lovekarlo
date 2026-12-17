import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#090607] px-6 text-center text-[#F6EFE6]">
      <div className="max-w-md space-y-4 rounded-lg border border-[rgba(200,147,66,0.25)] bg-[#110B0D] p-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C89342]">
          404 · Page Not Found
        </p>
        <h1 className="font-serif text-3xl font-medium text-[#F6EFE6]">
          This page drifted out of the courtyard
        </h1>
        <p className="text-xs leading-relaxed text-[#B8A9A1]">
          Check the link or return to the Couple Homepage to open chapters and keepsakes.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center rounded-full bg-[#8B1E3B] px-5 py-2 font-serif text-sm font-medium text-[#FCF7F5] transition-colors hover:bg-[#6E152D]"
          >
            ← Couple Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
