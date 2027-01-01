import type { BriefAnalysis, BriefItem, ReplyProposal } from "./types";

import { extractAuthoritativeBudgetInr, extractUnitQuantityPricing, extractMonetaryMentions } from "./financial";
import { enforceConflictConsequences } from "./eligibility";
import { extractWorkingDays } from "./deterministic";

const NEGATION_RE =
  /\b(no|not|exclude|excluded|without|skip|drop|remove|don['’]?t\s+need|do\s+not\s+need|not\s+needed|not\s+for\s+launch|vendam|venam|nahi\s+chahiye)\b/i;

const STILL_PENDING_GATE_RE =
  /\b(still\s+not\s+approved|not\s+approved\s+yet|pending\s+approval|wait(?:ing)?\s+for\s+approval|hold\s+production|do\s+not\s+start\s+yet)\b/i;

const TENTATIVE_RE =
  /\b(maybe|might|considering|not\s+sure|let\s+me\s+think|will\s+decide\s+later|tbd|possibly)\b/i;

const CONFIRM_RE =
  /\b(confirm(?:ed)?|approved?|yes|agreed?|go\s+ahead|we\s+want|need|include|launch\s+on|budget\s+is|will\s+send|final\s+count|exact\s+(?:color|colour|shade|quantity|date))\b/i;

function splitReplyClauses(reply: string): string[] {
  const masked = reply.replace(
    /(?:₹|INR|Rs\.?|\$|USD|€|EUR|£|GBP|AED)\s*\d[\d,]*(?:\.\d+)?/gi,
    (m) => m.replace(/,/g, "__COMMA__")
  );
  return masked
    .split(/(?<=[.!?])\s+|\n+|;\s*/)
    .map((s) => s.replace(/__COMMA__/g, ",").trim())
    .filter((s) => s.length >= 2);
}

function tokenOverlapScore(a: string, b: string): number {
  const stop = new Set([
    "the", "and", "for", "with", "need", "want", "will", "that", "this",
    "from", "have", "launch", "only", "still", "not", "for",
  ]);
  const tokA = new Set(
    a.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !stop.has(t))
  );
  const tokB = new Set(
    b.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !stop.has(t))
  );
  let hits = 0;
  for (const t of tokA) {
    if (tokB.has(t)) hits += 1;
  }
  return hits;
}

/**
 * Generates traceable, reviewable reconciliation proposals from a client reply
 * against the existing brief, open conflicts, and open clarification questions.
 * - Preserves pending approval gates ("sample still not approved")
 * - Handles English + Tanglish/Hinglish exclusions ("back print vendam")
 * - Resolves ONLY the specific conflict directly answered by the reply
 * - Recomputes budget cleanly from explicit total or unitQuantity * unitPrice
 */
function ignoreReply(brief: BriefAnalysis, text: string) {
  const key = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
  return !text.trim() || brief.clientReplyLog.some(r => r.applied && key(r.rawReply) === key(text)) ||
    /\b(?:historical reference|for reference only|predates?|resurfaced|old (?:email|message|proposal)|unreviewed draft)\b/i.test(text);
}

export function generateReplyProposals(brief: BriefAnalysis, rawReply: string): ReplyProposal[] {
  if (ignoreReply(brief, rawReply)) return [];
  const clauses = splitReplyClauses(rawReply);
  const total = extractAuthoritativeBudgetInr(rawReply);
  const proposals: ReplyProposal[] = [];

  for (const clause of clauses) {
    // 0. Pending approval gate -> keep blocked, never promote to Confirmed!
    if (STILL_PENDING_GATE_RE.test(clause)) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "flag_tentative",
        targetId: null,
        label: `Keep execution gate pending: ${clause.replace(/[.!?]+$/, "")}`,
        evidenceQuote: clause,
        newStatus: "unclear",
        accepted: true,
      });
      continue;
    }

    const isNegated = NEGATION_RE.test(clause);
    const isTentative = TENTATIVE_RE.test(clause);

    // 1. Authoritative budget or derived quantity * unit price confirmation
    const unitPricing = extractUnitQuantityPricing(clause);
    const authBudget = extractAuthoritativeBudgetInr(clause);
    const amounts = extractMonetaryMentions(clause);
    const pricedOrder = unitPricing?.currency === "INR" && amounts.length === 1 &&
      amounts[0].role === "UNIT_PRICE" && CONFIRM_RE.test(clause) &&
      !/\b(?:add|more|extra|increase|revoke|remove|reject)\b/i.test(clause);
    const budget = pricedOrder && total === null ? unitPricing.total : authBudget === total ? total : null;

    if (budget !== null && !isNegated && !isTentative && !/\b(last\s+time|another\s+supplier)\b/i.test(clause)) {
      const missingBudget = brief.items.find(
        (i) => i.category === "budget" && (i.status === "missing" || i.status === "unclear")
      );
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "update_budget",
        targetId: missingBudget?.id ?? null,
        label: unitPricing
          ? `Confirm derived total: ${unitPricing.quantity} × ₹${unitPricing.unitPrice.toLocaleString("en-IN")} = ₹${budget.toLocaleString("en-IN")}`
          : `Confirm budget: ₹${budget.toLocaleString("en-IN")}`,
        evidenceQuote: clause,
        newStatus: "confirmed",
        numericValue: budget,
        accepted: true,
      });
    }

    // 2. Deadline / working days confirmation
    const days = extractWorkingDays(clause);
    if (days !== null && !isNegated && !isTentative) {
      const missingDate = brief.items.find(
        (i) => i.category === "date" && (i.status === "missing" || i.status === "unclear")
      );
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "update_deadline",
        targetId: missingDate?.id ?? null,
        label: `Confirm timeline: ${days} working days`,
        evidenceQuote: clause,
        newStatus: "confirmed",
        numericValue: days,
        accepted: true,
      });
    }

    // 3. Explicit exclusion (English + Tanglish/Hinglish)
    if (isNegated) {
      const matchingItem = brief.items.find(
        (i) => i.status !== "excluded" && tokenOverlapScore(clause, `${i.title} ${i.detail}`) >= 1
      );
      if (matchingItem) {
        proposals.push({
          id: `prop-${proposals.length + 1}`,
          action: "exclude_item",
          targetId: matchingItem.id,
          label: `Exclude "${matchingItem.title}"`,
          evidenceQuote: clause,
          newStatus: "excluded",
          accepted: true,
        });
      } else {
        proposals.push({
          id: `prop-${proposals.length + 1}`,
          action: "add_excluded",
          targetId: null,
          label: `Add explicit exclusion: ${clause.replace(/[.!?]+$/, "")}`,
          evidenceQuote: clause,
          newStatus: "excluded",
          accepted: true,
        });
      }
      continue;
    }

    // 4. Tentative statement -> keep unclear
    if (isTentative) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "flag_tentative",
        targetId: null,
        label: `Keep tentative (needs confirmation): ${clause.replace(/[.!?]+$/, "")}`,
        evidenceQuote: clause,
        newStatus: "unclear",
        accepted: true,
      });
      continue;
    }

    // 5. Partial conflict resolution: resolve ONLY the specific conflict directly answered
    const bestConflict = brief.conflicts
      .filter((c) => !c.resolved)
      .map((c) => ({
        conflict: c,
        score: tokenOverlapScore(clause, `${c.title} ${c.quoteA} ${c.quoteB}`),
      }))
      .sort((a, b) => b.score - a.score)[0];

    if (
      bestConflict &&
      bestConflict.score >= 1 &&
      /\b(pilot|staging|public|prefer|use|instead|go\s+with|confirm|final|stick\s+to|choose)\b/i.test(clause)
    ) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "resolve_conflict",
        targetId: bestConflict.conflict.id,
        label: `Resolve conflict "${bestConflict.conflict.title}"`,
        evidenceQuote: clause,
        accepted: true,
      });
    }

    // 6. Match against existing unclear/missing items
    const bestItem = brief.items
      .filter((i) => i.status === "unclear" || i.status === "missing")
      .map((i) => ({
        item: i,
        score:
          tokenOverlapScore(clause, `${i.title} ${i.detail}`) +
          (/\b\d+\s*(?:pages?|units?|pieces?|items?|desks?|shirts?)\b/i.test(clause) &&
          i.category === "deliverable"
            ? 2
            : 0),
      }))
      .sort((a, b) => b.score - a.score)[0];

    if (bestItem && bestItem.score >= 1) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "confirm_item",
        targetId: bestItem.item.id,
        label: `Clarify & confirm "${bestItem.item.title}"`,
        evidenceQuote: clause,
        newStatus: "confirmed",
        accepted: true,
      });
    } else if (
      (CONFIRM_RE.test(clause) || /\b\d+\s*(?:pages?|units?|pieces?|items?|modules?)\b/i.test(clause)) &&
      budget === null &&
      days === null
    ) {
      proposals.push({
        id: `prop-${proposals.length + 1}`,
        action: "add_confirmed",
        targetId: null,
        label: `Confirm from reply: ${clause.replace(/[.!?]+$/, "")}`,
        evidenceQuote: clause,
        newStatus: "confirmed",
        accepted: true,
      });
    }

    // 7. Mark directly answered open clarification questions
    for (const q of brief.questions) {
      if (q.answered) continue;
      if (tokenOverlapScore(clause, `${q.question} ${q.reason}`) >= 1) {
        if (!proposals.some((p) => p.action === "answer_question" && p.targetId === q.id)) {
          proposals.push({
            id: `prop-${proposals.length + 1}`,
            action: "answer_question",
            targetId: q.id,
            label: `Mark answered: "${q.question.slice(0, 60)}${q.question.length > 60 ? "…" : ""}"`,
            evidenceQuote: clause,
            accepted: true,
          });
        }
      }
    }
  }

  return proposals;
}

/**
 * Applies human-approved reconciliation proposals while preserving unrelated items,
 * manual edits, and full resolutionHistory.
 */
export function applyReplyProposals(
  brief: BriefAnalysis,
  rawReply: string,
  proposals: ReplyProposal[]
): BriefAnalysis {
  if (ignoreReply(brief, rawReply)) return brief;
  const now = new Date().toISOString();
  const accepted = proposals.filter((p) => p.accepted);

  let items = brief.items.map((i) => ({ ...i, resolutionHistory: [...i.resolutionHistory] }));
  let conflicts = brief.conflicts.map((c) => ({ ...c }));
  const questions = brief.questions.map((q) => ({ ...q }));
  let statedBudgetInr = brief.statedBudgetInr;
  let statedWorkingDays = brief.statedWorkingDays;

  for (const prop of accepted) {
    if (prop.action === "update_budget" && prop.numericValue !== undefined) {
      statedBudgetInr = prop.numericValue;
      if (prop.targetId) {
        items = items.map((i) =>
          i.id === prop.targetId
            ? {
                ...i,
                status: "confirmed",
                authorityLevel: "authorized_decision_maker",
                detail: `Confirmed via client reply: ₹${prop.numericValue!.toLocaleString("en-IN")} ("${prop.evidenceQuote}")`,
                commitment: "client_committed",
                humanApproved: true,
                resolutionHistory: [
                  ...i.resolutionHistory,
                  { timestamp: now, action: "Budget confirmed", source: "client_reply", note: prop.evidenceQuote },
                ],
              }
            : i
        );
      }
    } else if (prop.action === "update_deadline" && prop.numericValue !== undefined) {
      statedWorkingDays = prop.numericValue;
      if (prop.targetId) {
        items = items.map((i) =>
          i.id === prop.targetId
            ? {
                ...i,
                status: "confirmed",
                authorityLevel: "authorized_decision_maker",
                detail: `Confirmed via client reply: ${prop.numericValue} working days ("${prop.evidenceQuote}")`,
                commitment: "client_committed",
                humanApproved: true,
                resolutionHistory: [
                  ...i.resolutionHistory,
                  { timestamp: now, action: "Deadline confirmed", source: "client_reply", note: prop.evidenceQuote },
                ],
              }
            : i
        );
      }
    } else if (prop.action === "exclude_item" && prop.targetId) {
      items = items.map((i) =>
        i.id === prop.targetId
          ? {
              ...i,
              status: "excluded",
              intent: "excluded",
              commitment: "excluded_by_client",
              humanApproved: false,
              detail: `${i.detail} — Excluded in reply: "${prop.evidenceQuote}"`,
              resolutionHistory: [
                ...i.resolutionHistory,
                { timestamp: now, action: "Excluded by client reply", source: "client_reply", note: prop.evidenceQuote },
              ],
            }
          : i
      );
    } else if (prop.action === "add_excluded") {
      const newItem: BriefItem = {
        id: `reply-excl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: `Excluded: ${prop.evidenceQuote.replace(/[.!?]+$/, "").slice(0, 64)}`,
        detail: prop.evidenceQuote,
        category: "constraint",
        status: "excluded",
        owner: "client",
        sourceQuote: prop.evidenceQuote,
        spanStart: null,
        spanEnd: null,
        sourceVersion: brief.clientReplyLog.length + 2,
        authorityLevel: "authorized_decision_maker",
        intent: "excluded",
        commitment: "excluded_by_client",
        humanApproved: false,
        conflictIds: [],
        dependencies: [],
        supersededBy: null,
        resolutionHistory: [
          { timestamp: now, action: "Added exclusion from reply", source: "client_reply", note: prop.evidenceQuote },
        ],
        guardrailReason: null,
        smells: [],
        phase: "Excluded",
        minHours: null,
        maxHours: null,
      };
      items = [newItem, ...items];
    } else if (prop.action === "confirm_item" && prop.targetId) {
      items = items.map((i) =>
        i.id === prop.targetId
          ? {
              ...i,
              status: "confirmed",
              authorityLevel: "authorized_decision_maker",
              intent: "mandatory",
              commitment: "client_committed",
              humanApproved: true,
              detail: `${i.detail} — Confirmed: "${prop.evidenceQuote}"`,
              guardrailReason: null,
              resolutionHistory: [
                ...i.resolutionHistory,
                { timestamp: now, action: "Confirmed by client reply", source: "client_reply", note: prop.evidenceQuote },
              ],
            }
          : i
      );
    } else if (prop.action === "add_confirmed") {
      const newItem: BriefItem = {
        id: `reply-conf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: prop.evidenceQuote.replace(/[.!?]+$/, "").slice(0, 72),
        detail: prop.evidenceQuote,
        category: "deliverable",
        status: "confirmed",
        owner: "freelancer",
        sourceQuote: prop.evidenceQuote,
        spanStart: null,
        spanEnd: null,
        sourceVersion: brief.clientReplyLog.length + 2,
        authorityLevel: "authorized_decision_maker",
        intent: "mandatory",
        commitment: "client_committed",
        humanApproved: true,
        conflictIds: [],
        dependencies: [],
        supersededBy: null,
        resolutionHistory: [
          { timestamp: now, action: "Confirmed from client reply", source: "client_reply", note: prop.evidenceQuote },
        ],
        guardrailReason: null,
        smells: [],
        phase: null,
        minHours: null,
        maxHours: null,
      };
      items = [newItem, ...items];
    } else if (prop.action === "flag_tentative") {
      const gateItem: BriefItem = {
        id: `reply-gate-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: "Pending approval / tentative reply note",
        detail: prop.evidenceQuote,
        category: "dependency",
        status: "unclear",
        owner: "client",
        sourceQuote: prop.evidenceQuote,
        spanStart: null,
        spanEnd: null,
        sourceVersion: brief.clientReplyLog.length + 2,
        authorityLevel: "unspecified",
        intent: "conditional",
        commitment: "unverified",
        humanApproved: false,
        conflictIds: [],
        dependencies: [],
        supersededBy: null,
        resolutionHistory: [
          { timestamp: now, action: "Kept pending from reply", source: "client_reply", note: prop.evidenceQuote },
        ],
        guardrailReason: "Execution remains blocked until client gives explicit approval.",
        smells: [],
        phase: null,
        minHours: null,
        maxHours: null,
      };
      items = [gateItem, ...items];
    } else if (prop.action === "resolve_conflict" && prop.targetId) {
      conflicts = conflicts.map((c) =>
        c.id === prop.targetId ? { ...c, resolved: true, resolutionNote: prop.evidenceQuote } : c
      );
    } else if (prop.action === "answer_question" && prop.targetId) {
      const qIdx = questions.findIndex((q) => q.id === prop.targetId);
      if (qIdx >= 0) {
        questions[qIdx] = { ...questions[qIdx], answered: true, clientAnswer: prop.evidenceQuote };
      }
    }
  }

  const enforced = enforceConflictConsequences(items, conflicts, brief.guardrails);

  return {
    ...brief,
    createdAt: now,
    items: enforced.items,
    conflicts: enforced.conflicts,
    questions,
    guardrails: enforced.guardrails,
    statedBudgetInr,
    statedWorkingDays,
    clientReplyLog: [
      {
        id: `reply-${Date.now()}`,
        timestamp: now,
        rawReply: rawReply.trim(),
        notes: `Reconciled ${accepted.length} approved update(s) while preserving manual edits.`,
        applied: accepted.length > 0,
        changesAppliedCount: accepted.length,
      },
      ...brief.clientReplyLog,
    ],
  };
}
