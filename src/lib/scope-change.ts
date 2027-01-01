import type { ScopeChangeKind, ScopeDeltaItem } from "./types";
import { extractUnitQuantityPricing } from "./financial";

const CURRENCY_TOKEN_RE =
  /(?:₹|INR|Rs\.?|\$|USD|€|EUR|£|GBP|AED)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:k|lakh|lakhs|cr|million))?|\b\d+(?:\.\d+)?\s*(?:lakh|lakhs|k)\b/gi;

const UNCHANGED_OR_SCHEDULE_RE =
  /\b(remains?\s+unchanged|stays?\s+(?:the\s+)?same|no\s+change\s+to|same\s+unit\s+price|same\s+rate|keep\s+(?:the\s+)?(?:same|original|previous)\s+(?:deadline|budget|timeline|date|transport|rate)|deliver\s+(?:them|it)\s+with\s+(?:the\s+)?(?:second|next|same)\s+batch|additional\s+delivery\s+deadline\s+is|deadline\s+is\s+\d{1,2}\s+[a-z]+)\b/i;

const REJECTION_OR_NOT_APPROVED_RE =
  /\b(not\s+approved|do\s+not\s+(?:add|include|proceed|build)|don['’]?t\s+(?:add|include|proceed|build)|reject(?:ed)?|skip\s+this|cancel\s+the\s+change|hold\s+off|no\s+approval\s+yet|haven['’]?t\s+approved|vendam|venam|nahi\s+chahiye)\b/i;

const CONSIDERATION_OR_ESTIMATE_RE =
  /\b(considering|thinking\s+about|maybe\s+(?:we\s+could\s+(?:also\s+)?)?add|might\s+(?:also\s+)?add|how\s+much\s+would|can\s+you\s+quote|estimate\s+for|what\s+would\s+it\s+cost|exploring|would\s+it\s+be\s+possible|just\s+asking|not\s+sure\s+yet|before\s+deciding)\b/i;

const EXPLICIT_APPROVAL_RE =
  /\b(i\s+approve|we\s+approve|approved\s+adding|go\s+ahead\s+(?:and|with)\s+add|confirmed\s+adding|please\s+proceed\s+with\s+adding)\b/i;

const REMOVAL_RE =
  /\b(remove|drop|cut|take\s+out|no\s+longer\s+need|cancel)\b/i;

const MODIFICATION_RE =
  /\b(change\s+.*\s+to|replace\s+.*\s+with|update\s+.*\s+to|switch\s+.*\s+to|increase\s+.*\s+to|reduce\s+.*\s+to)\b/i;

export function parseCurrencyAmount(text: string): number | null {
  const m = text.match(
    /(?:₹|INR|Rs\.?|\$|USD|€|EUR|£|GBP|AED)\s*([\d,]+(?:\.\d+)?)\s*(k|lakh|lakhs)?/i
  );
  if (!m) return null;
  const base = parseFloat(m[1].replace(/,/g, ""));
  if (!Number.isFinite(base)) return null;
  const suffix = (m[2] ?? "").toLowerCase();
  if (suffix === "k") return Math.round(base * 1000);
  if (suffix === "lakh" || suffix === "lakhs") return Math.round(base * 100000);
  return Math.round(base * 100) / 100;
}

function protectNumericExpressions(input: string): { masked: string; tokens: Map<string, string> } {
  const tokens = new Map<string, string>();
  let idx = 0;
  const masked = input.replace(CURRENCY_TOKEN_RE, (match) => {
    const key = `__NUMTOKEN_${idx++}__`;
    tokens.set(key, match);
    return key;
  });
  return { masked, tokens };
}

function restoreNumericExpressions(text: string, tokens: Map<string, string>): string {
  let out = text;
  for (const [key, val] of tokens.entries()) {
    out = out.replaceAll(key, val);
  }
  return out;
}

function cleanScopePhrase(raw: string): string {
  return raw
    .replace(/^(?:hey|hi|bro|hello|quick\s+update|small\s+change|one\s+more\s+thing)[,!.\s]*/gi, "")
    .replace(/^(?:small\s+change|quick\s+question|also)[,!.\s]*/gi, "")
    .replace(
      /^(?:i\s+approve\s+adding|we\s+approve\s+adding|approved\s+adding|i\s+am\s+considering\s+adding|we\s+are\s+considering\s+adding|considering\s+adding|can\s+we\s+(?:also\s+)?add|could\s+we\s+(?:also\s+)?add|please\s+(?:also\s+)?add|also\s+add|add|include)\s+/i,
      ""
    )
    .replace(/\s+(?:for\s+an\s+additional\s+__NUMTOKEN_\d+__|at\s+__NUMTOKEN_\d+__(?:\s+each)?|for\s+__NUMTOKEN_\d+__)\s*$/i, "")
    .replace(/\s*(?:before\s+launch|as\s+well|too|please)[?.!]*$/i, "")
    .trim();
}

/**
 * Contextual, number-safe, intent-aware, idempotent Change-Order extraction.
 * - Never splits inside ₹6,000 / ₹1,25,000 / $1,250.50
 * - Classifies schedule/batch/price-carryover clauses as unchanged_constraint (never asks for hours)
 * - Computes explicit unitQuantity * unitPrice deltas when stated (e.g., 3 additional units @ ₹8,500)
 * - Distinguishes approved changes vs. unapproved proposals ("Potential impact") vs. rejections
 */
export function extractContextualScopeChanges(
  followUpMessage: string,
  lockedConfirmedTitles: string[]
): ScopeDeltaItem[] {
  const normalizedLocked = lockedConfirmedTitles.map((t) => t.toLowerCase());
  const { masked, tokens } = protectNumericExpressions(followUpMessage);

  const sentences = masked
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const results: ScopeDeltaItem[] = [];

  for (const sentenceMasked of sentences) {
    const sentence = restoreNumericExpressions(sentenceMasked, tokens);

    // 1. Unchanged constraints / batch / deadline metadata -> NEVER a deliverable
    if (UNCHANGED_OR_SCHEDULE_RE.test(sentence)) {
      const normalizedTitle = sentence.replace(/[.!?]+$/, "");
      if (!results.some((r) => r.title.toLowerCase() === normalizedTitle.toLowerCase())) {
        results.push({
          id: `delta-${results.length + 1}`,
          title: normalizedTitle,
          sourceQuote: sentence,
          kind: "unchanged_constraint",
          approvalState: "informational",
          clientApprovedAdditionalInr: null,
          unitQuantity: null,
          unitPrice: null,
          minHours: null,
          maxHours: null,
          accepted: false,
        });
      }
      continue;
    }

    const isRejected = REJECTION_OR_NOT_APPROVED_RE.test(sentence);
    const isConsideration = !isRejected && CONSIDERATION_OR_ESTIMATE_RE.test(sentence);
    const isApproved = !isRejected && !isConsideration && EXPLICIT_APPROVAL_RE.test(sentence);
    const isRemoval = !isRejected && REMOVAL_RE.test(sentence);
    const isMod = !isRejected && MODIFICATION_RE.test(sentence);

    const unitPricing = extractUnitQuantityPricing(sentence);
    const directAmount = parseCurrencyAmount(sentence);
    const computedPrice = unitPricing ? unitPricing.total : directAmount;

    if (isRejected && !/\b(add|include|build|feature|login|payment|integration|module|units?|items?)\b/i.test(sentence)) {
      const normalizedTitle = sentence.replace(/[.!?]+$/, "");
      if (!results.some((r) => r.title.toLowerCase() === normalizedTitle.toLowerCase())) {
        results.push({
          id: `delta-${results.length + 1}`,
          title: normalizedTitle,
          sourceQuote: sentence,
          kind: "rejected_change",
          approvalState: "rejected",
          clientApprovedAdditionalInr: null,
          unitQuantity: null,
          unitPrice: null,
          minHours: null,
          maxHours: null,
          accepted: false,
        });
      }
      continue;
    }

    const partsMasked = sentenceMasked
      .split(/(?:\s+and\s+|,\s*|\s*\+\s*|;\s*)/i)
      .map((p) => cleanScopePhrase(p))
      .filter((p) => p.length >= 3);

    const candidates = partsMasked.length > 0 ? partsMasked : [cleanScopePhrase(sentenceMasked)];

    for (const partMasked of candidates) {
      const part = restoreNumericExpressions(partMasked, tokens).replace(/[.!?]+$/, "").trim();
      if (part.length < 3) continue;
      if (/^(?:bro|hi|hey|hello|thanks|small change|for an additional)$/i.test(part)) continue;
      if (/^(?:₹|INR|Rs\.?|\$|USD|€|£)\s*[\d,.]+$/i.test(part)) continue;

      const lower = part.toLowerCase();
      const alreadyInV1 = normalizedLocked.some((t) => t.includes(lower) || lower.includes(t));
      if (alreadyInV1 && !isRemoval && !isMod) continue;
      if (results.some((r) => r.title.toLowerCase() === lower)) continue;

      let kind: ScopeChangeKind = "new_scope";
      let approvalState: ScopeDeltaItem["approvalState"] = "proposed";

      if (isRejected) {
        kind = "rejected_change";
        approvalState = "rejected";
      } else if (isConsideration) {
        kind = "proposed_change";
        approvalState = "proposed";
      } else if (isApproved) {
        kind = "approved_change";
        approvalState = "approved";
      } else if (isRemoval) {
        kind = "removed_scope";
        approvalState = "proposed";
      } else if (isMod) {
        kind = "modified_scope";
        approvalState = "proposed";
      }

      results.push({
        id: `delta-${results.length + 1}`,
        title: part.charAt(0).toUpperCase() + part.slice(1),
        sourceQuote: sentence,
        kind,
        approvalState,
        clientApprovedAdditionalInr: isApproved ? computedPrice : null,
        unitQuantity: unitPricing?.quantity ?? null,
        unitPrice: unitPricing?.unitPrice ?? null,
        currency: unitPricing?.currency ?? "INR",
        minHours: null,
        maxHours: null,
        accepted: isApproved,
      });
    }
  }

  return results;
}
