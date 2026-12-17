import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/generate/route";
import { DEFAULT_TOOL_INPUTS } from "@/lib/samples";

describe("/api/generate route", () => {
  it("returns clean offline fallback draft when GEMINI_API_KEY is unset", async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    try {
      const req = new NextRequest("http://localhost:3005/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputs: DEFAULT_TOOL_INPUTS["love-letter"],
          variantIndex: 0,
        }),
      });

      const res = await POST(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.source).toBe("fallback");
      expect(data.draft.title).toBeTruthy();
      expect(data.draft.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(data.draft.paragraphs.join(" ")).not.toContain("Especially grateful for you didn't");
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  it("returns 400 when inputs payload is missing", async () => {
    const req = new NextRequest("http://localhost:3005/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});
