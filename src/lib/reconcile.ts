import { completionDeadline } from "./dependencies";
import {
  describeTerms,
  deriveTerms,
  isReference,
  revisedTerms,
  restrictedSpeaker,
  numberValue,
} from "./terms";
import type { BriefAnalysis, BriefItem, ReplyProposal } from "./types";

import {
  extractAuthoritativeBudgetInr,
  extractUnitQuantityPricing,
  extractMonetaryMentions,
} from "./financial";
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
    (m) => m.replace(/,/g, "__COMMA__"),
  );
  return masked
    .split(/(?<=[.!?])\s+|\n+|;\s*/)
    .map((s) => s.replace(/__COMMA__/g, ",").trim())
    .filter((s) => s.length >= 2);
}

function tokenOverlapScore(a: string, b: string): number {
  const stop = new Set([
    "the",
    "and",
    "for",
    "with",
    "need",
    "want",
    "will",
    "that",
    "this",
    "from",
    "have",
    "launch",
    "only",
    "still",
    "not",
    "for",
  ]);
  const tokA = new Set(
    a
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !stop.has(t)),
  );
  const tokB = new Set(
    b
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !stop.has(t)),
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
  const key = (s: string) =>
    s
      .normalize("NFKC")
      .trim()
      .replace(/(?<=\d),(?=\d)/g, "")
      .replace(/[.!?]+$/, "")
      .replace(/\s+/g, " ")
      .toLowerCase();
  return (
    !text.trim() ||
    brief.clientReplyLog.some(
      (r) => r.applied && key(r.rawReply) === key(text),
    ) ||
    /\b(?:historical reference|for reference only|predates?|resurfaced|old (?:email|message|proposal)|unreviewed draft)\b/i.test(
      text,
    )
  );
}

export function generateReplyProposals(
  brief: BriefAnalysis,
  rawReply: string,
): ReplyProposal[] {
  if (ignoreReply(brief, rawReply)) return [];
  const clauses = splitReplyClauses(rawReply);
  const total = extractAuthoritativeBudgetInr(rawReply);
  const proposals: ReplyProposal[] = [];
  const revises = /\b(?:withdraws?|withdrawn|replaces?|supersedes?|overrides?|no longer required|accepts? the actual|authori[sz]es?|instead of|now be|now requires?)\b/i;
  // An explicit correction must identify a single conflict, not merely share a common word.
  const ranked = brief.conflicts.filter(c=>!c.resolved && !c.id.startsWith("bounds-") && !c.evidence?.length)
    .map(c=>({c,score:tokenOverlapScore(rawReply,c.title+" "+c.quoteA+" "+c.quoteB)})).sort((a,b)=>b.score-a.score);
  const explicit = revises.test(rawReply) && !/\b(?:might|under review|pending|decide later|not yet|considering)\b/i.test(rawReply)
    && ranked[0]?.score>=2 && ranked[0].score>(ranked[1]?.score??0) ? ranked[0].c : undefined;
  if(explicit) proposals.push({id:"review-resolution",action:"resolve_conflict",targetId:explicit.id,
    label:"Review resolution · "+explicit.title,evidenceQuote:rawReply.trim(), accepted:false});
  const current = brief.terms ?? deriveTerms(brief.originalText);
  const revised = revisedTerms(brief.originalText, current, rawReply);
  if (revised)
    proposals.push({
      id: "commercial-review",
      action: "review_terms",
      targetId: null,
      label: "Review revised terms · " + describeTerms(revised),
      evidenceQuote: rawReply.trim(),
      accepted: true,
    });
  const due = completionDeadline(brief.originalText, rawReply);
  if (due)
    proposals.push({
      id: "computed-date",
      action: "add_confirmed",
      targetId: null,
      label: "Calculated deadline · " + due,
      evidenceQuote: rawReply.trim(),
      accepted: true,
    });

  for (const clause of clauses) {
    if (
      clause.endsWith("?") ||
      isReference(clause) ||
      restrictedSpeaker(rawReply, rawReply.indexOf(clause))
    )
      continue;
    if (/\b(?:being reviewed|under review|will decide later|not yet decided)\b/i.test(clause))continue;
    if (/\b(?:correction|actually|incorrectly|will now|now be|has changed|rescheduled|updated|revised|withdraws?|supersedes?|overrides?)\b/i.test(clause) &&
        !/\b(?:might|maybe|unapproved|not yet|pending)\b|₹|\b(?:budget|working days?)\b/i.test(clause)){
      const candidates=brief.items.filter(i=>i.status==="confirmed" && !i.supersededBy && !i.resolutionHistory.some(h=>h.source==="manual_edit"))
       .map(i=>({i,score:tokenOverlapScore(clause,i.detail)})).sort((a,b)=>b.score-a.score);
      const target=candidates[0]?.score>=2 && candidates[0].score>(candidates[1]?.score??0) ? candidates[0].i : null;
      proposals.push({id:"revision-"+proposals.length,action:"record_revision",targetId:target?.id??null,
        label:target?"Review replacement for "+target.title:"Record clarification for review",evidenceQuote:clause,accepted:!target});
      continue;
    }
    if (due && /completed on/i.test(clause)) continue;
    if (
      revised &&
      /count|payment|advance|incentive|bonus|returned for revision/i.test(
        clause,
      )
    )
      continue;
    if (
      /\b(?:no change|remain[s]? unchanged|nothing else changes|do not change|without (?:any )?(?:extra|additional)|no additional (?:payment|fee))\b/i.test(
        clause,
      )
    )
      continue;
    if (
      /\b(?:revoked|revoke|rescinded|withdrawn|remove its)\b/i.test(clause) &&
      revised
    )
      continue;
    // 0. Pending approval gate -> keep blocked, never promote to Confirmed!
    if (
      STILL_PENDING_GATE_RE.test(clause) ||
      /\b(?:unless|until|without (?:prior |written )?(?:permission|approval)|before receiving|only after|not yet approved)\b/i.test(
        clause,
      )
    ) {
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

    const isNegated = NEGATION_RE.test(
      clause.replace(
        /\b(?:no more than|not later than|not per|no less than|not to exceed|not only)\b/gi,
        "",
      ),
    );
    const isTentative = TENTATIVE_RE.test(clause);

    // 1. Authoritative budget or derived quantity * unit price confirmation
    const unitPricing = extractUnitQuantityPricing(clause);
    const authBudget = extractAuthoritativeBudgetInr(clause);
    const amounts = extractMonetaryMentions(clause);
    if (
      amounts.some((m) =>
        [
          "PAYMENT",
          "HISTORICAL_REFERENCE",
          "UNTRUSTED_REFERENCE",
          "CONTINGENT",
          "SPECULATION",
        ].includes(m.role),
      )
    )
      continue;
    if (revised && amounts.some((m) => m.role === "ADDITIVE_FEE")) continue;
    if (amounts.some((m) => m.role === "UNIT_PRICE") && !unitPricing) continue;
    const pricedOrder =
      unitPricing?.currency === "INR" &&
      amounts.length === 1 &&
      amounts[0].role === "UNIT_PRICE" &&
      CONFIRM_RE.test(clause) &&
      !/\b(?:add|more|extra|increase|revoke|remove|reject)\b/i.test(clause);
    const budget =
      pricedOrder && total === null
        ? unitPricing.total
        : authBudget === total
          ? total
          : null;

    if (
      budget !== null &&
      !isNegated &&
      !isTentative &&
      !/\b(last\s+time|another\s+supplier)\b/i.test(clause)
    ) {
      const missingBudget = brief.items.find(
        (i) =>
          i.category === "budget" &&
          (i.status === "missing" || i.status === "unclear"),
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
        (i) =>
          i.category === "date" &&
          (i.status === "missing" || i.status === "unclear"),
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
        (i) =>
          i.status !== "excluded" &&
          tokenOverlapScore(clause, `${i.title} ${i.detail}`) >= 1,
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
      .filter((c) => !c.resolved && !c.id.startsWith("bounds-"))
      .map((c) => ({
        conflict: c,
        score: tokenOverlapScore(clause, `${c.title} ${c.quoteA} ${c.quoteB}`),
      }))
      .sort((a, b) => b.score - a.score)[0];

    if (
      !explicit && bestConflict &&
      bestConflict.score >= 1 &&
      /\b(pilot|staging|public|prefer|use|instead|go\s+with|confirm|final|stick\s+to|choose)\b/i.test(
        clause,
      )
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
      .filter(
        (i) =>
          (i.status === "unclear" || i.status === "missing") &&
          !i.resolutionHistory.some((h) => h.source === "manual_edit") &&
          !i.conflictIds.some((id) =>
            brief.conflicts.some((c) => c.id === id && !c.resolved),
          ),
      )
      .map((i) => ({
        item: i,
        score:
          tokenOverlapScore(clause, `${i.title} ${i.detail}`) +
          (/\b\d+\s*(?:pages?|units?|pieces?|items?|desks?|shirts?)\b/i.test(
            clause,
          ) && i.category === "deliverable"
            ? 2
            : 0),
      }))
      .sort((a, b) => b.score - a.score)[0];

    if (bestItem && bestItem.score >= 2 && !clause.endsWith("?")) {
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
      (CONFIRM_RE.test(clause) ||
        /\b\d+\s*(?:pages?|units?|pieces?|items?|modules?)\b/i.test(clause)) &&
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
      if (q.answered || brief.conflicts.some(c=>c.question===q.question && !c.resolved)) continue;
      if (tokenOverlapScore(clause, `${q.question} ${q.reason}`) >= 1) {
        if (
          !proposals.some(
            (p) => p.action === "answer_question" && p.targetId === q.id,
          )
        ) {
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
  proposals: ReplyProposal[],
): BriefAnalysis {
  if (ignoreReply(brief, rawReply)) return brief;
  const now = new Date().toISOString();
  const valid = generateReplyProposals(brief, rawReply);
  const accepted = valid.filter((v) =>
    proposals.some(
      (p) =>
        p.accepted &&
        p.action === v.action &&
        p.targetId === v.targetId &&
        p.evidenceQuote === v.evidenceQuote &&
        p.numericValue === v.numericValue &&
        p.label === v.label,
    ),
  );
  const before = brief.terms ?? deriveTerms(brief.originalText);
  const terms = accepted.some((p) => p.action === "review_terms")
    ? (revisedTerms(brief.originalText, before, rawReply) ?? before)
    : before;
  const delta =
    terms.additions.filter((a) => !a.revoked).length -
    before.additions.filter((a) => !a.revoked).length;

  let items = brief.items.map((i) => ({
    ...i,
    resolutionHistory: [...i.resolutionHistory],
  }));
  let conflicts = brief.conflicts.map((c) => ({ ...c }));
  const questions = brief.questions.map((q) => ({ ...q }));
  let statedBudgetInr = brief.statedBudgetInr;
  let statedWorkingDays = brief.statedWorkingDays;

  if (delta) {
    const changes = terms.additions.filter((a) => !a.revoked);
    for (const addition of terms.additions) {
      const index = terms.additions.indexOf(addition);
      if (addition.revoked && !before.additions[index]?.revoked) {
        items = items.map((i) =>
          i.sourceQuote === addition.quote
            ? {
                ...i,
                status: "excluded",
                humanApproved: false,
                commitment: "excluded_by_client",
                intent: "excluded",
                resolutionHistory: [
                  ...i.resolutionHistory,
                  {
                    timestamp: now,
                    source: "client_reply",
                    action: "Approval revoked",
                    note: rawReply,
                  },
                ],
              }
            : i,
        );
      } else if (!addition.revoked && !before.additions[index]) {
        accepted.push({
          id: "addition-" + index,
          action: "add_confirmed",
          targetId: null,
          label: "Approved scope addition",
          accepted: true,
          evidenceQuote: addition.quote,
        });
      }
    }
    conflicts = conflicts.map((c) => {
      if (c.title !== "Roster exceeds available places") return c;
      const counts = c.question.match(/(\d+) people for (\d+) places/);
      if (!counts) return c;
      const remaining = Number(counts[1]) - Number(counts[2]);
      const covers = changes.some(
        (a) =>
          new RegExp(
            "\\b(?:remaining|remaining group of) (?:[a-z]+|\\d+)\\b",
            "i",
          ).test(a.quote) &&
          numberValue(
            a.quote.match(/remaining (?:group of )?(\w+)/i)?.[1] ?? "",
          ) === remaining,
      );
      questions.forEach((q) => {
        if (q.question === c.question) {
          q.answered = covers;
          q.clientAnswer = covers ? rawReply : "";
        }
      });
      return { ...c, resolved: covers, resolutionNote: covers ? rawReply : "" };
    });
  }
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
                  {
                    timestamp: now,
                    action: "Budget confirmed",
                    source: "client_reply",
                    note: prop.evidenceQuote,
                  },
                ],
              }
            : i,
        );
      }
    } else if (
      prop.action === "update_deadline" &&
      prop.numericValue !== undefined
    ) {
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
                  {
                    timestamp: now,
                    action: "Deadline confirmed",
                    source: "client_reply",
                    note: prop.evidenceQuote,
                  },
                ],
              }
            : i,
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
                {
                  timestamp: now,
                  action: "Excluded by client reply",
                  source: "client_reply",
                  note: prop.evidenceQuote,
                },
              ],
            }
          : i,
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
          {
            timestamp: now,
            action: "Added exclusion from reply",
            source: "client_reply",
            note: prop.evidenceQuote,
          },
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
                {
                  timestamp: now,
                  action: "Confirmed by client reply",
                  source: "client_reply",
                  note: prop.evidenceQuote,
                },
              ],
            }
          : i,
      );
    } else if (prop.action === "record_revision") {
      const target=items.find(i=>i.id===prop.targetId);
      const id="revision-"+now+"-"+prop.id;
      if(target){
        target.supersededBy=id;
        target.humanApproved=false;
        target.status="unclear";
        target.resolutionHistory.push({timestamp:now,source:"client_reply",action:"Superseded",note:prop.evidenceQuote});
      }
      items.unshift({id,title:"Client clarification",detail:prop.evidenceQuote,category:"constraint",
        status:"unclear",owner:"tbd",sourceQuote:prop.evidenceQuote,spanStart:null,spanEnd:null,
        sourceVersion:brief.clientReplyLog.length+2,authorityLevel:"unspecified",intent:"tentative",
        commitment:"unverified",humanApproved:false,conflictIds:[],dependencies:[],supersededBy:null,
        resolutionHistory:[{timestamp:now,source:"client_reply",action:"Clarification",note:prop.evidenceQuote}],
        guardrailReason:"Review affected requirements before committing.",smells:[],phase:null,minHours:null,maxHours:null});
    } else if (prop.action === "add_confirmed") {
      const newItem: BriefItem = {
        id: `reply-conf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title:
          prop.id === "computed-date"
            ? prop.label
            : prop.evidenceQuote.replace(/[.!?]+$/, "").slice(0, 72),
        detail: prop.evidenceQuote,
        category: prop.id === "computed-date" ? "date" : "deliverable",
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
          {
            timestamp: now,
            action: "Confirmed from client reply",
            source: "client_reply",
            note: prop.evidenceQuote,
          },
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
          {
            timestamp: now,
            action: "Kept pending from reply",
            source: "client_reply",
            note: prop.evidenceQuote,
          },
        ],
        guardrailReason:
          "Execution remains blocked until client gives explicit approval.",
        smells: [],
        phase: null,
        minHours: null,
        maxHours: null,
      };
      items = [gateItem, ...items];
    } else if (prop.action === "resolve_conflict" && prop.targetId) {
      const resolved=conflicts.find(c=>c.id===prop.targetId);
      for(const q of questions) if(q.question===resolved?.question){q.answered=true;q.clientAnswer=prop.evidenceQuote;}
      conflicts = conflicts.map((c) =>
        c.id === prop.targetId
          ? { ...c, resolved: true, resolutionNote: prop.evidenceQuote }
          : c,
      );
    } else if (prop.action === "answer_question" && prop.targetId) {
      const qIdx = questions.findIndex((q) => q.id === prop.targetId);
      if (qIdx >= 0) {
        questions[qIdx] = {
          ...questions[qIdx],
          answered: true,
          clientAnswer: prop.evidenceQuote,
        };
      }
    }
  }

  const enforced = enforceConflictConsequences(
    items,
    conflicts,
    brief.guardrails,
  );

  return {
    ...brief,
    createdAt: now,
    terms,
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
        notes: `Reconciled ${accepted.length} approved update(s) while preserving manual edits. ${terms !== before ? describeTerms(terms) : ""}`,
        applied: accepted.length > 0,
        changesAppliedCount: accepted.length,
      },
      ...brief.clientReplyLog,
    ],
  };
}
