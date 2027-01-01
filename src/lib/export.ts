import { describeTerms } from "./terms";
import type { BriefAnalysis, FeasibilityResult, ScopeDeltaItem } from "./types";
import { calculateDeltaImpact } from "./commitment";
import { isCommitmentEligible } from "./eligibility";

export function formatEditableBrief(brief: BriefAnalysis): string {
  const confirmed = brief.items.filter((i) => i.status === "confirmed");
  const unclear = brief.items.filter((i) => i.status === "unclear");
  const missing = brief.items.filter((i) => i.status === "missing");
  const excluded = brief.items.filter((i) => i.status === "excluded");
  const future = brief.items.filter((i) => i.status === "future");

  const lines: string[] = [
    `# ${brief.projectTitle}`,
    "",
    brief.summary,
    ...(brief.terms && describeTerms(brief.terms) ? [describeTerms(brief.terms)] : []),
    "",
    "## Confirmed (Source-Verified)",
    ...(confirmed.length
      ? confirmed.map((i) => `- ${i.title}: ${i.detail}${i.sourceQuote ? ` [Source: "${i.sourceQuote}"]` : ""}`)
      : ["- None confirmed yet."]),
    "",
    "## Unclear / Needs Clarification",
    ...(unclear.length
      ? unclear.map((i) => `- ${i.title}: ${i.detail}${i.sourceQuote ? ` [Source: "${i.sourceQuote}"]` : ""}`)
      : ["- None."]),
    "",
    "## Missing (To Be Confirmed)",
    ...(missing.length ? missing.map((i) => `- ${i.title}: ${i.detail}`) : ["- None."]),
    "",
    "## Explicitly Excluded from Current Scope",
    ...(excluded.length
      ? excluded.map((i) => `- ${i.title}: ${i.detail}${i.sourceQuote ? ` [Source: "${i.sourceQuote}"]` : ""}`)
      : ["- None stated."]),
  ];

  if (future.length > 0) {
    lines.push(
      "",
      "## Future / Deferred Possibilities",
      ...future.map((i) => `- ${i.title}: ${i.detail}`)
    );
  }

  return lines.join("\n");
}

export function formatConfirmedChecklist(brief: BriefAnalysis): string {
  // Centralized eligibility check: conflicting or unapproved items NEVER leak into checklist
  const approved = brief.items.filter((i) => isCommitmentEligible(i, brief.conflicts));
  const excluded = brief.items.filter((i) => i.status === "excluded");
  const unresolvedConflicts = brief.conflicts.filter((c) => !c.resolved);

  const lines: string[] = [
    `CONFIRMED DELIVERABLES CHECKLIST — ${brief.projectTitle}`,
    "(Only source-verified, client-committed, conflict-free, human-approved items)",
    "",
    ...(approved.length
      ? approved.map(
          (i) =>
            `[ ] ${i.title} (${i.owner}) — ${i.detail}${i.sourceQuote ? ` | Proof: "${i.sourceQuote}"` : ""}`
        )
      : ["[ ] No items eligible for confirmed delivery yet."]),
  ];

  if (unresolvedConflicts.length > 0) {
    lines.push(
      "",
      "BLOCKED BY UNRESOLVED CONFLICTS:",
      ...unresolvedConflicts.map((c) => `- ${c.title}: "${c.quoteA}" vs "${c.quoteB}"`)
    );
  }

  if (excluded.length > 0) {
    lines.push(
      "",
      "EXPLICITLY NOT INCLUDED:",
      ...excluded.map((i) => `- ${i.title}: ${i.detail}`)
    );
  }

  return lines.join("\n");
}

export function formatClientQuestionsMessage(
  brief: BriefAnalysis,
  feasibility?: FeasibilityResult
): string {
  const openQuestions = brief.questions.filter((q) => !q.answered);
  const lines: string[] = [
    "Hi! Thanks for sharing the project details. Before I lock in the final scope and quote, could you confirm a few quick points?",
    "",
  ];

  if (openQuestions.length === 0) {
    lines.push("All open questions are currently answered.");
  } else {
    openQuestions.slice(0, 6).forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.question}`);
    });
  }

  if (feasibility && feasibility.verdict === "Renegotiate" && feasibility.negotiationOptions.length > 0) {
    lines.push("", "Regarding timeline and budget, here are three ways we can proceed:");
    feasibility.negotiationOptions.forEach((opt) => {
      lines.push(`- ${opt.label}: ${opt.summary}`);
    });
  }

  lines.push("", "Once you confirm these, I'll lock the scope checklist and get started.");
  return lines.join("\n");
}

function formatListNaturally(items: string[]): string {
  if (items.length === 0) return "the requested change";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function formatChangeOrderReply(
  deltas: ScopeDeltaItem[],
  hourlyRate: number | null
): string {
  const actionable = deltas.filter(
    (d) =>
      d.kind === "new_scope" ||
      d.kind === "approved_change" ||
      d.kind === "proposed_change" ||
      d.kind === "modified_scope"
  );
  const constraints = deltas.filter((d) => d.kind === "unchanged_constraint");

  if (actionable.length === 0) {
    return "Thanks for the update. No new scope additions were confirmed, so our locked v1 baseline remains unchanged.";
  }

  const impact = calculateDeltaImpact(deltas, hourlyRate);
  const names = formatListNaturally(actionable.map((d) => d.title));
  const plural = actionable.length > 1;
  const pronoun = plural ? "them" : "it";
  const verb = plural ? "are" : "is";
  const addVerb = plural ? "add" : "adds";

  const constraintNote =
    constraints.length > 0
      ? ` Please also confirm whether the timeline can adjust if needed, since you noted "${constraints[0].title}".`
      : "";

  if (impact.approvedUnitTotal !== null) {
    const sym = impact.unitCurrency === "USD" ? "$" : impact.unitCurrency === "EUR" ? "€" : impact.unitCurrency === "GBP" ? "£" : "₹";
    return `Thanks for confirming! ${names} ${verb} recorded outside our locked v1 scope at an approved additional cost of ${sym}${impact.approvedUnitTotal.toLocaleString("en-IN")}.${constraintNote} I will preserve the v1 baseline separately.`;
  }

  if (impact.potentialUnitTotal !== null) {
    const sym = impact.unitCurrency === "USD" ? "$" : impact.unitCurrency === "EUR" ? "€" : impact.unitCurrency === "GBP" ? "£" : "₹";
    return `Thanks for sharing! ${names} ${verb} outside our locked v1 scope with a potential impact (not approved) of ${sym}${impact.potentialUnitTotal.toLocaleString("en-IN")}.${constraintNote} Please confirm if you want to approve this add-on separately.`;
  }

  if (impact.allEstimated && impact.minCost !== null && impact.maxCost !== null && hourlyRate) {
    return `Thanks for sharing! ${names} ${verb} outside our locked v1 scope and ${addVerb} ${impact.minHours}–${impact.maxHours} hours (₹${impact.minCost.toLocaleString("en-IN")}–₹${impact.maxCost.toLocaleString("en-IN")} at ₹${hourlyRate}/hour).${constraintNote} Shall I quote ${pronoun} separately or schedule ${pronoun} for a later stage while we finish v1?`;
  }

  if (impact.clientApprovedTotalInr !== null) {
    return `Thanks for confirming! I have noted ${names} outside our locked v1 scope with your stated additional budget of ₹${impact.clientApprovedTotalInr.toLocaleString("en-IN")}.${constraintNote} I will confirm effort and timeline impact before updating the baseline.`;
  }

  return `Thanks for sharing! ${names} ${verb} outside our locked v1 scope.${constraintNote} I will estimate the additional effort once you confirm we should proceed—would you like a separate add-on quote or to defer ${pronoun} to a later stage while keeping v1 unchanged?`;
}
