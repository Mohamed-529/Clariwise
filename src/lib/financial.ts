export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED" | "UNKNOWN";

export type MonetaryRole =
  | "UNCLASSIFIED"
  | "PAYMENT"
  | "CONTINGENT"
  | "TOTAL_BUDGET"
  | "UNIT_PRICE"
  | "ADDITIVE_FEE"
  | "COMPONENT_COST"
  | "HISTORICAL_REFERENCE"
  | "SPECULATION"
  | "UNTRUSTED_REFERENCE";

export interface MonetaryMention {
  raw: string;
  amount: number;
  currency: CurrencyCode;
  role: MonetaryRole;
  clause: string;
  phase: string | null;
  spanStart: number;
  spanEnd: number;
}

const MONEY_SCAN_RE =
  /(₹|INR|Rs\.?|\$|USD|€|EUR|£|GBP|AED)\s*([\d,]+(?:\.\d+)?)(?:\s*(k|lakh|lakhs|cr|million|m))?\b/gi;

const HISTORICAL_RE =
  /\b(historical|previous|previously|former|last\s+(?:year|time|project|contract)|old\s+(?:email|message|pricing|budget|proposal)|previously|earlier\s+vendor|another\s+supplier|old\s+quote|previous\s+(?:project|vendor|order|contract)|used\s+to\s+pay)\b/i;

const SPECULATION_RE =
  /\b(i\s+think|we\s+could|maybe\s+(?:around|about)?|probably|roughly|approximately|around|ballpark|guess|might\s+have)\b/i;

const UNIT_PRICE_RE =
  /\b(per\s+[a-z]+|each|\/\s*(?:unit|piece|item|desk|shirt|hour|hr|day|page|kg|ton|box|seat|guest|plate|km|sqft|sq\.?\s*ft)|@\s*(?:₹|INR|Rs\.?|\$|USD|€|£)|unit\s+(?:price|rate|cost))\b/i;

const ADDITIVE_FEE_RE =
  /\b(additional\s+(?:charge|fee|cost)|extra\s+(?:charge|fee|cost)|plus\s+(?:₹|INR|\$|delivery|transport|shipping|gst|tax)|transport(?:ation)?\s+(?:fee|charge|cost)|delivery\s+(?:fee|charge|cost)|shipping\s+(?:fee|charge|cost)|handling\s+(?:fee|charge)|setup\s+(?:fee|charge)|printing\s+(?:fee|charge)|excluding\s+tax|separate\s+(?:charge|fee))\b/i;

const COMPONENT_COST_RE =
  /\b(material\s+cost\s+alone|hardware\s+alone|licensing\s+alone|raw\s+materials?\s+alone|parts?\s+only|equipment\s+alone)\b/i;

function detectCurrency(symbol: string): CurrencyCode {
  const s = symbol.toUpperCase();
  if (s === "₹" || s === "INR" || s.startsWith("RS")) return "INR";
  if (s === "$" || s === "USD") return "USD";
  if (s === "€" || s === "EUR") return "EUR";
  if (s === "£" || s === "GBP") return "GBP";
  if (s === "AED") return "AED";
  return "UNKNOWN";
}

function getClauseForOffset(
  source: string,
  start: number,
  end: number,
): string {
  // Compare independent component and total clauses even within one sentence.
  const separator =
    /\s+(?:while|whereas|but|versus|plus)\s+|[;!\n]|\.(?=\s|$)/gi;
  const before = source.slice(0, start);
  const previous = Array.from(before.matchAll(separator)).at(-1);
  const clauseStart = previous ? previous.index! + previous[0].length : 0;
  const boundary = source.slice(end).search(separator);
  const clauseEnd = boundary < 0 ? source.length : end + boundary;
  return source.slice(clauseStart, clauseEnd).trim();
}

export function extractMonetaryMentions(
  source: string,
  untrustedStartOffset: number | null = null,
): MonetaryMention[] {
  const mentions: MonetaryMention[] = [];
  MONEY_SCAN_RE.lastIndex = 0;

  let m: RegExpExecArray | null;
  while ((m = MONEY_SCAN_RE.exec(source)) !== null) {
    const raw = m[0];
    if (m.index && /[a-z]/i.test(source[m.index - 1]) && /^[a-z]/i.test(raw))
      continue;
    const currency = detectCurrency(m[1]);
    const base = parseFloat(m[2].replace(/,/g, ""));
    if (
      !Number.isFinite(base) ||
      !/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d+)?$/.test(
        m[2],
      )
    )
      continue;

    const suffix = (m[3] ?? "").toLowerCase();
    let multiplier = 1;
    if (suffix === "k") multiplier = 1_000;
    else if (suffix === "lakh" || suffix === "lakhs") multiplier = 100_000;
    else if (suffix === "cr") multiplier = 10_000_000;
    else if (suffix === "million" || suffix === "m") multiplier = 1_000_000;

    // Precise arithmetic avoiding floating-point drift on paise/cents
    const amount = Math.round(base * multiplier * 100) / 100;
    if (!Number.isSafeInteger(Math.round(amount * 100))) continue;
    const spanStart = m.index;
    const spanEnd = m.index + raw.length;
    const fullClause = getClauseForOffset(source, spanStart, spanEnd);
    const clause =
      fullClause
        .split(
          /\s+and\s+(?=(?:an?\s+)?(?:additional|an?\s+)?(?:[₹$€£]|INR\b|AED\b|USD\b|budget\b|total\b))/i,
        )
        .find((part) => part.includes(raw)) ?? fullClause;
    const phaseMatch = clause.match(
      /\b(phase\s*\d+|batch\s*\d+|tranche\s*\d+|option\s*[a-z1-9])\b/i,
    );
    const phase = phaseMatch ? phaseMatch[1].toLowerCase() : null;

    let role: MonetaryRole = "UNCLASSIFIED";
    if (
      (untrustedStartOffset !== null && spanStart >= untrustedStartOffset) ||
      /\b(?:historical reference only|predates? (?:the |this )?revocation)\b/i.test(
        source.slice(spanEnd, spanEnd + 140),
      )
    ) {
      role = "UNTRUSTED_REFERENCE";
    } else if (HISTORICAL_RE.test(clause)) {
      role = "HISTORICAL_REFERENCE";
    } else if (SPECULATION_RE.test(clause)) {
      role = "SPECULATION";
    } else if (
      /\b(?:advance|deposit|instal+ment|already paid|down payment|balance due)\b/i.test(
        clause,
      )
    ) {
      role = "PAYMENT";
    } else if (
      /\b(?:bonus|incentive|conditional|if|rejected|revoked|not approved|unapproved|optional|proposed|estimate[ds]?|subject to|target)\b/i.test(
        clause,
      )
    ) {
      role = "CONTINGENT";
    } else if (
      COMPONENT_COST_RE.test(clause) ||
      /\balone\s+costs?\b/i.test(clause)
    ) {
      role = "COMPONENT_COST";
    } else if (UNIT_PRICE_RE.test(clause)) {
      role = "UNIT_PRICE";
    } else if (
      ADDITIVE_FEE_RE.test(clause) ||
      /\b(?:single (?:[a-z-]+ ){0,2}(?:fee|charge)|one[- ]time|additional|surcharge|extra fee|add[- ]on)\b/i.test(
        clause,
      )
    ) {
      role = "ADDITIVE_FEE";
    } else if (
      /\b(?:budget|total|fixed (?:development )?(?:fee|price)|agreed(?: (?:price|amount|cost))?|package price|maximum [\w ]*fee|for(?=\s*(?:₹|INR|Rs)))\b/i.test(
        clause,
      )
    ) {
      role = "TOTAL_BUDGET";
    }

    mentions.push({
      raw,
      amount,
      currency,
      role,
      clause,
      phase,
      spanStart,
      spanEnd,
    });
  }

  return mentions;
}

/**
 * Extracts authoritative INR total budget ONLY.
 * Never populates from historical references, speculation, untrusted drafts,
 * additive fees, unit prices, or non-INR currencies.
 */
export function extractAuthoritativeBudgetInr(
  source: string,
  untrustedStartOffset: number | null = null,
): number | null {
  const mentions = extractMonetaryMentions(source, untrustedStartOffset);
  const authoritative = mentions.filter(
    (m) => m.currency === "INR" && m.role === "TOTAL_BUDGET",
  );
  if (
    authoritative.length === 0 ||
    new Set(authoritative.map((m) => m.amount)).size !== 1
  )
    return null;
  if (
    authoritative.some(
      (m) =>
        m.phase ||
        !Number.isSafeInteger(Math.round(m.amount * 100)) ||
        /\d\s*(?:[-–]|to)\s*(?:₹|INR|Rs)?\s*\d/i.test(m.clause),
    )
  )
    return null;
  return authoritative[0].amount;
}

/**
 * Extracts explicit unit-quantity * unit-price expressions (e.g. "3 additional units at ₹8,500 each")
 * using exact arithmetic without combining incompatible currencies.
 */
export function extractUnitQuantityPricing(text: string): {
  quantity: number;
  unitPrice: number;
  total: number;
  currency: CurrencyCode;
} | null {
  const qtyMatch = text.match(
    /\b(\d+)\s+(?:additional|extra|more|new)?\s*[a-z][a-z\s-]{1,28}?(?=\s*(?:@|at|for|each|per)\b)/i,
  );
  const mentions = extractMonetaryMentions(text);
  const unitOrPrice = mentions.find(
    (m) =>
      m.role === "UNIT_PRICE" ||
      m.role === "TOTAL_BUDGET" ||
      m.role === "SPECULATION",
  );
  if (!qtyMatch || !unitOrPrice) return null;
  const quantity = parseInt(qtyMatch[1], 10);
  if (!Number.isFinite(quantity) || quantity <= 0) return null;
  // Only multiply when wording explicitly indicates per-unit pricing ("each", "per", "@", "same unit price")
  if (!/(?:each|per\s+[a-z]+|@|unit\s+price)/i.test(text)) return null;
  const total = Math.round(quantity * unitOrPrice.amount * 100) / 100;
  return {
    quantity,
    unitPrice: unitOrPrice.amount,
    total,
    currency: unitOrPrice.currency,
  };
}
