import { describe, expect, it } from "vitest";
import { deriveTerms, describeTerms } from "../lib/terms";
import {
  runDeterministicOfflineAnalysis as review,
  findVerifiedSpan,
  detectGeneralConflicts,
} from "../lib/deterministic";
import { applyReplyProposals, generateReplyProposals } from "../lib/reconcile";
import type { BriefAnalysis } from "../lib/types";
function apply(b: BriefAnalysis, r: string) {
  return applyReplyProposals(b, r, generateReplyProposals(b, r));
}
describe("evidence-based pricing", () => {
  it.each([
    [
      "The order covers 360 catalogue entries. We are paying ₹450 per catalogue entry, not per capture. An additional one-time archival storage preparation fee of ₹18,000 has been approved.",
      180000,
    ],
    [
      "The order covers 24 translations. Charge ₹10.25 per translation. A one-time processing fee of ₹40 applies.",
      286,
    ],
    [
      "The site covers 125 hectares. East covers 80 hectares. West covers 45 hectares. Twenty hectares are permanently excluded. Charge ₹1,200 per surveyed hectare for the first 150 surveyed hectares and ₹900 per surveyed hectare beyond that threshold. A single mobilisation fee of ₹12,000 applies.",
      264000,
    ],
    [
      "Volume covers 12 litres. Rate ₹8 per litre for the first 30 litres and ₹4 per litre thereafter.",
      96,
    ],
    [
      "A twelve-month engagement. Conduct one visit every calendar month. Monthly visits cost ₹18,000 each. A one-time initial setup charge of ₹25,000 is approved. That month's fee must be removed. The performance bonus of ₹40,000 is payable only if all reports pass. An advance of ₹50,000 is due.",
      223000,
    ],
    [
      "Approved four training cohorts of 25 employees each at ₹30,000 per cohort. The coordinator cannot approve additional spending.\nTraining Coordinator:\n'I approve two extra cohorts at ₹35,000 each.'",
      120000,
    ],
    ["We need approximately 400 units. ₹5 per unit.", null],
    ["Budget ₹50,000. The previous budget was ₹80,000.", null],
    ["Quote for 100 forms. USD 2 per form. One-time fee ₹500.", null],
    ["10 files plus 8 files. ₹300 per file.", null],
    ["No more than 200 seats. ₹200 per seat.", null],
    ["The company is considering 55 licences. Price ₹200 per licence.", null],
  ])("calculates only supported fees for %s", (text, expected) =>
    expect(deriveTerms(text).fee).toBe(expected),
  );
  it("tracks paid advances without earning conditional incentives", () => {
    const base = review(
      "A six-month contract. One check every calendar month. Monthly checks cost ₹250 each. Bonus ₹400 only if every report passes on first submission. Advance ₹500 due.",
    );
    const mid = apply(base, "The ₹500 advance has now been paid.");
    expect(mid.terms).toMatchObject({
      fee: 1500,
      paid: 500,
      incentiveState: "conditional",
    });
    expect(describeTerms(mid.terms!)).toContain("₹1,000 balance");
    expect(
      apply(mid, "A report was returned for revision.").terms?.incentiveState,
    ).toBe("forfeited");
  });
  it("derives final quantity from authorised count, without converting estimate into budget", () => {
    const b = review(
      "Translation fee is ₹2 per approved source word. The estimated source count is 70,000 words.",
    );
    expect(b.terms?.fee).toBeNull();
    const next = apply(
      b,
      "No fixed guarantee. The final approved source count for the currently authorised translation work is 62,450 words.",
    );
    expect(next.terms?.fee).toBe(124900);
  });
  it("reopens shortages on revocation and keeps old replies inert", () => {
    const b = review(
      "Approved four groups of 25 employees each at ₹30,000 per group. The register is final:\nA: 35 employees.\nB: 40 employees.\nC: 30 employees.\nEvery registered employee must attend.",
    );
    const r =
      "The manager now approves one additional group for the remaining five employees at a fixed additional fee of ₹12,000.";
    const a = apply(b, r);
    expect(a.terms?.fee).toBe(132000);
    expect(a.conflicts.find((c) => /Roster/.test(c.title))?.resolved).toBe(
      true,
    );
    const veto =
      "The manager revoked approval for the extra group. Remove its ₹12,000 fee.";
    const c = apply(a, veto);
    expect(c.terms?.fee).toBe(120000);
    expect(c.conflicts.find((c) => /Roster/.test(c.title))?.resolved).toBe(
      false,
    );
    expect(generateReplyProposals(c, veto)).toEqual([]);
    expect(apply(c, r)).toBe(c);
    expect(
      apply(c, "An old email says the group was approved at ₹12,000."),
    ).toBe(c);
  });
});
it("handles year boundaries and leap days in relative schedules", () => {
  const b = review(
    "The final summary is due within five calendar days after the actual inspection is completed.",
  );
  expect(
    generateReplyProposals(
      b,
      "The inspection was completed on 25 February 2028.",
    ).some((p) => p.label.includes("1 March 2028")),
  ).toBe(true);
  expect(
    generateReplyProposals(
      b,
      "The inspection was completed on 31 February 2028.",
    ).some((p) => p.id === "computed-date"),
  ).toBe(false);
});
it("detects transitive dependency cycles", () => {
  const c = detectGeneralConflicts(
    "The team must finish the layout before the check begins. The check must be completed before the review begins. The review must be completed before the layout begins.",
  );
  expect(c.some((c) => /circular/i.test(c.title))).toBe(true);
});
it("normalises typographic punctuation but returns original evidence", () => {
  const text = "Use the editor’s copy.";
  expect(findVerifiedSpan(text, "Use the editor's copy.")?.exactText).toBe(
    text,
  );
  expect(findVerifiedSpan(text, "Use a different copy.")).toBeNull();
});
