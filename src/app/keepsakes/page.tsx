import KeepsakesDirectoryView from "@/components/keepsakes/KeepsakesDirectoryView";
import type { KeepsakeIntentTag, KeepsakeOutputTag } from "@/data/keepsakeTags";
import { normalizeEra } from "@/lib/eraStore";
import type { RomanceStageSlug } from "@/types/lovekarlo";

const VALID_CHAPTERS = new Set<RomanceStageSlug>([
  "the-spark",
  "dating",
  "first-year",
  "proposal",
  "marriage",
  "lifetime",
]);

const VALID_INTENTS = new Set<KeepsakeIntentTag>([
  "break-the-ice",
  "plan-dates",
  "repair-align",
  "gift-frame",
]);

const VALID_OUTPUTS = new Set<KeepsakeOutputTag>([
  "print-frame",
  "secret-link",
  "play-together",
]);

function firstParam(val?: string | string[]): string | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

export default function KeepsakesPage({
  searchParams,
}: {
  searchParams?: {
    era?: string | string[];
    chapter?: string | string[];
    intent?: string | string[];
    output?: string | string[];
  };
}) {
  const era = normalizeEra(firstParam(searchParams?.era));
  const rawChapter = firstParam(searchParams?.chapter) as RomanceStageSlug | null;
  const rawIntent = firstParam(searchParams?.intent) as KeepsakeIntentTag | null;
  const rawOutput = firstParam(searchParams?.output) as KeepsakeOutputTag | null;

  return (
    <KeepsakesDirectoryView
      initialEra={era}
      initialChapter={rawChapter && VALID_CHAPTERS.has(rawChapter) ? rawChapter : null}
      initialIntent={rawIntent && VALID_INTENTS.has(rawIntent) ? rawIntent : null}
      initialOutput={rawOutput && VALID_OUTPUTS.has(rawOutput) ? rawOutput : null}
    />
  );
}
