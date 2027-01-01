import type { BriefAnalysis, FeasibilityResult, ScopeDeltaItem } from "./types";
import { calculateDeltaImpact } from "./commitment";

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
    "## Explicitly Excluded from Launch Scope",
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
  const approved = brief.items.filter((i) => i.status === "confirmed" && i.humanApproved);
  const excluded = brief.items.filter((i) => i.status === "excluded");

  const lines: string[] = [
    `CONFIRMED DELIVERABLES CHECKLIST — ${brief.projectTitle}`,
    "(Only source-verified, client-committed, human-approved items)",
    "",
    ...(approved.length
      ? approved.map(
          (i) =>
            `[ ] ${i.title} (${i.owner}) — ${i.detail}${i.sourceQuote ? ` | Proof: "${i.sourceQuote}"` : ""}`
        )
      : ["[ ] No items approved for delivery yet."]),
  ];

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

export function formatChangeOrderReply(
  deltas: ScopeDeltaItem[],
  hourlyRate: number | null
): string {
  const impact = calculateDeltaImpact(deltas, hourlyRate);
  const names = deltas.map((d) => d.title).join(" and ");

  if (impact.allEstimated && impact.minCost !== null && impact.maxCost !== null && hourlyRate) {
    return `Thanks for sharing! ${names} ${deltas.length > 1 ? "are" : "is"} outside our locked v1 scope and add ${impact.minHours}–${impact.maxHours} hours (₹${impact.minCost.toLocaleString("en-IN")}–₹${impact.maxCost.toLocaleString("en-IN")} at ₹${hourlyRate}/hour). Shall I quote ${deltas.length > 1 ? "them" : "it"} separately or leave ${deltas.length > 1 ? "them" : "it"} for a later release while we finish v1?`;
  }

  return `Thanks for sharing! ${names} ${deltas.length > 1 ? "are" : "is"} outside our locked v1 scope. I will estimate the extra effort once we confirm the details—would you like to quote ${deltas.length > 1 ? "them" : "it"} separately or schedule ${deltas.length > 1 ? "them" : "it"} for Phase 2 while keeping our v1 baseline unchanged?`;
}
