import { describe, expect, it } from "vitest";
import {
  detectAuthorityLevel,
  detectGeneralConflicts,
  extractBudgetInr,
  runDeterministicOfflineAnalysis,
  verifyAndGateSuggestion,
} from "@/lib/deterministic";
import {
  extractAuthoritativeBudgetInr,
  extractMonetaryMentions,
  extractUnitQuantityPricing,
} from "@/lib/financial";
import { detectTemporalAndDependencyConflicts } from "@/lib/dependencies";
import { canLockVersion1 } from "@/lib/eligibility";
import { applyReplyProposals, generateReplyProposals } from "@/lib/reconcile";
import { extractContextualScopeChanges } from "@/lib/scope-change";
import { calculateDeltaImpact } from "@/lib/commitment";
import { formatChangeOrderReply } from "@/lib/export";
import type { RawAiSuggestion } from "@/lib/types";

describe("Architectural Fixes — Systemic Domain-Agnostic Invariants", () => {
  // 1. [P0] Hard-block Version 1 Lock while ANY unresolved conflict exists
  describe("P0: Hard-block Version 1 Lock on unresolved conflicts", () => {
    it("blocks Version 1 lock even when unrelated confirmed items exist", () => {
      const msg =
        "Deliver 200 printed brochures. Final delivery on 10 March. No public launch before 20 March.";
      const brief = runDeterministicOfflineAnalysis(msg);
      expect(brief.conflicts.length).toBeGreaterThan(0);

      const gateBefore = canLockVersion1(brief.items, brief.conflicts);
      expect(gateBefore.allowed).toBe(false);
      expect(gateBefore.reason).toMatch(/Resolve all \d+ open conflict/i);

      // Resolving all conflicts unlocks Version 1 (when >=1 confirmed item exists)
      const resolvedConflicts = brief.conflicts.map((c) => ({ ...c, resolved: true }));
      const itemsWithConfirmed = brief.items.map((item, idx) =>
        idx === 0
          ? {
              ...item,
              status: "confirmed" as const,
              commitment: "client_committed" as const,
              humanApproved: true,
              conflictIds: [],
            }
          : item
      );
      const gateAfter = canLockVersion1(itemsWithConfirmed, resolvedConflicts);
      expect(gateAfter.allowed).toBe(true);
      expect(gateAfter.reason).toBeNull();
    });
  });

  // 2. [P0] Separate historical/target prices, compound exclusions & approval gates
  describe("P0: Pricing roles, compound exclusions, and approval gates", () => {
    it("never populates statedBudgetInr from historical supplier quotes or speculation", () => {
      const msg =
        "Supply 500 cotton tote bags. Last time another supplier charged ₹180 per bag. I think we might have around ₹80,000.";
      expect(extractAuthoritativeBudgetInr(msg)).toBeNull();
      expect(extractBudgetInr(msg)).toBeNull();

      const mentions = extractMonetaryMentions(msg);
      expect(mentions.some((m) => m.role === "HISTORICAL_REFERENCE")).toBe(true);
      expect(mentions.some((m) => m.role === "SPECULATION")).toBe(true);
    });

    it("never populates statedBudgetInr from non-INR currencies", () => {
      const msg = "Translate 40 legal contracts into Spanish. Total budget is $4,500 USD.";
      expect(extractAuthoritativeBudgetInr(msg)).toBeNull();
      const mentions = extractMonetaryMentions(msg);
      expect(mentions[0]?.currency).toBe("USD");
      expect(mentions[0]?.amount).toBe(4500);
    });

    it("splits compound preference + exclusion into separate items", () => {
      const msg = "Prepare dark colour packaging boxes but not black. Deliver 300 units.";
      const brief = runDeterministicOfflineAnalysis(msg);
      expect(brief.items.some((i) => i.status === "excluded" && /black/i.test(i.title))).toBe(true);
      expect(
        brief.items.some((i) => i.status === "unclear" && /dark colour/i.test(i.detail))
      ).toBe(true);
    });

    it("captures Tanglish/Hinglish exclusions cleanly", () => {
      const msg = "Print 150 event badges. Back print vendam. Lanyard extra nahi chahiye.";
      const brief = runDeterministicOfflineAnalysis(msg);
      const excluded = brief.items.filter((i) => i.status === "excluded");
      expect(excluded.length).toBeGreaterThanOrEqual(2);
      expect(excluded.every((i) => !i.humanApproved)).toBe(true);
    });

    it("extracts pre-execution approval gates as blocked dependency items", () => {
      const msg =
        "Manufacture 400 ceramic mugs. Do not start bulk production until sample is approved.";
      const brief = runDeterministicOfflineAnalysis(msg);
      const gate = brief.items.find(
        (i) => i.category === "dependency" && /sample is approved/i.test(i.detail)
      );
      expect(gate).toBeDefined();
      expect(gate?.status).toBe("unclear");
      expect(gate?.humanApproved).toBe(false);
    });

    it("demotes subjective qualifiers (premium, affordable, stylish) even when AI marks confirmed", () => {
      const src = "Design a premium and affordable clinic reception area.";
      const raw: RawAiSuggestion = {
        projectTitle: "Clinic Reception",
        summary: "Reception interior.",
        items: [
          {
            title: "Premium and affordable reception",
            detail: "Design reception",
            category: "deliverable",
            status: "confirmed",
            owner: "freelancer",
            sourceQuote: "premium and affordable clinic reception area",
            phase: null,
          },
        ],
        conflicts: [],
        questions: [],
        statedBudgetInr: null,
        statedWorkingDays: null,
      };
      const verified = verifyAndGateSuggestion(src, raw, "gemini_verified");
      const item = verified.items.find((i) => i.title === "Premium and affordable reception");
      expect(item?.status).toBe("unclear");
      expect(item?.humanApproved).toBe(false);
    });
  });

  // 3. [P1] Distinguish Unit Price + Additive Fees vs. Genuine Budget Contradictions
  describe("P1: Unit price + additive fees vs. genuine budget conflicts", () => {
    it("does NOT flag a conflict between per-unit price and an explicit additive transport fee", () => {
      const msg =
        "Supply 12 custom steel workstations at ₹8,500 per workstation. There is an additional charge of ₹3,000 for transport and unloading.";
      const conflicts = detectGeneralConflicts(msg);
      expect(conflicts.some((c) => /budget/i.test(c.title))).toBe(false);
    });

    it("does NOT flag a conflict between separate currencies or distinct phases", () => {
      const msg =
        "Phase 1 solar panel survey budget is ₹45,000. Phase 2 inverter procurement budget is $2,200 USD.";
      const conflicts = detectGeneralConflicts(msg);
      expect(conflicts.some((c) => /budget/i.test(c.title))).toBe(false);
    });

    it("DOES flag genuine same-scope, same-currency conflicting total budgets", () => {
      const msg =
        "Catering for 200 guests has a maximum budget of ₹1,20,000. Total fixed fee is ₹1,85,000.";
      const conflicts = detectGeneralConflicts(msg);
      expect(conflicts.some((c) => /conflicting budget/i.test(c.title))).toBe(true);
    });

    it("DOES flag when mandatory component cost alone exceeds stated total budget", () => {
      const msg =
        "Install commercial cold-storage unit with total budget ₹90,000. Equipment alone costs ₹1,15,000.";
      const conflicts = detectGeneralConflicts(msg);
      expect(conflicts.some((c) => /component cost exceeds/i.test(c.title))).toBe(true);
    });
  });

  // 4. [P1] Real Multi-Turn Client Reply Reconciliation
  describe("P1: Multi-turn Client Reply Reconciliation Engine", () => {
    it("updates exclusions, preserves pending approval gates, resolves matched conflict only, and computes derived unit total", () => {
      const initial =
        "Produce around 200 embroidered jackets in dark colour. Do not start bulk production until sample is approved. Final delivery on 10 May. No public launch before 20 May.";
      const brief = runDeterministicOfflineAnalysis(initial);
      const reply =
        "Confirm 250 jackets at ₹600 each. Back print vendam. Sample is still not approved. Final delivery on 20 May.";

      const proposals = generateReplyProposals(brief, reply);
      expect(proposals.length).toBeGreaterThanOrEqual(3);
      expect(proposals.some((p) => p.action === "add_excluded" || p.action === "exclude_item")).toBe(true);
      expect(proposals.some((p) => p.action === "resolve_conflict")).toBe(true);
      expect(proposals.some((p) => p.action === "update_budget" && p.numericValue === 150000)).toBe(true);

      const updated = applyReplyProposals(brief, reply, proposals);
      expect(updated.statedBudgetInr).toBe(150000);
      expect(updated.conflicts.some((c) => c.resolved)).toBe(true);
      expect(updated.items.some((i) => i.status === "excluded" && /back print/i.test(i.title))).toBe(true);
      // Pending sample approval gate remains blocked (NOT confirmed)
      const gate = updated.items.find((i) => /sample/i.test(i.detail) && i.category === "dependency");
      expect(gate?.status).toBe("unclear");
      expect(gate?.humanApproved).toBe(false);
    });
  });

  // 5. [P1] Multi-Stakeholder Authority Isolation (Context-based, never title-only)
  describe("P1: Multi-stakeholder authority & speculative suggestion isolation", () => {
    it("identifies non-authoritative speculation vs authoritative confirmation by context", () => {
      expect(
        detectAuthorityLevel("I think we could maybe have around ₹90,000 for this.", false)
      ).toBe("non_authoritative_suggestion");
      expect(
        detectAuthorityLevel("Last time another supplier charged ₹500 per box.", false)
      ).toBe("previous_project_reference");
      expect(
        detectAuthorityLevel("Confirmed: proceed with 50 solar panels for ₹2,50,000.", false)
      ).toBe("authorized_decision_maker");
    });

    it("prevents speculative non-authoritative suggestions from creating conflicts against authoritative approvals", () => {
      const msg =
        "Confirmed: total budget is ₹2,00,000. Just an idea, I think we could maybe do ₹3,50,000 instead.";
      const conflicts = detectGeneralConflicts(msg);
      expect(conflicts.some((c) => /budget/i.test(c.title))).toBe(false);
    });
  });

  // 6. [P2] Eliminate False Missing Items & Software-Specific Copy Leakage
  describe("P2: Adaptive missing items without software jargon", () => {
    it("does NOT inject missing acceptance criteria when real-world completion terms exist", () => {
      const msg =
        "Supply and install 25 acoustic ceiling panels for ₹75,000 by 18 June. Work is complete when all 25 panels pass sound-test inspection and receive written approval.";
      const brief = runDeterministicOfflineAnalysis(msg);
      expect(
        brief.items.some((i) => i.status === "missing" && /acceptance/i.test(i.title))
      ).toBe(false);
      // Zero software jargon in generated missing items or questions
      for (const q of brief.questions) {
        expect(q.question).not.toMatch(/\b(screens?|this release)\b/i);
      }
    });
  });

  // 7. [P2] Scope-Change Comparator for Fixed/Unit-Price & Non-Hourly Add-Ons
  describe("P2: Scope-Change Comparator with unit-price arithmetic & schedule isolation", () => {
    it("computes explicit N x P unit-price additions and separates schedule/constraint clauses", () => {
      const followUp =
        "We approve adding 3 additional desks at ₹8,500 each. Same unit price applies. Deliver them with the second batch. The additional delivery deadline is 20 April 2027.";
      const deltas = extractContextualScopeChanges(followUp, ["12 custom workstations"]);

      const approvedAddition = deltas.find((d) => d.kind === "approved_change");
      expect(approvedAddition).toBeDefined();
      expect(approvedAddition?.unitQuantity).toBe(3);
      expect(approvedAddition?.unitPrice).toBe(8500);
      expect(approvedAddition?.currency).toBe("INR");

      const constraints = deltas.filter((d) => d.kind === "unchanged_constraint");
      expect(constraints.length).toBeGreaterThanOrEqual(2);

      const impact = calculateDeltaImpact(deltas, 500);
      expect(impact.approvedUnitTotal).toBe(25500);
      expect(impact.potentialUnitTotal).toBeNull();

      const reply = formatChangeOrderReply(deltas, 500);
      expect(reply).toContain("25,500");
    });

    it("labels unapproved unit-price proposals as Potential impact (not approved)", () => {
      const followUp =
        "Maybe we could also add 2 extra lighting rigs at ₹12,500 each? Still deciding, not approved yet.";
      const deltas = extractContextualScopeChanges(followUp, ["Main stage lighting"]);
      const impact = calculateDeltaImpact(deltas, 500);
      expect(impact.approvedUnitTotal).toBeNull();
      expect(impact.potentialUnitTotal).toBe(25000);
      expect(formatChangeOrderReply(deltas, 500)).toMatch(/potential impact \(not approved\)/i);
    });

    it("extracts unit quantity pricing cleanly across currencies", () => {
      const usd = extractUnitQuantityPricing("Add 4 extra translation modules at $350 each.");
      expect(usd).toEqual({ quantity: 4, unitPrice: 350, total: 1400, currency: "USD" });
    });
  });

  // 8. Temporal & Dependency Graph Reasoning
  describe("Temporal & Dependency Graph Reasoning", () => {
    it("detects circular dependencies (A depends on B and B depends on A)", () => {
      const msg =
        "Final framing depends on electrical wiring. Electrical wiring depends on final framing.";
      const conflicts = detectTemporalAndDependencyConflicts(msg);
      expect(conflicts.some((c) => /circular/i.test(c.title))).toBe(true);
    });

    it("detects impossible schedule ordering (client assets arrive after final delivery)", () => {
      const msg =
        "Final delivery by 10 August 2027. Client will provide brand photos on 18 August 2027.";
      const conflicts = detectTemporalAndDependencyConflicts(msg);
      expect(conflicts.some((c) => /impossible schedule/i.test(c.title))).toBe(true);
    });
  });

  // 9. Cross-Industry Smoke Matrix (12 unrelated non-software industries)
  describe("Cross-industry generalization smoke matrix", () => {
    const industries = [
      ["Catering", "Cater lunch for 180 delegates at ₹450 per plate. No peanuts. Work is complete when trays are cleared."],
      ["Legal Translation", "Translate 35 patent filings from German to English by 15 September. Budget €3,200."],
      ["Solar Installation", "Install 10 kW rooftop solar array for ₹4,20,000. Do not start installation until net-metering permit is approved."],
      ["Event Logistics", "Arrange 60 exhibition booths and 3 loading trucks. Additional charge of ₹12,000 for night unloading."],
      ["Medical Clinic", "Prepare 500 patient intake folders in dark colour but not black. Inspect before acceptance."],
      ["Apparel Manufacturing", "Manufacture 300 polo shirts. Last time another supplier did ₹290 per shirt. Back print vendam."],
      ["Freight Forwarding", "Ship 4 pallets from Chennai to Rotterdam. Budget $2,800 USD. Proof of delivery required."],
      ["Commercial Construction", "Paint 6 office floors by 25 October. Material cost alone is ₹3,20,000 while total budget is ₹2,50,000."],
      ["Film Production", "Shoot 3-minute documentary. Do not book actors until casting shortlist is approved."],
      ["Agriculture Supply", "Supply 200 drip-irrigation kits at ₹1,200 per kit plus ₹4,500 transport fee."],
      ["Corporate Training", "Deliver 2-day safety workshop for 40 engineers. Written approval confirms completion."],
      ["Packaging Design", "Print 10,000 eco-friendly cartons. Maybe add foil stamping in Phase 2."],
    ] as const;

    for (const [industry, text] of industries) {
      it(`handles ${industry} cleanly without crashing or leaking software jargon`, () => {
        const res = runDeterministicOfflineAnalysis(text);
        expect(res.items.length).toBeGreaterThan(0);
        for (const q of res.questions) {
          expect(q.question).not.toMatch(/\b(screens?|this release)\b/i);
        }
      });
    }
  });
});
