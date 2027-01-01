import { describe, expect, it } from "vitest";
import {
  runDeterministicOfflineAnalysis,
  verifyAndGateSuggestion,
} from "@/lib/deterministic";
import {
  calculateDeltaImpact,
  evaluateCommitmentReadiness,
  extractScopeDeltaCandidates,
} from "@/lib/commitment";
import { redactForAi } from "@/lib/redact";
import { BENCHMARK_BRIEFS } from "@/lib/presets";
import type { RawAiSuggestion } from "@/lib/types";

describe("BriefReady Round 1 Benchmark Suite (B01–B10 + FP01–FP06)", () => {
  it("B01: Confirms booking, keeps ASAP/modern unclear, excludes launch payments", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B01);
    const excluded = res.items.filter((i) => i.status === "excluded");
    const confirmed = res.items.filter((i) => i.status === "confirmed");
    const unclear = res.items.filter((i) => i.status === "unclear");

    expect(excluded.some((i) => /payment/i.test(i.detail))).toBe(true);
    expect(confirmed.some((i) => /payment/i.test(i.detail))).toBe(false);
    expect(unclear.some((i) => /asap|modern|booking/i.test(i.title))).toBe(true);
  });

  it("B02: Detects dual-quote date conflict (10 Jan vs 20 Jan) and blocks commitment", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B02);
    expect(res.conflicts.length).toBeGreaterThanOrEqual(1);
    expect(res.conflicts[0].quoteA).toMatch(/10 January/i);
    expect(res.conflicts[0].quoteB).toMatch(/20 January/i);

    const gate = evaluateCommitmentReadiness(res.items, res.conflicts, {
      hourlyRate: 500,
      hoursPerDay: 8,
      availableDays: 10,
      clientBudget: 40000,
    });
    expect(gate.verdict).toBe("Blocked");
  });

  it("B03: Evaluates 3 days (24h) vs 32–40h at ₹500/hr against ₹15,000 as Renegotiate", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B03);
    const confirmed = res.items.filter((i) => i.status === "confirmed");
    expect(confirmed.length).toBeGreaterThan(0);

    // Freelancer enters 32–40h on the confirmed scope
    const withHours = res.items.map((item, idx) =>
      idx === res.items.findIndex((x) => x.status === "confirmed")
        ? { ...item, humanApproved: true, minHours: 32, maxHours: 40 }
        : { ...item, humanApproved: false }
    );

    const gate = evaluateCommitmentReadiness(withHours, res.conflicts, {
      hourlyRate: 500,
      hoursPerDay: 8,
      availableDays: 3,
      clientBudget: 15000,
    });
    expect(gate.verdict).toBe("Renegotiate");
    expect(gate.minCost).toBe(16000);
    expect(gate.maxCost).toBe(20000);
    expect(gate.negotiationOptions.length).toBe(3);
  });

  it("B04: Provenance != Commitment — holds unreviewed AI draft deposit outside confirmed checklist", () => {
    // Even if raw AI tries to mark "collect a deposit online" as Confirmed, deterministic gate MUST downgrade it
    const simulatedAggressiveAi: RawAiSuggestion = {
      projectTitle: "Table Booking",
      summary: "AI draft test",
      items: [
        {
          title: "Table booking",
          detail: "Core booking requested by owner",
          category: "deliverable",
          status: "confirmed",
          owner: "freelancer",
          sourceQuote: "I need table booking",
          phase: null,
        },
        {
          title: "Online deposit collection",
          detail: "Collect deposit online",
          category: "feature",
          status: "confirmed",
          owner: "freelancer",
          sourceQuote: "collect a deposit online",
          phase: null,
        },
      ],
      conflicts: [],
      questions: [],
      statedBudgetInr: null,
      statedWorkingDays: null,
    };

    const verified = verifyAndGateSuggestion(
      BENCHMARK_BRIEFS.B04,
      simulatedAggressiveAi,
      "gemini_verified"
    );
    const deposit = verified.items.find((i) => /deposit/i.test(i.title));
    const booking = verified.items.find((i) => /table booking/i.test(i.title));

    expect(booking?.status).toBe("confirmed");
    expect(deposit?.status).toBe("unclear");
    expect(deposit?.humanApproved).toBe(false);
    expect(verified.guardrails.length).toBeGreaterThanOrEqual(1);
  });

  it("B05: Flags '80% is done' Lovable prototype as unclear/unverified", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B05);
    expect(res.items.some((i) => i.status === "unclear" && /80%\s*(?:is\s*)?done/i.test(i.title))).toBe(true);
  });

  it("B06 & FP02 & FP03: Separate phases (₹20K Phase 1, ₹30K Phase 2) do NOT conflict; 'may be added later' is Future", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B06);
    expect(res.conflicts.length).toBe(0);
    const payments = res.items.find((i) => /payments/i.test(i.detail));
    expect(payments?.status).toBe("future");
  });

  it("B07 & FP01 & FP04: Client explicitly approves ChatGPT spec -> allows confirmation; 'No blog' -> Excluded", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B07);
    const blog = res.items.find((i) => /blog/i.test(i.detail));
    const site = res.items.find((i) => /5-page site/i.test(i.detail));
    expect(blog?.status).toBe("excluded");
    expect(site?.status).toBe("confirmed");
  });

  it("B08 & FP05: Blank freelancer effort estimates NEVER invent a cost", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B08);
    const gate = evaluateCommitmentReadiness(res.items, res.conflicts, {
      hourlyRate: 500,
      hoursPerDay: 8,
      availableDays: 10,
      clientBudget: 25000,
    });
    expect(gate.verdict).toBe("Caution");
    expect(gate.minCost).toBeNull();
    expect(gate.maxCost).toBeNull();
  });

  it("B09: Compares new scope request against locked v1 without inventing hours until entered", () => {
    const deltas = extractScopeDeltaCandidates(
      "Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?",
      ["4-page restaurant website", "Simple email booking form"]
    );
    expect(deltas.length).toBe(2);
    const openImpact = calculateDeltaImpact(deltas, 500);
    expect(openImpact.minCost).toBeNull();

    deltas[0].minHours = 3;
    deltas[0].maxHours = 5;
    deltas[1].minHours = 5;
    deltas[1].maxHours = 7;
    const priced = calculateDeltaImpact(deltas, 500);
    expect(priced.minCost).toBe(4000);
    expect(priced.maxCost).toBe(6000);
  });

  it("B10: Flags open-ended revisions ('tweak it until the team loves it') and vague timeline ('next week')", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B10);
    expect(res.items.some((i) => i.status === "unclear" && /revisions/i.test(i.title))).toBe(true);
    expect(res.items.some((i) => i.status === "unclear" && /next week/i.test(i.title))).toBe(true);
  });

  it("Fabricated quote rejection: Unmatched Confirmed claim is downgraded to Unclear", () => {
    const fabricated: RawAiSuggestion = {
      projectTitle: "Restaurant",
      summary: "Test",
      items: [
        {
          title: "Advanced SEO & Analytics Suite",
          detail: "Install GA4 and full technical SEO",
          category: "feature",
          status: "confirmed",
          owner: "freelancer",
          sourceQuote: "install GA4 and full technical SEO",
          phase: null,
        },
      ],
      conflicts: [],
      questions: [],
      statedBudgetInr: null,
      statedWorkingDays: null,
    };

    const verified = verifyAndGateSuggestion(BENCHMARK_BRIEFS.B01, fabricated, "gemini_verified");
    expect(verified.items[0].status).toBe("unclear");
    expect(verified.items[0].humanApproved).toBe(false);
    expect(verified.guardrails[0].rule).toBe("Source Provenance Gate");
  });

  it("Client-side PII redaction masks emails and phone numbers before AI call", () => {
    const res = redactForAi("Email me at owner@bistro.in or call +91 98765 43210.");
    expect(res.redactedText).toContain("[REDACTED_EMAIL]");
    expect(res.redactedText).toContain("[REDACTED_PHONE]");
    expect(res.redactionsCount).toBe(2);
  });

  it("Regression: 0–0h on a client-owned confirmed item does NOT block Renegotiate verdict", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B03);
    const items = res.items.map((item) => {
      if (item.status !== "confirmed") return item;
      if (item.owner === "client") {
        return { ...item, humanApproved: true, minHours: 0, maxHours: 0 };
      }
      return { ...item, humanApproved: true, minHours: 32, maxHours: 40 };
    });

    const gate = evaluateCommitmentReadiness(items, res.conflicts, {
      hourlyRate: 500,
      hoursPerDay: 8,
      availableDays: 3,
      clientBudget: 15000,
    });
    expect(gate.verdict).toBe("Renegotiate");
    expect(gate.totalMinHours).toBe(32);
    expect(gate.totalMaxHours).toBe(40);
    expect(gate.minCost).toBe(16000);
    expect(gate.maxCost).toBe(20000);
  });

  it("Regression: Inverted Min > Max hours (40 to 20) returns Caution with validation warning, not silent clamp", () => {
    const res = runDeterministicOfflineAnalysis(BENCHMARK_BRIEFS.B03);
    const firstConfirmedIdx = res.items.findIndex((i) => i.status === "confirmed");
    const items = res.items.map((item, idx) =>
      idx === firstConfirmedIdx
        ? { ...item, humanApproved: true, minHours: 40, maxHours: 20 }
        : { ...item, humanApproved: false }
    );

    const gate = evaluateCommitmentReadiness(items, res.conflicts, {
      hourlyRate: 500,
      hoursPerDay: 8,
      availableDays: 3,
      clientBudget: 15000,
    });
    expect(gate.verdict).toBe("Caution");
    expect(gate.minCost).toBeNull();
    expect(gate.reasons.some((r) => /Minimum hours exceed maximum hours/i.test(r))).toBe(true);
  });

  it("Regression: Delta calculator flags inverted Min > Max hours without fabricating cost", () => {
    const deltas = extractScopeDeltaCandidates("Add Google login", []);
    deltas[0].minHours = 10;
    deltas[0].maxHours = 4;
    const impact = calculateDeltaImpact(deltas, 500);
    expect(impact.hasInvalidRange).toBe(true);
    expect(impact.minCost).toBeNull();
  });
});
