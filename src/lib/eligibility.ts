import type { BriefItem, ConflictItem, GuardrailEvent } from "./types";

export interface EligibilityDecision {
  eligible: boolean;
  reasons: string[];
}

/**
 * Single centralized commitment-eligibility rule used by:
 * - Requirements ledger
 * - Deliverables checklist & exports
 * - Cost/feasibility calculations
 * - Version 1 locking
 * - Scope changes
 */
export function evaluateItemEligibility(
  item: BriefItem,
  conflicts: ConflictItem[]
): EligibilityDecision {
  const reasons: string[] = [];

  if (item.status !== "confirmed") {
    reasons.push(`Status is "${item.status}", not "confirmed".`);
  }
  if (!item.humanApproved) {
    reasons.push("Not approved by reviewer for delivery checklist.");
  }
  if (item.supersededBy) {
    reasons.push(`Superseded by ${item.supersededBy}.`);
  }
  if (item.commitment === "excluded_by_client" || item.intent === "excluded") {
    reasons.push("Explicitly excluded by client.");
  }
  if (item.commitment === "unreviewed_draft") {
    reasons.push("Originates from an unreviewed draft without client commitment.");
  }
  if (item.commitment === "conditional_future" || item.intent === "tentative" || item.intent === "optional") {
    reasons.push("Tentative or deferred item is not an active commitment.");
  }
  if (
    item.authorityLevel === "non_authoritative_suggestion" ||
    item.authorityLevel === "previous_project_reference" ||
    item.authorityLevel === "untrusted_reference"
  ) {
    reasons.push(`Source authority is "${item.authorityLevel}" — requires decision-maker confirmation.`);
  }
  if (item.sourceQuote === null || item.spanStart === null) {
    // Allow human-approved manual additions only if explicitly marked client_committed
    if (item.commitment !== "client_committed") {
      reasons.push("Lacks verified source evidence or explicit client commitment.");
    }
  }

  const blockingConflicts = conflicts.filter(
    (c) => !c.resolved && (item.conflictIds.includes(c.id) || c.affectedItemIds.includes(item.id))
  );
  if (blockingConflicts.length > 0) {
    reasons.push(
      `Blocked by ${blockingConflicts.length} unresolved conflict(s): ${blockingConflicts.map((c) => c.title).join(", ")}.`
    );
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

export function isCommitmentEligible(item: BriefItem, conflicts: ConflictItem[]): boolean {
  return evaluateItemEligibility(item, conflicts).eligible;
}

/**
 * Single source of truth for Version 1 Lock eligibility (shared with Commitment Readiness).
 * Hard-blocks locking whenever ANY unresolved conflict exists.
 */
export function canLockVersion1(
  items: BriefItem[],
  conflicts: ConflictItem[]
): { allowed: boolean; reason: string | null; eligibleItems: BriefItem[] } {
  const unresolvedConflicts = conflicts.filter((c) => !c.resolved);
  const eligibleItems = items.filter((i) => isCommitmentEligible(i, conflicts));

  if (unresolvedConflicts.length > 0) {
    const n = unresolvedConflicts.length;
    return {
      allowed: false,
      reason: `Resolve all ${n} open conflict${n === 1 ? "" : "s"} before locking Version 1.`,
      eligibleItems,
    };
  }
  if (eligibleItems.length === 0) {
    return {
      allowed: false,
      reason: "Approve at least one verified deliverable before locking Version 1.",
      eligibleItems,
    };
  }
  return { allowed: true, reason: null, eligibleItems };
}

export function isFreelancerDeliverable(item: BriefItem, conflicts: ConflictItem[]): boolean {
  if (!isCommitmentEligible(item, conflicts)) return false;
  if (item.owner === "client") return false;
  return item.category === "deliverable" || item.category === "feature" || item.category === "constraint";
}

function spansOverlap(aStart: number | null, aEnd: number | null, bStart: number | null, bEnd: number | null): boolean {
  if (aStart === null || aEnd === null || bStart === null || bEnd === null) return false;
  return aStart < bEnd && bStart < aEnd;
}

function textMatchesQuote(item: BriefItem, quote: string): boolean {
  const q = quote.toLowerCase().trim();
  if (q.length < 4) return false;
  const src = (item.sourceQuote ?? "").toLowerCase();
  const title = item.title.toLowerCase();
  const detail = item.detail.toLowerCase();
  if (src && (src.includes(q) || q.includes(src))) return true;
  if (title.length >= 4 && q.includes(title)) return true;
  // Shared significant tokens (>= 2 meaningful words)
  const stop = new Set(["with", "that", "this", "from", "have", "will", "only", "must", "need", "want", "for", "the", "and"]);
  const qTokens = new Set(q.split(/[^a-z0-9₹$€£]+/).filter((t) => t.length >= 3 && !stop.has(t)));
  const iTokens = `${title} ${detail} ${src}`.split(/[^a-z0-9₹$€£]+/).filter((t) => t.length >= 3 && !stop.has(t));
  let shared = 0;
  for (const t of new Set(iTokens)) {
    if (qTokens.has(t)) shared += 1;
  }
  return shared >= 2;
}

/**
 * Links every conflict to its affected BriefItems and enforces conflict consequences:
 * Any item implicated in an unresolved conflict CANNOT remain Confirmed / humanApproved.
 */
export function enforceConflictConsequences(
  items: BriefItem[],
  conflicts: ConflictItem[],
  guardrails: GuardrailEvent[]
): { items: BriefItem[]; conflicts: ConflictItem[]; guardrails: GuardrailEvent[] } {
  const nextGuardrails = [...guardrails];
  const nextConflicts = conflicts.map((c) => ({
    ...c,
    affectedItemIds: [...c.affectedItemIds],
  }));

  const nextItems = items.map((item) => {
    const matchedConflictIds = new Set<string>(item.conflictIds);

    for (const c of nextConflicts) {
      const overlapsA = spansOverlap(item.spanStart, item.spanEnd, c.spanAStart, c.spanAEnd);
      const overlapsB = spansOverlap(item.spanStart, item.spanEnd, c.spanBStart, c.spanBEnd);
      const matchesA = textMatchesQuote(item, c.quoteA);
      const matchesB = textMatchesQuote(item, c.quoteB);

      if (overlapsA || overlapsB || matchesA || matchesB || c.evidence?.some(q=>textMatchesQuote(item,q))) {
        matchedConflictIds.add(c.id);
        if (!c.affectedItemIds.includes(item.id)) {
          c.affectedItemIds.push(item.id);
        }
      }
    }

    const conflictIds = Array.from(matchedConflictIds);
    const hasUnresolvedConflict = nextConflicts.some(
      (c) => !c.resolved && conflictIds.includes(c.id)
    );

    if (hasUnresolvedConflict && (item.status === "confirmed" || item.humanApproved)) {
      const reason = "Blocked by an unresolved contradiction — cannot enter confirmed commitments until clarified.";
      if (item.status === "confirmed") {
        nextGuardrails.push({
          id: `gr-conflict-${nextGuardrails.length + 1}`,
          itemTitle: item.title,
          rawStatus: item.status,
          verifiedStatus: "unclear",
          rule: "Conflict Enforcement Gate",
          explanation: reason,
        });
      }
      return {
        ...item,
        status: "unclear" as const,
        humanApproved: false,
        conflictIds,
        guardrailReason: reason,
      };
    }

    return {
      ...item,
      conflictIds,
    };
  });

  return {
    items: nextItems,
    conflicts: nextConflicts,
    guardrails: nextGuardrails,
  };
}
