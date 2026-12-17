"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, Lock, X } from "lucide-react";
import StationeryRenderer from "@/components/stationery/StationeryRenderer";
import WaxSeal from "@/components/stationery/WaxSeal";
import { ERA_FORM_CONFIG, getSamplesForEra } from "@/data/eraCatalog";
import { extractTokenFromHash, inspectEnvelopeToken } from "@/lib/secretLink";
import { GENERATION_META, type GenerationVibe, type SamplePreset } from "@/types/lovekarlo";

export type StemModalKind = "samples" | "secret-link" | "privacy" | "about" | null;

interface StemModalsProps {
  activeModal: StemModalKind;
  era?: GenerationVibe | null;
  onClose: () => void;
  onNavigateWithFade: (href: string) => void;
}

export default function StemModals({
  activeModal,
  era = "millennial",
  onClose,
  onNavigateWithFade,
}: StemModalsProps) {
  const router = useRouter();
  const [selectedSample, setSelectedSample] = useState<SamplePreset | null>(null);
  const [rawLinkInput, setRawLinkInput] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);

  if (!activeModal) return null;

  const activeEra: GenerationVibe = era ?? "millennial";
  const eraSamples = getSamplesForEra(activeEra);
  const eraDefaults = ERA_FORM_CONFIG[activeEra];

  const handleOpenSecretLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rawLinkInput.trim();
    if (!trimmed) {
      setLinkError("Paste a Love Karlo Secret Link or #e=... token.");
      return;
    }

    const hashPart = trimmed.includes("#") ? trimmed.slice(trimmed.indexOf("#")) : trimmed;
    const inspected = inspectEnvelopeToken(hashPart);
    if (inspected.status === "invalid") {
      setLinkError("That link or token looks incomplete. Ask the sender to copy the full link.");
      return;
    }

    const token = extractTokenFromHash(hashPart);
    setLinkError(null);
    onClose();
    router.push(`/open#e=${token}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-white/20 bg-[#09090B] p-5 text-white shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            setSelectedSample(null);
            onClose();
          }}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full border border-white/25 bg-black p-1.5 text-white hover:border-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* 1. SAMPLE KEEPSAKES GALLERY */}
        {activeModal === "samples" ? (
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F4A2B0]">
              {GENERATION_META[activeEra].label} Archive
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">
              {selectedSample ? selectedSample.headline : "Sample Keepsakes"}
            </h2>

            {!selectedSample ? (
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                {eraSamples.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => setSelectedSample(sample)}
                    className="group flex flex-col justify-between rounded-sm border border-white/20 bg-black p-4 text-left transition-all hover:border-[#E8A849]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-white/25 bg-[#09090B] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#F5D68A]">
                          {sample.badge}
                        </span>
                        <Eye className="h-3.5 w-3.5 text-[#E8A849] opacity-75 group-hover:opacity-100" />
                      </div>
                      <h3 className="mt-3 font-serif text-lg font-semibold text-white">
                        {sample.headline}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                        {sample.subtitle}
                      </p>
                    </div>
                    <p className="mt-3 border-t border-white/15 pt-2.5 font-serif text-xs italic text-neutral-300 line-clamp-2">
                      &ldquo;{sample.draft.paragraphs[0]}&rdquo;
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                <StationeryRenderer
                  format={selectedSample.format}
                  paperTheme={selectedSample.paperTheme}
                  draft={selectedSample.draft}
                  calendarItems={selectedSample.calendarItems}
                  affidavitMeta={selectedSample.affidavitMeta}
                  mentalLoadDuties={
                    selectedSample.tool === "mental-load"
                      ? eraDefaults.defaultMentalLoadDuties.map((d) => ({
                          ...d,
                          owner: d.owner
                            .replace(/\{sender\}/g, selectedSample.inputs.sender)
                            .replace(/\{recipient\}/g, selectedSample.inputs.recipient),
                        }))
                      : undefined
                  }
                  appreciationEntries={
                    selectedSample.tool === "appreciation-audit"
                      ? eraDefaults.defaultAppreciationEntries
                      : undefined
                  }
                  editable={false}
                />
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedSample(null)}
                    className="text-xs font-semibold text-neutral-400 underline underline-offset-4 hover:text-white"
                  >
                    ← Back to all samples
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateWithFade(
                        `/studio?tool=${selectedSample.tool}&sample=${selectedSample.id}&era=${activeEra}&theme=crimson-velvet`
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-sm border border-[#E8A849]/55 bg-[#9F1239] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#BE123C]"
                  >
                    <span>Open &amp; Customize in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {/* 2. OPEN A SECRET LINK */}
        {activeModal === "secret-link" ? (
          <div className="mx-auto max-w-lg py-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#F4A2B0]">
              Zero-Server Envelope
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-white">
              Open a Secret Link
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              Paste a Love Karlo Secret Link (or the <code>#e=...</code> payload) someone sent you.
              If it is protected by a 4-digit passcode, you will enter it on the wax seal.
            </p>

            <form onSubmit={handleOpenSecretLink} className="mt-5 space-y-3">
              <textarea
                rows={3}
                value={rawLinkInput}
                onChange={(e) => setRawLinkInput(e.target.value)}
                placeholder="https://lovekarlo.in/open#e=N4Ig..."
                className="w-full rounded-sm border border-white/25 bg-black p-3 font-mono text-xs text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
              />
              {linkError ? <p className="text-xs text-[#F87171]">{linkError}</p> : null}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#E8A849]/55 bg-[#9F1239] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#BE123C]"
                >
                  <span>Unfold Envelope</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {/* 3. PRIVACY: NOTHING SAVED */}
        {activeModal === "privacy" ? (
          <div className="mx-auto max-w-lg py-2">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black px-3 py-1 text-xs font-medium text-white">
              <Lock className="h-3.5 w-3.5 text-[#E8A849]" />
              <span>Privacy: Local Only</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-white">
              Nothing saved. Zero logins.
            </h2>
            <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-neutral-300">
              <p>
                Love Karlo has no accounts, no user database, and no draft history stored on a server.
              </p>
              <p>
                Every Secret Link compresses (and optionally PBKDF2 + AES-GCM encrypts) your
                letter directly into the URL fragment (<code>#e=...</code>), which browsers never
                transmit over HTTP requests.
              </p>
              <p>
                Every word on your keepsake sheet stays directly editable in your browser with zero
                server storage.
              </p>
            </div>
          </div>
        ) : null}

        {/* 4. ABOUT LOVE KARLO */}
        {activeModal === "about" ? (
          <div className="mx-auto max-w-lg py-2">
            <div className="mb-4 flex items-center gap-3">
              <WaxSeal monogram="LK" size="sm" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4A2B0]">
                  About Love Karlo
                </p>
                <h2 className="font-serif text-2xl font-semibold text-white">
                  Love Karlo — Small details, kept well.
                </h2>
              </div>
            </div>
            <div className="space-y-2.5 text-sm leading-relaxed text-neutral-300">
              <p>
                Most romantic writing apps sound like imported greeting cards. Love Karlo is built for
                Indian stories—yellow kurtas in monsoon traffic, filter coffee at fancy cafés, and
                playful ₹100 stamp-paper apologies witnessed by Chai.
              </p>
              <p>
                Every word on the page stays directly editable before you export an A4 PDF, a 9:16
                WhatsApp card, or a wax-sealed Secret Link.
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
