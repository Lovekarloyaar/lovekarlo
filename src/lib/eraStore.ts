import type { GenerationVibe } from "@/types/lovekarlo";

export const ERA_STORAGE_KEY = "lovekarlo:selected-era";

export const VALID_ERAS: readonly GenerationVibe[] = [
  "gen-z",
  "millennial",
  "80s-ashiq",
] as const;

export function normalizeEra(value: string | null | undefined): GenerationVibe | null {
  if (value === "gen-z" || value === "millennial" || value === "80s-ashiq") {
    return value;
  }
  return null;
}

export function readStoredEra(): GenerationVibe | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeEra(window.sessionStorage.getItem(ERA_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function persistEra(era: GenerationVibe): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(ERA_STORAGE_KEY, era);
  } catch {
    // Ignore storage quota / private mode failures
  }
}
