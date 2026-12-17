import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ERA_FORM_CONFIG,
  ERA_KEEPSAKE_CATALOG,
  ERA_SAMPLE_LIBRARY,
  getAllKeepsakesForEra,
  getEraToolDefaults,
  getStageConfigForEra,
} from "@/data/eraCatalog";
import { KEEPSAKE_BLUEPRINTS } from "@/data/keepsakeBlueprints";
import {
  ALL_KEEPSAKE_TAG_IDS,
  ALL_TAGGED_KEEPSAKES,
  filterKeepsakes,
  getAvailableFilterGroups,
  getKeepsakeStudioHref,
  resolveKeepsakeFilterState,
} from "@/data/keepsakeTags";
import { ROMANCE_STAGES, buildStageStudioHref } from "@/data/romanceStages";
import { synthesizeDraft } from "@/lib/draftSynthesizer";
import { normalizeEra } from "@/lib/eraStore";
import { buildKeepsakeDownloadFilename } from "@/lib/exportUtils";
import { findBannedPhrases } from "@/lib/promptEngine";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import { buildSealedSecretUrl, decodeEnvelopePayload } from "@/lib/secretLink";
import type { GenerationVibe } from "@/types/lovekarlo";

const ERAS: GenerationVibe[] = ["gen-z", "millennial", "80s-ashiq"];

describe("3-Era Reimagined Architecture, Option Pruning & Research Keepsakes", () => {
  it("normalizes only valid eras cleanly", () => {
    expect(normalizeEra("gen-z")).toBe("gen-z");
    expect(normalizeEra("millennial")).toBe("millennial");
    expect(normalizeEra("80s-ashiq")).toBe("80s-ashiq");
    expect(normalizeEra("90s")).toBeNull();
    expect(normalizeEra(null)).toBeNull();
  });

  it("provides distinct era-specific titles, shayari, and minimum 20 keepsakes for every era", () => {
    const sparkBase = ROMANCE_STAGES[0];
    const titles = ERAS.map((era) => getStageConfigForEra(sparkBase, era).subtitle);
    expect(new Set(titles).size).toBe(3);

    for (const era of ERAS) {
      expect(ERA_KEEPSAKE_CATALOG[era].length).toBeGreaterThanOrEqual(20);
      const keepsakes = getAllKeepsakesForEra(era);
      expect(keepsakes.length).toBeGreaterThanOrEqual(20);
      expect(keepsakes.some((k) => k.tool === "mental-load")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "appreciation-audit")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "spark-playbook")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "coop-dates")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "mixtape-card")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "retro-frame")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "alignment-pact")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "guess-card")).toBe(true);
      expect(keepsakes.some((k) => k.tool === "heirloom-memento")).toBe(true);
      expect(ERA_SAMPLE_LIBRARY[era]).toHaveLength(3);
    }
  });

  it("prunes voice options appropriately per era", () => {
    expect(ERA_FORM_CONFIG["gen-z"].availableVoices).toEqual(["natural-hinglish", "witty-banter"]);
    expect(ERA_FORM_CONFIG["millennial"].availableVoices).toEqual([
      "clean-english",
      "natural-hinglish",
      "witty-banter",
    ]);
    expect(ERA_FORM_CONFIG["80s-ashiq"].availableVoices).toEqual([
      "poetic-urdu",
      "clean-english",
    ]);
  });

  it("synthesizes mental-load and appreciation-audit across all 3 eras with anti-cringe compliance", () => {
    const titlesML = new Set<string>();
    const titlesAA = new Set<string>();

    for (const era of ERAS) {
      const mlArtifact = synthesizeDraft({
        ...DEFAULT_TOOL_INPUTS["mental-load"],
        generation: era,
        sender: "Kian",
        recipient: "Zoya",
        mentalLoadFocus: "Groceries & weekend plans",
      });
      expect(mlArtifact.mentalLoadDuties?.length).toBeGreaterThanOrEqual(5);
      expect(mlArtifact.mentalLoadDuties?.some((d) => d.owner.includes("Kian"))).toBe(true);
      expect(findBannedPhrases(mlArtifact.draft.paragraphs.join(" "))).toEqual([]);
      titlesML.add(mlArtifact.draft.paragraphs.join(" "));

      const aaArtifact = synthesizeDraft({
        ...DEFAULT_TOOL_INPUTS["appreciation-audit"],
        generation: era,
        sender: "Zoya",
        recipient: "Kian",
        appreciationFocus: "Checking home safely every evening",
      });
      expect(aaArtifact.appreciationEntries?.length).toBeGreaterThanOrEqual(5);
      expect(aaArtifact.appreciationEntries?.[0].notice).toContain("Checking home safely");
      expect(findBannedPhrases(aaArtifact.draft.paragraphs.join(" "))).toEqual([]);
      titlesAA.add(aaArtifact.draft.paragraphs.join(" "));
    }

    expect(titlesML.size).toBe(3);
    expect(titlesAA.size).toBe(3);
  });

  it("propagates ?era= into studio URLs and round-trips mental-load & appreciation Secret Links", async () => {
    const marriageStage = ROMANCE_STAGES.find((s) => s.slug === "marriage")!;
    const resolvedMarriage = getStageConfigForEra(marriageStage, "80s-ashiq");
    const url = buildStageStudioHref({
      stage: resolvedMarriage,
      rec: resolvedMarriage.highlightedTools[0],
      era: "80s-ashiq",
    });
    expect(url).toContain("era=80s-ashiq");

    const charter = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["mental-load"],
      generation: "gen-z",
      sender: "Aarav",
      recipient: "Tara",
    });
    const secretUrl = await buildSealedSecretUrl("https://lovekarlo.in", {
      v: 2,
      tool: "mental-load",
      subMode: "apology-affidavit",
      format: "charter-ledger",
      paperTheme: "obsidian-gold",
      stage: "married",
      voice: "natural-hinglish",
      generation: "gen-z",
      draft: charter.draft,
      mentalLoadDuties: charter.mentalLoadDuties,
    });
    const hash = secretUrl.split("#e=")[1];
    const payload = decodeEnvelopePayload(hash);
    expect(payload?.tool).toBe("mental-load");
    expect(payload?.mentalLoadDuties).toHaveLength(6);
    expect(payload?.generation).toBe("gen-z");
  });

  it("ensures fluent, era-authentic copy without broken templates across all 15 tools and 3 eras", () => {
    for (const era of ERAS) {
      for (const tool of [
        "first-memory",
        "love-letter",
        "date-affidavit",
        "coupon-book",
        "timeline-poster",
        "coffee-questions",
        "mental-load",
        "appreciation-audit",
        "spark-playbook",
        "coop-dates",
        "mixtape-card",
        "retro-frame",
        "alignment-pact",
        "guess-card",
        "heirloom-memento",
      ] as const) {
        const eraDefaults = getEraToolDefaults(era);
        const res = synthesizeDraft({
          ...DEFAULT_TOOL_INPUTS[tool],
          ...eraDefaults,
          tool,
          subMode: tool === "date-affidavit" ? "apology-affidavit" : "date-calendar",
          generation: era,
          voice: era === "80s-ashiq" ? "poetic-urdu" : era === "gen-z" ? "natural-hinglish" : "clean-english",
        });
        const joined = [
          res.draft.title,
          res.draft.date_stamp,
          res.draft.salutation,
          ...res.draft.paragraphs,
          res.draft.sign_off,
          res.draft.postscript ?? "",
        ].join(" ");
        expect(joined).not.toMatch(/our city ke/i);
        expect(joined).not.toMatch(/qubool karta hoon ki\s+[A-Z]/);
        expect(joined).not.toMatch(/—\s*I\s+[a-z]/);
        expect(joined).not.toMatch(/\bse Taaza\b/);
        expect(joined).not.toMatch(/P\.S\..*P\.S\./);
        expect(joined).not.toContain("[object Object]");
        expect(joined).not.toContain("undefined");
      }
    }
  });

  it("synthesizes spark-playbook & coop-dates per era with Secret Link roundtrip", async () => {
    const playbookTitles = new Set<string>();
    const coopTitles = new Set<string>();

    for (const era of ERAS) {
      const sp = synthesizeDraft({
        ...DEFAULT_TOOL_INPUTS["spark-playbook"],
        ...getEraToolDefaults(era),
        tool: "spark-playbook",
        generation: era,
      });
      expect(sp.sparkCards).toHaveLength(5);
      playbookTitles.add(sp.draft.title);
      const spAllText = [sp.draft.title, ...(sp.sparkCards ?? []).map((c) => `${c.opener} ${c.whyItWorks}`)].join(" ");
      expect(findBannedPhrases(spAllText)).toEqual([]);

      const cd = synthesizeDraft({
        ...DEFAULT_TOOL_INPUTS["coop-dates"],
        ...getEraToolDefaults(era),
        tool: "coop-dates",
        generation: era,
      });
      expect(cd.coopActivities).toHaveLength(6);
      coopTitles.add(cd.draft.title);
      const cdAllText = [cd.draft.title, ...(cd.coopActivities ?? []).map((q) => `${q.title} ${q.rule} ${q.stakes}`)].join(" ");
      expect(findBannedPhrases(cdAllText)).toEqual([]);
    }

    expect(playbookTitles.size).toBe(3);
    expect(coopTitles.size).toBe(3);

    const genzCoop = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["coop-dates"],
      generation: "gen-z",
    });
    const secretUrl = await buildSealedSecretUrl("https://lovekarlo.in", {
      v: 2,
      tool: "coop-dates",
      subMode: "apology-affidavit",
      format: "activity-board",
      paperTheme: "wine-noir",
      stage: "dating",
      voice: "natural-hinglish",
      generation: "gen-z",
      draft: genzCoop.draft,
      coopActivities: genzCoop.coopActivities,
    });
    const payload = decodeEnvelopePayload(secretUrl.split("#e=")[1]);
    expect(payload?.tool).toBe("coop-dates");
    expect(payload?.coopActivities).toHaveLength(6);
  });

  it("synthesizes all 27 era keepsake blueprints cleanly with interactive Secret Link roundtrip", async () => {
    expect(KEEPSAKE_BLUEPRINTS).toHaveLength(27);

    for (const bp of KEEPSAKE_BLUEPRINTS) {
      const artifact = synthesizeDraft({
        ...DEFAULT_TOOL_INPUTS[bp.tool],
        ...getEraToolDefaults(bp.era),
        tool: bp.tool,
        generation: bp.era,
        blueprintPreset: bp.id,
      });
      expect(artifact.keepsakeCardData?.presetId).toBe(bp.id);
      expect(artifact.keepsakeCardData?.items.length).toBeGreaterThanOrEqual(3);
      const fullCopy = [
        artifact.draft.title,
        artifact.draft.salutation,
        ...artifact.draft.paragraphs,
        artifact.draft.sign_off,
        artifact.draft.postscript ?? "",
        ...(artifact.keepsakeCardData?.items.map((it) => `${it.label} ${it.value} ${it.meta ?? ""}`) ?? []),
        artifact.keepsakeCardData?.secretRevealNote ?? "",
      ].join(" ");
      expect(findBannedPhrases(fullCopy)).toEqual([]);
      expect(fullCopy).not.toContain("[object Object]");
      expect(fullCopy).not.toContain("undefined");
    }

    const secretGuess = synthesizeDraft({
      ...DEFAULT_TOOL_INPUTS["guess-card"],
      generation: "gen-z",
      blueprintPreset: "two-truths-lie",
      secretBluffIndex: 1,
    });
    const secretUrl = await buildSealedSecretUrl("https://lovekarlo.in", {
      v: 2,
      tool: "guess-card",
      subMode: "apology-affidavit",
      format: "interactive-guess-card",
      paperTheme: "wine-noir",
      stage: "crush",
      voice: "witty-banter",
      generation: "gen-z",
      draft: secretGuess.draft,
      keepsakeCardData: secretGuess.keepsakeCardData,
    });
    const decoded = decodeEnvelopePayload(secretUrl.split("#e=")[1]);
    expect(decoded?.tool).toBe("guess-card");
    expect(decoded?.keepsakeCardData?.secretAnswerIndex).toBe(1);
    expect(decoded?.keepsakeCardData?.items).toHaveLength(3);
  });

  it("assigns a compact 16-tag vocabulary with at least 4 orthogonal tags per keepsake across all 60 items", () => {
    expect(ALL_KEEPSAKE_TAG_IDS.length).toBeLessThanOrEqual(16);
    expect(ALL_TAGGED_KEEPSAKES).toHaveLength(60);

    for (const entry of ALL_TAGGED_KEEPSAKES) {
      expect(entry.tags.length).toBeGreaterThanOrEqual(4);
      expect(entry.chapters.length).toBeGreaterThanOrEqual(1);
      expect(entry.intents.length).toBeGreaterThanOrEqual(1);
      expect(entry.outputs.length).toBeGreaterThanOrEqual(1);
      expect(entry.tags).toContain(entry.era);
      const studioHref = getKeepsakeStudioHref(entry, false);
      expect(studioHref).toContain(`era=${entry.era}`);
      expect(studioHref).toContain(`stage=${entry.primaryStage}`);
    }

    const genzIceBreakers = filterKeepsakes({
      era: "gen-z",
      chapter: "the-spark",
      intent: "break-the-ice",
    });
    expect(genzIceBreakers.length).toBeGreaterThanOrEqual(3);
    expect(genzIceBreakers.every((k) => k.era === "gen-z")).toBe(true);

    const marriageRepair = filterKeepsakes({
      era: "millennial",
      chapter: "marriage",
      intent: "repair-align",
    });
    expect(marriageRepair.length).toBeGreaterThanOrEqual(4);
  });

  it("ensures synthesized keepsake outputs across all tools & eras omit app promos or sender UI instructions", () => {
    const legacyBrand = "kis" + "sa";
    const unwantedSnippets = [
      "Printed from the Archive",
      "Customize any statement",
      "toggle which line",
      "Keptsafe",
      "Tap To Guess On Secret Link",
      "1080p Archival Card",
      "Nothing Saved • Everything Free",
      "Tap any ticket inside a Secret Link",
    ];
    for (const entry of ALL_TAGGED_KEEPSAKES) {
      const rec = entry.recommendation;
      const artifact = synthesizeDraft({
        ...DEFAULT_TOOL_INPUTS[rec.tool],
        ...getEraToolDefaults(entry.era),
        tool: rec.tool,
        subMode: rec.subMode ?? DEFAULT_TOOL_INPUTS[rec.tool].subMode,
        generation: entry.era,
        blueprintPreset: rec.presetKey,
      });
      const serialized = JSON.stringify(artifact);
      expect(serialized.toLowerCase()).not.toContain(legacyBrand);
      for (const snippet of unwantedSnippets) {
        expect(serialized).not.toContain(snippet);
      }
    }
  });

  it("ensures all 60 keepsake poster WebPs exist, are unique, and stay lightweight (<= 60 KB)", () => {
    const posterDir = path.resolve(process.cwd(), "public", "posters");
    const seenHashes = new Set<string>();
    for (const entry of ALL_TAGGED_KEEPSAKES) {
      const filePath = path.join(posterDir, `${entry.id}.webp`);
      expect(fs.existsSync(filePath)).toBe(true);
      const buf = fs.readFileSync(filePath);
      expect(buf.byteLength).toBeGreaterThan(1500);
      expect(buf.byteLength).toBeLessThanOrEqual(60 * 1024);
      seenHashes.add(crypto.createHash("sha256").update(buf).digest("hex"));
    }
    expect(seenHashes.size).toBe(60);
  });

  it("prunes filter dropdown options per chapter/era so zero-match tags never appear and auto-resets stale filters", () => {
    const lifetimeGroups = getAvailableFilterGroups({
      era: "all",
      chapter: "lifetime",
      intent: "all",
      output: "all",
    });
    const lifetimeGoalIds =
      lifetimeGroups.find((g) => g.category === "intent")?.options.map((o) => o.id) ?? [];
    const lifetimeOutputIds =
      lifetimeGroups.find((g) => g.category === "output")?.options.map((o) => o.id) ?? [];
    expect(lifetimeGoalIds).not.toContain("break-the-ice");
    expect(lifetimeOutputIds).not.toContain("play-together");

    const proposal80sGroups = getAvailableFilterGroups({
      era: "80s-ashiq",
      chapter: "proposal",
      intent: "all",
      output: "all",
    });
    expect(
      proposal80sGroups.find((g) => g.category === "output")?.options.map((o) => o.id)
    ).toEqual(["print-frame"]);

    // Exhaustive guard: every option offered under any (era, chapter) has >= 1 matching keepsake
    for (const era of ["all", ...ERAS] as const) {
      for (const ch of ROMANCE_STAGES.map((s) => s.slug)) {
        const groups = getAvailableFilterGroups({
          era,
          chapter: ch,
          intent: "all",
          output: "all",
        });
        for (const group of groups) {
          for (const opt of group.options) {
            const count = filterKeepsakes({
              era,
              chapter: ch,
              [group.category]: opt.id,
            }).length;
            expect(count).toBeGreaterThanOrEqual(1);
          }
        }
      }
    }

    // Chapter dropdown keeps sibling chapters accessible when an intent is active
    const sparkIceGroups = getAvailableFilterGroups({
      era: "gen-z",
      chapter: "the-spark",
      intent: "break-the-ice",
      output: "all",
    });
    expect(
      sparkIceGroups.find((g) => g.category === "chapter")?.options.map((o) => o.id)
    ).toContain("lifetime");

    const resolved = resolveKeepsakeFilterState(
      {
        era: "gen-z",
        chapter: "the-spark",
        intent: "break-the-ice",
        output: "play-together",
      },
      { chapter: "marriage" }
    );
    expect(resolved.chapter).toBe("marriage");
    expect(resolved.intent).toBe("all");
    expect(resolved.output).toBe("all");
    expect(filterKeepsakes(resolved).length).toBeGreaterThanOrEqual(1);
  });

  it("assigns 18 completely distinct chapter titles across Gen Z, Millennials & 80s Ke Ashiq", () => {
    const allChapterTitles = ERAS.flatMap((era) =>
      ROMANCE_STAGES.map((stage) => getStageConfigForEra(stage, era).title)
    );
    expect(allChapterTitles).toHaveLength(18);
    expect(new Set(allChapterTitles).size).toBe(18);

    const genZTitles = ROMANCE_STAGES.map((s) => getStageConfigForEra(s, "gen-z").title);
    expect(genZTitles).toEqual([
      "Talking Stage",
      "Soft Launch",
      "Locked In",
      "Hard Launch",
      "Shared Home",
      "Endgame",
    ]);
  });

  it("formats downloaded keepsake filenames strictly as LailaxMajnu-GirlsNamexBoysName-KeepsakeName", () => {
    expect(
      buildKeepsakeDownloadFilename({
        girlName: "Zoya",
        boyName: "Kian",
        keepsakeName: "First Photo Dump",
        extension: "pdf",
      })
    ).toBe("LailaxMajnu-ZoyaxKian-First-Photo-Dump.pdf");

    expect(
      buildKeepsakeDownloadFilename({
        girlName: "Nandini Rao",
        boyName: "Sameer",
        keepsakeName: "₹100 Maafi Iqraarnama",
        extension: "png",
      })
    ).toBe("LailaxMajnu-Nandini-RaoxSameer-100-Maafi-Iqraarnama.png");

    expect(
      buildKeepsakeDownloadFilename({
        girlName: "",
        boyName: "",
        keepsakeName: "",
        extension: "pdf",
      })
    ).toBe("LailaxMajnu-LailaxMajnu-Keepsake.pdf");
  });
});
