"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Lock, ShieldCheck, X } from "lucide-react";
import { buildSealedSecretUrl } from "@/lib/secretLink";
import type {
  AffidavitMeta,
  AppreciationEntry,
  CalendarItem,
  CoffeeQuestion,
  CoopActivityItem,
  CouponItem,
  DraftContent,
  KeepsakeCardData,
  LetterPackItem,
  MentalLoadDuty,
  PaperMood,
  PaperTheme,
  SparkPromptCard,
  StationeryFormat,
  StudioInputsState,
  TimelineMilestone,
} from "@/types/lovekarlo";

interface SecretLinkModalProps {
  open: boolean;
  onClose: () => void;
  inputs: StudioInputsState;
  format: StationeryFormat;
  paperTheme: PaperTheme;
  paperMood?: PaperMood;
  draft: DraftContent;
  calendarItems: CalendarItem[];
  affidavitMeta: AffidavitMeta;
  coupons?: CouponItem[];
  milestones?: TimelineMilestone[];
  letterPack?: LetterPackItem[];
  questions?: CoffeeQuestion[];
  mentalLoadDuties?: MentalLoadDuty[];
  appreciationEntries?: AppreciationEntry[];
  sparkCards?: SparkPromptCard[];
  coopActivities?: CoopActivityItem[];
  keepsakeCardData?: KeepsakeCardData;
  songWhisper?: string;
  deckTitle?: string;
  chapterLabel?: string;
}

export default function SecretLinkModal({
  open,
  onClose,
  inputs,
  format,
  paperTheme,
  paperMood,
  draft,
  calendarItems,
  affidavitMeta,
  coupons,
  milestones,
  letterPack,
  questions,
  mentalLoadDuties,
  appreciationEntries,
  sparkCards,
  coopActivities,
  keepsakeCardData,
  songWhisper,
  deckTitle,
  chapterLabel,
}: SecretLinkModalProps) {
  const [teaser, setTeaser] = useState("Tap the wax seal to read this privately.");
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pin, setPin] = useState("");
  const [pinHint, setPinHint] = useState("");
  const [secretUrl, setSecretUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function computeLink() {
      const origin = typeof window !== "undefined" ? window.location.origin : "https://lovekarlo.in";
      const cleanPin = pin.replace(/\D/g, "").slice(0, 4);
      const useLock = pinEnabled && cleanPin.length === 4;
      const resolvedFormat: StationeryFormat =
        inputs.tool === "coffee-questions" ? "question-deck" : format;

      const url = await buildSealedSecretUrl(
        origin,
        {
          v: 2,
          tool: inputs.tool,
          subMode: inputs.subMode,
          format: resolvedFormat,
          paperTheme,
          paperMood,
          stage: inputs.stage,
          voice: inputs.voice,
          generation: inputs.generation,
          recipientName: inputs.recipient.trim() || undefined,
          senderName: inputs.sender.trim() || undefined,
          draft,
          calendarItems: resolvedFormat === "grid-calendar" ? calendarItems : undefined,
          affidavitMeta: resolvedFormat === "official-stamp-paper" ? affidavitMeta : undefined,
          coupons: resolvedFormat === "coupon-tickets" ? coupons : undefined,
          couponValidity: resolvedFormat === "coupon-tickets" ? inputs.couponValidity : undefined,
          milestones: resolvedFormat.startsWith("timeline-") ? milestones : undefined,
          letterPack:
            inputs.tool === "love-letter" && inputs.letterPackMode === "pack"
              ? letterPack
              : undefined,
          questions: resolvedFormat === "question-deck" ? questions : undefined,
          mentalLoadDuties: resolvedFormat === "charter-ledger" ? mentalLoadDuties : undefined,
          appreciationEntries: resolvedFormat === "gratitude-receipt" ? appreciationEntries : undefined,
          sparkCards: resolvedFormat === "prompt-playbook" ? sparkCards : undefined,
          coopActivities: resolvedFormat === "activity-board" ? coopActivities : undefined,
          keepsakeCardData:
            resolvedFormat === "cassette-inlay" ||
            resolvedFormat === "retro-fold-card" ||
            resolvedFormat === "alignment-pact" ||
            resolvedFormat === "interactive-guess-card" ||
            resolvedFormat === "heirloom-memento"
              ? keepsakeCardData
              : undefined,
          songWhisper: songWhisper || undefined,
          deckTitle: resolvedFormat === "question-deck" ? deckTitle : undefined,
          chapterLabel: resolvedFormat === "book-page" ? chapterLabel : undefined,
          moodPreset: inputs.moodPreset,
          teaser: teaser.trim() || undefined,
        },
        useLock ? cleanPin : undefined,
        useLock ? pinHint : undefined
      );

      if (!cancelled) {
        setSecretUrl(url);
      }
    }

    computeLink();
    return () => {
      cancelled = true;
    };
  }, [
    open,
    inputs,
    format,
    paperTheme,
    draft,
    calendarItems,
    affidavitMeta,
    coupons,
    milestones,
    letterPack,
    questions,
    mentalLoadDuties,
    appreciationEntries,
    sparkCards,
    coopActivities,
    keepsakeCardData,
    songWhisper,
    deckTitle,
    chapterLabel,
    teaser,
    pinEnabled,
    pin,
    pinHint,
  ]);

  if (!open) return null;

  const handleCopy = async () => {
    if (!secretUrl) return;
    try {
      await navigator.clipboard.writeText(secretUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Create Secret Envelope Link"
    >
      <div className="w-full max-w-lg rounded-sm border border-white/20 bg-[#09090B] p-6 text-white shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-white/15 pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F4A2B0]">
              Zero-Database Secret Envelope
            </span>
            <h3 className="font-serif text-2xl font-semibold text-white">
              Seal &amp; Share Privately
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full border border-white/25 bg-black p-1.5 text-white hover:border-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-sm border border-white/15 bg-black p-3 text-xs text-neutral-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E8A849]" />
            <p>
              Everything is compressed into the URL fragment (<code>#e=...</code>). When locked,
              it is encrypted client-side using <strong>PBKDF2 + AES-GCM</strong>.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-200">
              Envelope front note (shown before opening)
            </label>
            <input
              type="text"
              value={teaser}
              onChange={(e) => setTeaser(e.target.value)}
              placeholder="Open only after 9 PM"
              className="w-full rounded-sm border border-white/20 bg-black px-3 py-2 text-sm text-white focus:border-white focus:outline-none"
            />
          </div>

          <div className="rounded-sm border border-white/15 bg-black p-3.5">
            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs font-semibold text-white">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#E8A849]" />
                Lock with a 4-digit passcode (AES-GCM encrypted)
              </span>
              <input
                type="checkbox"
                checked={pinEnabled}
                onChange={(e) => setPinEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#9F1239]"
              />
            </label>

            {pinEnabled ? (
              <div className="mt-3 space-y-2.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="Enter 4 digits (e.g., 1402)"
                  className="w-full rounded-sm border border-white/30 bg-[#09090B] px-3 py-2 font-mono text-sm tracking-[0.35em] text-white focus:border-white focus:outline-none"
                />
                <input
                  type="text"
                  value={pinHint}
                  onChange={(e) => setPinHint(e.target.value)}
                  placeholder="Passcode hint (e.g., The date of our Sector 29 coffee)"
                  className="w-full rounded-sm border border-white/20 bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-white focus:outline-none"
                />
                {pin.length > 0 && pin.length < 4 ? (
                  <p className="text-[11px] text-[#F87171]">
                    Enter all 4 digits to encrypt the envelope.
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-neutral-400">
              Generated Secret URL ({secretUrl.length} chars)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={secretUrl}
                className="flex-1 truncate rounded-sm border border-white/20 bg-black px-3 py-2 font-mono text-xs text-neutral-300"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#E8A849]/55 bg-[#9F1239] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#BE123C]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {secretUrl ? (
            <div className="flex justify-end pt-1">
              <a
                href={secretUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8A849] underline decoration-[#E8A849]/60 underline-offset-4 hover:text-[#F5D68A]"
              >
                <span>Preview Wax-Seal Envelope</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
