import { notFound, redirect } from "next/navigation";
import { getRomanceStage, ROMANCE_STAGES } from "@/data/romanceStages";
import { normalizeEra } from "@/lib/eraStore";

export function generateStaticParams() {
  return ROMANCE_STAGES.map((stage) => ({ slug: stage.slug }));
}

export default function StagePage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { era?: string | string[] };
}) {
  const stage = getRomanceStage(params.slug);
  if (!stage) {
    notFound();
  }
  const rawEra = Array.isArray(searchParams?.era) ? searchParams.era[0] : searchParams?.era;
  const normalizedEra = normalizeEra(rawEra);
  const query = new URLSearchParams();
  if (normalizedEra) query.set("era", normalizedEra);
  query.set("chapter", stage.slug);
  redirect(`/keepsakes?${query.toString()}`);
}
