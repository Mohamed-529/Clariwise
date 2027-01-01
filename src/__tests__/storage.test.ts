import { describe, expect, it } from "vitest";
import {
  isValidBriefAnalysis,
  loadAllBriefsLocalSafe,
  saveBriefLocal,
  deleteAllLocalBriefs,
} from "@/lib/storage";
import { runDeterministicOfflineAnalysis } from "@/lib/deterministic";

describe("Storage resilience — IndexedDB unavailable & corrupted data guards", () => {
  it("Validates BriefAnalysis shape and rejects corrupted objects", () => {
    const valid = runDeterministicOfflineAnalysis("Need a 4-page clinic site for ₹20,000.");
    expect(isValidBriefAnalysis(valid)).toBe(true);
    expect(isValidBriefAnalysis(null)).toBe(false);
    expect(isValidBriefAnalysis({ id: "bad", items: "not-array" })).toBe(false);
  });

  it("Handles missing IndexedDB and missing localStorage without crashing or silent failure", async () => {
    const loaded = await loadAllBriefsLocalSafe();
    expect(loaded.backend).toBe("memory");
    expect(loaded.warning).toMatch(/unavailable/i);

    const sample = runDeterministicOfflineAnalysis("Need a portfolio site.");
    const saved = await saveBriefLocal(sample);
    expect(saved.ok).toBe(false);
    expect(saved.warning).toMatch(/unavailable/i);

    await expect(deleteAllLocalBriefs()).resolves.toBeUndefined();
  });
});
