"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, FileText, Heart, Lock, MailOpen, Music2, Smartphone } from "lucide-react";
import StationeryRenderer from "@/components/stationery/StationeryRenderer";
import CoffeeQuestionDeck from "@/components/studio/CoffeeQuestionDeck";
import WaxSeal from "@/components/stationery/WaxSeal";
import {
  buildKeepsakeDownloadFilename,
  exportElementToA4Pdf,
  exportElementToPng,
} from "@/lib/exportUtils";
import {
  extractTokenFromHash,
  getEnvelopeStorageKey,
  inspectEnvelopeToken,
  unlockEnvelopeWithPasscode,
  verifyPasscode,
} from "@/lib/secretLink";
import {
  GENERATION_META,
  PAPER_MOOD_META,
  PAPER_THEME_META,
  type EncryptedEnvelopeWrapper,
  type PaperMood,
  type PaperTheme,
  type SecretEnvelopePayload,
} from "@/types/lovekarlo";

interface LocalEnvelopeState {
  coupons: Record<string, string>;
  openedPack: Record<string, string>;
  calendarDone: Record<string, boolean>;
  affidavitVerdict: "pardoned" | "ice-cream-owed" | null;
  selectedGuessIndex: number | null;
  favoriteQuestionIds: string[];
  replyWhisper: string;
}

const EMPTY_LOCAL_STATE: LocalEnvelopeState = {
  coupons: {},
  openedPack: {},
  calendarDone: {},
  affidavitVerdict: null,
  selectedGuessIndex: null,
  favoriteQuestionIds: [],
  replyWhisper: "",
};

const QUICK_REPLY_WHISPERS = [
  "Smiling like an idiot right now",
  "Chai date pending on you",
  "Opened this at midnight",
  "Maaf kiya — ice cream still owed",
];

export default function SecretEnvelopeViewer() {
  const [status, setStatus] = useState<
    "loading" | "invalid" | "sealed" | "opening" | "opened"
  >("loading");
  const [payload, setPayload] = useState<SecretEnvelopePayload | null>(null);
  const [lockedWrapper, setLockedWrapper] = useState<EncryptedEnvelopeWrapper | null>(null);
  const [showPinInput, setShowPinInput] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinShake, setPinShake] = useState(false);
  const [pinAttempts, setPinAttempts] = useState(0);
  const [pinLockUntil, setPinLockUntil] = useState(0);
  const [pastedLink, setPastedLink] = useState("");
  const [pastedError, setPastedError] = useState<string | null>(null);
  const [hasBrokenHash, setHasBrokenHash] = useState(false);
  const [exportNote, setExportNote] = useState<string | null>(null);
  const [downloadTheme, setDownloadTheme] = useState<PaperTheme>("wine-noir");
  const [downloadMood, setDownloadMood] = useState<PaperMood | undefined>(undefined);

  // Multi-envelope Open When Pack state
  const [activePackIdx, setActivePackIdx] = useState<number | null>(null);
  const [questionView, setQuestionView] = useState<"deck" | "sheet">("deck");
  const [localState, setLocalState] = useState<LocalEnvelopeState>(EMPTY_LOCAL_STATE);
  const [storageKey, setStorageKey] = useState<string>("");

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const storyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    document.body.style.backgroundColor = "#090607";
    return () => {
      document.body.style.backgroundColor = prevBg;
    };
  }, []);

  const loadEnvelopeFromHash = (rawHash: string): boolean => {
    const key = getEnvelopeStorageKey(rawHash);
    setStorageKey(key);

    try {
      const saved = window.localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<LocalEnvelopeState> & Record<string, unknown>;
        if (parsed && typeof parsed === "object" && "coupons" in parsed) {
          setLocalState({
            coupons: (parsed.coupons as Record<string, string>) ?? {},
            openedPack: (parsed.openedPack as Record<string, string>) ?? {},
            calendarDone: (parsed.calendarDone as Record<string, boolean>) ?? {},
            affidavitVerdict: parsed.affidavitVerdict ?? null,
            selectedGuessIndex:
              typeof parsed.selectedGuessIndex === "number" ? parsed.selectedGuessIndex : null,
            favoriteQuestionIds: Array.isArray(parsed.favoriteQuestionIds)
              ? parsed.favoriteQuestionIds
              : [],
            replyWhisper: typeof parsed.replyWhisper === "string" ? parsed.replyWhisper : "",
          });
        } else if (parsed && typeof parsed === "object") {
          setLocalState({
            ...EMPTY_LOCAL_STATE,
            coupons: parsed as Record<string, string>,
          });
        }
      } else {
        setLocalState(EMPTY_LOCAL_STATE);
      }
    } catch {
      // Ignore storage errors
    }

    const inspected = inspectEnvelopeToken(rawHash);
    if (inspected.status === "invalid") {
      setLockedWrapper(null);
      setPayload(null);
      setHasBrokenHash(Boolean(rawHash.trim()));
      setStatus("invalid");
      return false;
    }

    setShowPinInput(false);
    setPinInput("");
    setPinError(null);
    setHasBrokenHash(false);

    if (inspected.status === "locked") {
      setPayload(null);
      setLockedWrapper(inspected.envelope);
      setStatus("sealed");
      return true;
    }

    setLockedWrapper(null);
    setPayload(inspected.payload);
    setDownloadTheme(inspected.payload.paperTheme);
    setDownloadMood(inspected.payload.paperMood);
    setStatus("sealed");
    return true;
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    loadEnvelopeFromHash(window.location.hash);
    const onHashChange = () => loadEnvelopeFromHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleOpenPastedLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pastedLink.trim();
    if (!trimmed) {
      setPastedError("Paste a Love Karlo link or the #e= token first.");
      return;
    }
    const hashIdx = trimmed.indexOf("#");
    const fragment =
      hashIdx >= 0
        ? trimmed.slice(hashIdx)
        : trimmed.startsWith("e=")
          ? `#${trimmed}`
          : `#e=${trimmed}`;
    const token = extractTokenFromHash(fragment);
    if (!token || !loadEnvelopeFromHash(fragment)) {
      setPastedError(
        "That link could not be decoded — check that the full #e= code was copied."
      );
      return;
    }
    setPastedError(null);
    try {
      window.history.replaceState(null, "", `#e=${token}`);
    } catch {
      // Ignore history restriction
    }
  };

  const persistLocalState = (updater: (prev: LocalEnvelopeState) => LocalEnvelopeState) => {
    setLocalState((prev) => {
      const next = updater(prev);
      if (storageKey) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  };

  const triggerUnfold = () => {
    setStatus("opening");
    setTimeout(() => {
      setStatus("opened");
    }, 700);
  };

  const triggerShakeError = (msg: string) => {
    setPinError(msg);
    setPinShake(true);
    setTimeout(() => setPinShake(false), 450);
  };

  const handleBreakSeal = async () => {
    const now = Date.now();
    if (now < pinLockUntil) {
      const waitSec = Math.ceil((pinLockUntil - now) / 1000);
      triggerShakeError(`Too many tries. Wait ${waitSec}s before trying again.`);
      return;
    }

    const recordBadPin = (defaultMsg: string) => {
      const next = pinAttempts + 1;
      setPinAttempts(next);
      if (next >= 5) {
        setPinLockUntil(Date.now() + 15_000);
        setPinAttempts(0);
        triggerShakeError("Too many incorrect passcodes. Please wait 15 seconds.");
      } else {
        triggerShakeError(defaultMsg);
      }
    };

    // Case A: AES-GCM encrypted v2 envelope
    if (lockedWrapper) {
      if (!showPinInput) {
        setShowPinInput(true);
        return;
      }
      const cleanPin = pinInput.replace(/\D/g, "");
      if (cleanPin.length !== 4) {
        triggerShakeError("Enter the 4-digit passcode to decrypt this envelope.");
        return;
      }
      const decrypted = await unlockEnvelopeWithPasscode(lockedWrapper, cleanPin);
      if (!decrypted) {
        recordBadPin("Incorrect passcode. Try again.");
        return;
      }
      setPinAttempts(0);
      setPinError(null);
      setPayload(decrypted);
      setDownloadTheme(decrypted.paperTheme);
      setDownloadMood(decrypted.paperMood);
      triggerUnfold();
      return;
    }

    // Case B: Legacy v1 SHA-256 PIN or unlocked payload
    if (!payload) return;
    if (payload.pinHash) {
      if (!showPinInput) {
        setShowPinInput(true);
        return;
      }
      if (pinInput.trim().length !== 4) {
        triggerShakeError("Enter the 4-digit passcode to unseal.");
        return;
      }
      const ok = await verifyPasscode(pinInput.trim(), payload.pinHash);
      if (!ok) {
        recordBadPin("Incorrect passcode. Try again.");
        return;
      }
    }
    setPinAttempts(0);
    setPinError(null);
    triggerUnfold();
  };

  const formatTodayShort = () =>
    new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "2-digit",
    });

  const handleRedeemCoupon = (couponId: string) => {
    const today = formatTodayShort();
    persistLocalState((prev) => {
      const coupons = { ...prev.coupons };
      if (coupons[couponId]) {
        delete coupons[couponId];
      } else {
        coupons[couponId] = today;
      }
      return { ...prev, coupons };
    });
  };

  const handleOpenPackEnvelope = (idx: number, envId: string) => {
    setActivePackIdx(idx);
    const today = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
    persistLocalState((prev) => ({
      ...prev,
      openedPack: prev.openedPack[envId] ? prev.openedPack : { ...prev.openedPack, [envId]: today },
    }));
  };

  const handleToggleCalendarItem = (itemId: string) => {
    persistLocalState((prev) => ({
      ...prev,
      calendarDone: {
        ...prev.calendarDone,
        [itemId]: !prev.calendarDone[itemId],
      },
    }));
  };

  const handleAffidavitVerdict = (verdict: "pardoned" | "ice-cream-owed") => {
    persistLocalState((prev) => ({
      ...prev,
      affidavitVerdict: prev.affidavitVerdict === verdict ? null : verdict,
    }));
  };

  const handleSelectGuess = (index: number) => {
    persistLocalState((prev) => ({
      ...prev,
      selectedGuessIndex: index,
    }));
  };

  const handleToggleFavoriteQuestion = (qId: string) => {
    persistLocalState((prev) => ({
      ...prev,
      favoriteQuestionIds: prev.favoriteQuestionIds.includes(qId)
        ? prev.favoriteQuestionIds.filter((x) => x !== qId)
        : [...prev.favoriteQuestionIds, qId],
    }));
  };

  const resolvedCalendarItems = useMemo(
    () =>
      (payload?.calendarItems ?? []).map((item) => ({
        ...item,
        completed:
          localState.calendarDone[item.id] !== undefined
            ? Boolean(localState.calendarDone[item.id])
            : item.completed,
      })),
    [payload?.calendarItems, localState.calendarDone]
  );

  const activePackLetter =
    payload?.letterPack && activePackIdx !== null
      ? payload.letterPack[activePackIdx]
      : null;

  const displayedDraft = activePackLetter ? activePackLetter.draft : payload?.draft;
  const storyExportDraft = displayedDraft ?? payload?.letterPack?.[0]?.draft;

  const handleDownloadPdf = async () => {
    if (!sheetRef.current || !displayedDraft) return;
    try {
      setExportNote("Preparing PDF...");
      const bgHex = downloadMood
        ? PAPER_MOOD_META[downloadMood].exportBgHex
        : PAPER_THEME_META[downloadTheme].exportBgHex;
      const pdfName = buildKeepsakeDownloadFilename({
        girlName: payload?.recipientName || recipientLabel,
        boyName: payload?.senderName || "Majnu",
        keepsakeName: displayedDraft.title,
        extension: "pdf",
      });
      await exportElementToA4Pdf(sheetRef.current, pdfName, bgHex);
      setExportNote("Saved A4 PDF");
    } catch {
      setExportNote("PDF export failed");
    } finally {
      setTimeout(() => setExportNote(null), 2200);
    }
  };

  const handleDownloadStory = async () => {
    if (!storyRef.current || !storyExportDraft) return;
    try {
      setExportNote("Preparing 9:16 Card...");
      const pngName = buildKeepsakeDownloadFilename({
        girlName: payload?.recipientName || recipientLabel,
        boyName: payload?.senderName || "Majnu",
        keepsakeName: storyExportDraft.title,
        extension: "png",
      });
      await exportElementToPng(storyRef.current, pngName);
      setExportNote("Saved 9:16 Card");
    } catch {
      setExportNote("Card export failed");
    } finally {
      setTimeout(() => setExportNote(null), 2200);
    }
  };

  const recipientLabel =
    lockedWrapper?.recipientName ||
    payload?.recipientName ||
    payload?.draft.salutation.replace(/^(Hey|To|Before)\s+/i, "").replace(/[,:()]/g, "").trim() ||
    "You";

  const isLocked = Boolean(lockedWrapper || payload?.pinHash);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#090607] text-[#F6EFE6] overflow-x-clip">
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        {status === "loading" ? (
          <p className="font-serif text-lg italic text-[#B8A9A1]">Unfolding envelope…</p>
        ) : null}

        {status === "invalid" ? (
          <div className="w-full max-w-md rounded-[3px] border border-[rgba(200,147,66,0.24)] bg-[#110B0D] p-7 text-center sm:p-9">
            <WaxSeal
              monogram={hasBrokenHash ? "?" : "LK"}
              tone={hasBrokenHash ? "gold" : "crimson"}
              size="md"
              className="mx-auto mb-5"
            />
            <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#C89342]">
              {hasBrokenHash ? "Envelope Link Incomplete" : "Private Envelope Desk"}
            </p>
            <h1
              style={{ textWrap: "balance" }}
              className="mt-2 font-serif text-2xl font-medium text-[#F6EFE6] sm:text-3xl"
            >
              {hasBrokenHash
                ? "This secret envelope could not be decoded"
                : "Unseal a keepsake link"}
            </h1>
            <p className="mt-2.5 text-xs leading-relaxed text-[#B8A9A1]">
              {hasBrokenHash
                ? "Secret Love Karlo links carry the encrypted letter after #e=. Ask the sender to copy the complete URL and paste it below."
                : "Secret Love Karlo links hold the entire keepsake locally inside the URL after #e=. Paste a shared link below to unfold it here."}
            </p>

            <form onSubmit={handleOpenPastedLink} className="mt-6 space-y-2.5 text-left">
              <label
                htmlFor="envelope-link-input"
                className="block text-[11px] font-medium text-[#D8CCC4]"
              >
                Secret link or #e= token
              </label>
              <input
                id="envelope-link-input"
                type="text"
                value={pastedLink}
                onChange={(e) => {
                  setPastedLink(e.target.value);
                  if (pastedError) setPastedError(null);
                }}
                placeholder="https://lovekarlo.in/open#e=…"
                className="w-full rounded-[3px] border border-[rgba(200,147,66,0.28)] bg-[#090607] px-3 py-2.5 font-mono text-base text-[#F6EFE6] placeholder:text-[#786861] focus:border-[#C89342] focus:outline-none focus:ring-1 focus:ring-[#C89342]/40 sm:text-xs"
              />
              {pastedError ? <p className="text-xs text-[#F28B82]">{pastedError}</p> : null}
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[3px] border border-[#C89342]/50 bg-[#8B1E3B] px-4 py-2.5 text-xs font-medium tracking-[0.04em] text-[#F6EFE6] transition-colors hover:bg-[#9E2445]"
              >
                <MailOpen className="h-3.5 w-3.5 text-[#D9A754]" />
                <span>Unfold envelope</span>
              </button>
            </form>

            <div className="mt-6 border-t border-[rgba(200,147,66,0.18)] pt-4">
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 text-xs text-[#D9A754] transition-colors hover:text-[#F6EFE6]"
              >
                <span>Or compose a new keepsake</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : null}

        {(status === "sealed" || status === "opening") && (payload || lockedWrapper) ? (
          <div className="w-full max-w-lg text-center">
            {/* Tactile Velvet Rose & Gold Sealed Envelope */}
            <div className="relative overflow-hidden rounded-[3px] border border-[#C89342]/55 bg-[#260811] px-6 pb-10 pt-20 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.85)] sm:px-10">
              {/* Triangular Envelope Flap */}
              <div
                className={`absolute inset-x-0 top-0 h-32 border-b border-[#C89342]/45 bg-[#360B18] ${
                  status === "opening" ? "animate-flap-open" : ""
                }`}
                style={{
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                }}
              />

              <div className="relative z-10 mt-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleBreakSeal}
                  aria-label="Tap wax seal to open envelope"
                  className={`group transition-transform hover:scale-105 focus:outline-none ${
                    status === "opening" ? "animate-seal-crack" : ""
                  }`}
                >
                  <WaxSeal monogram="LK" tone="crimson" size="lg" />
                </button>

                <p className="mt-6 font-sans text-[11px] uppercase tracking-[0.22em] text-[#D9A754]">
                  Private keepsake
                </p>
                <h1 className="mt-2 font-serif text-3xl font-medium text-[#F6EFE6]">
                  For {recipientLabel}
                </h1>
                <p className="mt-2 text-xs text-[#E8D8DC]/85">
                  {payload?.teaser ||
                    (isLocked
                      ? "Tap the wax seal to enter the 4-digit passcode."
                      : "Tap the wax seal above to break it open.")}
                </p>

                {isLocked && showPinInput ? (
                  <div className={`mt-5 w-full max-w-xs space-y-2 ${pinShake ? "animate-pin-shake" : ""}`}>
                    {lockedWrapper?.hint ? (
                      <p className="font-serif text-xs italic text-[#D9A754]">
                        Hint: {lockedWrapper.hint}
                      </p>
                    ) : null}
                    <div className="relative">
                      <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[#C89342]" />
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleBreakSeal();
                        }}
                        placeholder="4-digit PIN"
                        className="w-full rounded-[3px] border border-[#C89342]/55 bg-[#090607] py-2 pl-9 pr-3 text-center font-mono text-base tracking-[0.35em] text-[#F6EFE6] placeholder:tracking-normal focus:border-[#C89342] focus:outline-none sm:text-sm"
                      />
                    </div>
                    {pinError ? <p className="text-xs text-[#F28B82]">{pinError}</p> : null}
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={handleBreakSeal}
                  className="mt-6 inline-flex items-center gap-2 rounded-[3px] border border-[#C89342]/50 bg-[#8B1E3B] px-5 py-2.5 text-xs font-medium tracking-[0.05em] text-[#F6EFE6] transition-colors hover:bg-[#9E2445]"
                >
                  <MailOpen className="h-4 w-4 text-[#D9A754]" />
                  <span>{isLocked && !showPinInput ? "Unlock seal" : "Break seal & open"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* OPENED STATE */}
        {status === "opened" && payload ? (
          <div className="w-full space-y-6 animate-letter-rise">
            {/* Song Dedication Whisper */}
            {payload.songWhisper ? (
              <div className="mx-auto flex max-w-2xl items-center justify-center gap-2 rounded-[3px] border border-[rgba(200,147,66,0.28)] bg-[#140B0E] px-4 py-1.5 text-center text-xs text-[#D9A754]">
                <Music2 className="h-3.5 w-3.5 shrink-0 text-[#C89342]" />
                <span className="font-serif italic">{payload.songWhisper}</span>
              </div>
            ) : null}

            {/* Multi-Envelope Open When Spread */}
            {payload.letterPack && payload.letterPack.length > 0 && activePackIdx === null ? (
              <div className="space-y-6 text-center">
                <div>
                  <p className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#D8A89A]">
                    Open When Pack · For {recipientLabel}
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-medium text-[#F6EFE6]">
                    Open only the envelope tonight was written for.
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {payload.letterPack.map((env, idx) => {
                    const openedDate = localState.openedPack[env.id];
                    return (
                      <button
                        key={env.id}
                        type="button"
                        onClick={() => handleOpenPackEnvelope(idx, env.id)}
                        className={`group relative flex flex-col items-center justify-center rounded-[3px] border px-5 py-8 text-center transition-[border-color,transform] duration-200 hover:-translate-y-0.5 ${
                          openedDate
                            ? "border-[#C89342]/35 bg-[#160A0E] hover:border-[#C89342]"
                            : "border-[#C89342]/65 bg-[#2A0B14] hover:border-[#D9A754]"
                        }`}
                      >
                        <WaxSeal
                          monogram={openedDate ? "✓" : String(idx + 1)}
                          tone={openedDate ? "gold" : "crimson"}
                          size="sm"
                        />
                        <p className="mt-4 font-serif text-lg font-medium text-[#F6EFE6] group-hover:text-[#D9A754]">
                          {env.trigger}
                        </p>
                        <span className="mt-2 text-[11px] tracking-[0.04em] text-[#D9A754]/90">
                          {openedDate ? `Unsealed · ${openedDate} (Re-read)` : "Wax sealed — tap to open →"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : displayedDraft ? (
              <>
                {payload.letterPack && payload.letterPack.length > 0 ? (
                  <div className="mx-auto flex max-w-2xl justify-between">
                    <button
                      type="button"
                      onClick={() => setActivePackIdx(null)}
                      className="text-xs font-medium text-[#D9A754] transition-colors hover:text-[#F6EFE6]"
                    >
                      ← Back to all {payload.letterPack.length} envelopes
                    </button>
                  </div>
                ) : null}

                {payload.format === "question-deck" && payload.questions && payload.questions.length > 0 ? (
                  <div className="space-y-4">
                    <div className="mx-auto flex max-w-2xl items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#D9A754]">
                        {displayedDraft.title || payload.deckTitle || "25 Questions Over Chai & Coffee"}
                        {payload.generation ? ` · ${GENERATION_META[payload.generation].label}` : ""}
                      </span>
                      <div className="inline-flex rounded-[3px] border border-[rgba(200,147,66,0.24)] bg-[#110B0D] p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setQuestionView("deck")}
                          className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                            questionView === "deck" ? "bg-[#8B1E3B] text-[#F6EFE6]" : "text-[#B8A9A1]"
                          }`}
                        >
                          Flip Table
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuestionView("sheet")}
                          className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                            questionView === "sheet" ? "bg-[#8B1E3B] text-[#F6EFE6]" : "text-[#B8A9A1]"
                          }`}
                        >
                          All Cards Sheet
                        </button>
                      </div>
                    </div>

                    {questionView === "deck" ? (
                      <CoffeeQuestionDeck
                        questions={payload.questions}
                        favoriteIds={localState.favoriteQuestionIds}
                        onToggleFavorite={handleToggleFavoriteQuestion}
                        paperTheme={downloadTheme}
                        paperMood={downloadMood}
                        deckId={payload.questions[0]?.deckId ?? "arranged-courtship"}
                        draft={displayedDraft}
                      />
                    ) : null}

                    <div
                      ref={sheetRef}
                      className={questionView === "deck" ? "pointer-events-none fixed left-[-10000px] top-0 -z-50 w-[672px]" : ""}
                    >
                      <StationeryRenderer
                        format="question-deck"
                        paperTheme={downloadTheme}
                        paperMood={downloadMood}
                        draft={displayedDraft}
                        deckTitle={payload.deckTitle}
                        questions={payload.questions}
                        editable={false}
                      />
                    </div>
                  </div>
                ) : (
                  <div ref={sheetRef}>
                    <StationeryRenderer
                      format={payload.format}
                      paperTheme={downloadTheme}
                      paperMood={downloadMood}
                      draft={displayedDraft}
                      chapterLabel={payload.chapterLabel}
                      songWhisper={payload.songWhisper}
                      calendarItems={resolvedCalendarItems}
                      onCalendarToggle={handleToggleCalendarItem}
                      affidavitMeta={payload.affidavitMeta}
                      interactiveAffidavit={payload.format === "official-stamp-paper"}
                      affidavitVerdict={localState.affidavitVerdict}
                      onAffidavitVerdict={handleAffidavitVerdict}
                      coupons={payload.coupons}
                      couponValidity={payload.couponValidity}
                      redeemedCouponIds={localState.coupons}
                      interactiveRedeem={payload.format === "coupon-tickets"}
                      onRedeemCoupon={handleRedeemCoupon}
                      milestones={payload.milestones}
                      questions={payload.questions}
                      mentalLoadDuties={payload.mentalLoadDuties}
                      appreciationEntries={payload.appreciationEntries}
                      sparkCards={payload.sparkCards}
                      coopActivities={payload.coopActivities}
                      keepsakeCardData={payload.keepsakeCardData}
                      interactiveGuess={payload.format === "interactive-guess-card"}
                      selectedGuessIndex={localState.selectedGuessIndex ?? null}
                      onSelectGuessIndex={handleSelectGuess}
                      editable={false}
                    />
                  </div>
                )}

                {/* 1-Line Private Heart-Note Back (localStorage) */}
                <div className="mx-auto max-w-2xl rounded-[3px] border border-[rgba(200,147,66,0.22)] bg-[#110B0D] p-3.5 sm:p-4">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#F6EFE6]">
                    <Heart className="h-3.5 w-3.5 text-[#D8A89A]" />
                    <span>Keep a 1-line secret note on this keepsake</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {QUICK_REPLY_WHISPERS.map((note) => (
                      <button
                        key={note}
                        type="button"
                        onClick={() =>
                          persistLocalState((prev) => ({
                            ...prev,
                            replyWhisper: note,
                          }))
                        }
                        className={`rounded-[3px] border px-2.5 py-1 text-[11px] transition-colors ${
                          localState.replyWhisper === note
                            ? "border-[#C89342] bg-[#261319] font-medium text-[#F6EFE6]"
                            : "border-[rgba(200,147,66,0.2)] bg-[#090607] text-[#B8A9A1] hover:border-[#C89342]/45 hover:text-[#F6EFE6]"
                        }`}
                      >
                        {note}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={localState.replyWhisper}
                    onChange={(e) => {
                      const val = e.target.value;
                      persistLocalState((prev) => ({ ...prev, replyWhisper: val }));
                    }}
                    placeholder="Write a tiny secret note for next time you reopen this…"
                    className="mt-2.5 w-full rounded-[3px] border border-[rgba(200,147,66,0.24)] bg-[#090607] px-3 py-2 text-base text-[#F6EFE6] placeholder:text-[#786861] focus:border-[#C89342] focus:outline-none sm:text-xs"
                  />
                </div>

                {/* Recipient Theme Switcher + Save / Download Copy */}
                <div className="mx-auto max-w-2xl space-y-3 rounded-[3px] border border-[rgba(200,147,66,0.2)] bg-[#110B0D] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-medium tracking-[0.04em] text-[#B8A9A1]">
                      Paper style
                    </span>
                    {(Object.keys(PAPER_THEME_META) as PaperTheme[]).map((tid) => (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => {
                          setDownloadTheme(tid);
                          setDownloadMood(undefined);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          downloadTheme === tid
                            ? "border-[#C89342] bg-[#261319] text-[#F6EFE6]"
                            : "border-[rgba(200,147,66,0.2)] bg-[#090607] text-[#B8A9A1] hover:border-[#C89342]/45 hover:text-[#F6EFE6]"
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-white/30"
                          style={{ backgroundColor: PAPER_THEME_META[tid].swatchBg }}
                        />
                        <span>{PAPER_THEME_META[tid].shortLabel}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(200,147,66,0.18)] pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDownloadPdf}
                        className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(200,147,66,0.28)] bg-[#090607] px-3 py-2 text-xs font-medium text-[#F6EFE6] transition-colors hover:border-[#C89342]"
                      >
                        <FileText className="h-3.5 w-3.5 text-[#C89342]" />
                        <span>Save A4 PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadStory}
                        className="inline-flex items-center gap-1.5 rounded-[3px] border border-[rgba(200,147,66,0.28)] bg-[#090607] px-3 py-2 text-xs font-medium text-[#F6EFE6] transition-colors hover:border-[#C89342]"
                      >
                        <Smartphone className="h-3.5 w-3.5 text-[#C89342]" />
                        <span>Save 1080p Card</span>
                      </button>
                      {exportNote ? (
                        <span className="text-xs font-medium text-[#D9A754]">{exportNote}</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none fixed left-[-10000px] top-0 -z-50 w-[540px]" aria-hidden="true">
                  <div ref={storyRef}>
                    {storyExportDraft ? (
                      <StationeryRenderer
                        format={payload.format}
                        paperTheme={downloadTheme}
                        paperMood={downloadMood}
                        draft={storyExportDraft}
                        chapterLabel={payload.chapterLabel}
                        songWhisper={payload.songWhisper}
                        deckTitle={payload.deckTitle}
                        calendarItems={resolvedCalendarItems}
                        affidavitMeta={payload.affidavitMeta}
                        affidavitVerdict={localState.affidavitVerdict}
                        coupons={payload.coupons}
                        couponValidity={payload.couponValidity}
                        redeemedCouponIds={localState.coupons}
                        milestones={payload.milestones}
                        questions={payload.questions}
                        mentalLoadDuties={payload.mentalLoadDuties}
                        appreciationEntries={payload.appreciationEntries}
                        editable={false}
                        exportVariant="story-9-16"
                      />
                    ) : null}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </main>

      <footer className="border-t border-[rgba(200,147,66,0.2)] px-4 py-5 text-center text-xs text-[#B8A9A1]">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-center gap-1 sm:flex-row sm:gap-2">
          <span>Sealed privately on Love Karlo — nothing is stored on any server.</span>
          <Link
            href="/studio"
            className="whitespace-nowrap font-medium text-[#F6EFE6] underline decoration-[#C89342]/50 underline-offset-4 transition-colors hover:text-[#D9A754]"
          >
            Write one back →
          </Link>
        </div>
      </footer>
    </div>
  );
}
