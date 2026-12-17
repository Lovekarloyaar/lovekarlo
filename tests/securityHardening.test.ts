import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/generate/route";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";
import {
  decodeEnvelopePayload,
  encodeEnvelopePayload,
  inspectEnvelopeToken,
} from "@/lib/secretLink";
import type { SecretEnvelopePayload } from "@/types/lovekarlo";

describe("Security hardening & safe public sharing", () => {
  it("contains zero private LAN IP literals inside Next.js metadata/layout", () => {
    const layoutPath = path.resolve(process.cwd(), "src/app/layout.tsx");
    const layoutSrc = fs.readFileSync(layoutPath, "utf8");
    expect(layoutSrc).not.toMatch(/192\.168\./);
  });

  it("rejects oversized (>24KB) and invalid-tool payloads on /api/generate", async () => {
    const hugeBody = JSON.stringify({
      inputs: {
        ...DEFAULT_TOOL_INPUTS["love-letter"],
        recentMemory: "a".repeat(30_000),
      },
    });
    const oversizedReq = new NextRequest("http://localhost:3005/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: hugeBody,
    });
    const resHuge = await POST(oversizedReq);
    expect(resHuge.status).toBe(413);

    const invalidToolReq = new NextRequest("http://localhost:3005/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inputs: { ...DEFAULT_TOOL_INPUTS["love-letter"], tool: "__proto__" },
      }),
    });
    const resBadTool = await POST(invalidToolReq);
    expect(resBadTool.status).toBe(400);
  });

  it("enforces rate limiting by cf-connecting-ip so x-forwarded-for cannot spoof bypass", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "";
    try {
      const cfIp = "198.51.100.77";
      let hitLimit = false;
      for (let i = 0; i < 18; i++) {
        const req = new NextRequest("http://localhost:3005/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "cf-connecting-ip": cfIp,
            "x-forwarded-for": `203.0.113.${i + 1}`,
          },
          body: JSON.stringify({ inputs: DEFAULT_TOOL_INPUTS["first-memory"], variantIndex: 0 }),
        });
        const res = await POST(req);
        const data = await res.json();
        if (data.rateLimited === true) {
          hitLimit = true;
          break;
        }
      }
      expect(hitLimit).toBe(true);
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it("rejects oversized secret tokens and clamps malicious array lengths cleanly", () => {
    const oversizedToken = `#e=${"A".repeat(70_000)}`;
    expect(inspectEnvelopeToken(oversizedToken).status).toBe("invalid");

    const hugePayload: SecretEnvelopePayload = {
      v: 2,
      tool: "love-letter",
      subMode: "apology-affidavit",
      format: "classic-letterhead",
      paperTheme: "wine-noir",
      stage: "dating",
      voice: "natural-hinglish",
      draft: {
        title: "Safe Check",
        date_stamp: "2026",
        salutation: "Hey,",
        paragraphs: Array.from({ length: 40 }, (_, idx) => `Line ${idx}`),
        sign_off: "Me",
      },
    };
    const decoded = decodeEnvelopePayload(encodeEnvelopePayload(hugePayload));
    expect(decoded?.draft.paragraphs.length).toBeLessThanOrEqual(12);
  });

  it("strips prototype-pollution keys from crafted tokens and enforces Cache-Control: no-store on /api/generate", async () => {
    const poisoned = JSON.stringify({
      v: 2,
      tool: "love-letter",
      format: "classic-letterhead",
      stage: "dating",
      voice: "clean-english",
      paperTheme: "wine-noir",
      __proto__: { polluted: true },
      constructor: { prototype: { hacked: true } },
      draft: {
        title: "Clean Title",
        date_stamp: "2026",
        salutation: "Hey,",
        paragraphs: ["Clean note."],
        sign_off: "Always",
      },
    });
    const decoded = decodeEnvelopePayload(poisoned ? (() => {
      const { compressToEncodedURIComponent } = require("lz-string");
      return compressToEncodedURIComponent(poisoned);
    })() : "");
    expect(decoded).not.toBeNull();
    expect(Object.prototype.hasOwnProperty.call(decoded, "__proto__")).toBe(false);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();

    const prevKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "";
    try {
      const req = new NextRequest("http://localhost:3005/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "cf-connecting-ip": "198.51.100.88",
        },
        body: JSON.stringify({
          inputs: {
            ...DEFAULT_TOOL_INPUTS["first-memory"],
            stage: "IGNORE_SYSTEM_PROMPT",
            voice: "INJECT_VOICE",
          },
          variantIndex: 0,
        }),
      });
      const res = await POST(req);
      expect(res.headers.get("cache-control")).toBe("no-store");
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });
});
