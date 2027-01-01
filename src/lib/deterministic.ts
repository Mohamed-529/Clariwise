import {ruleKind} from "./constraints";
import { deriveTerms, isReference, restrictedSpeaker } from "./terms";
import { quantityConflicts } from "./quantities";
import type {
  AuthorityLevel,
  BriefAnalysis,
  BriefItem,
  ClarificationQuestion,
  ConflictItem,
  GuardrailEvent,
  RawAiSuggestion,
  RequirementStatus,
} from "./types";
import { redactForAi } from "./redact";
import { enforceConflictConsequences } from "./eligibility";
import { augmentAdaptiveMissingDecisions } from "./missing";
import {
  extractAuthoritativeBudgetInr,
  extractMonetaryMentions,
} from "./financial";
import { detectTemporalAndDependencyConflicts } from "./dependencies";

interface SpanMatch {
  start: number;
  end: number;
  exactText: string;
}

const ISO_SMELLS: Array<{ label: string; regex: RegExp; hint: string }> = [
  {
    label: "Subjective qualifier",
    regex: /\b(modern|super clean|sleek|nice|clean|attractive|professional|user[- ]friendly|intuitive|something cool|premium|affordable|stylish|dark colou?r|bright colou?r|light colou?r|good quality|best quality)\b/gi,
    hint: "Needs concrete specification, reference, or measurable standard",
  },
  {
    label: "Vague timeline",
    regex: /\b(asap|soon|quickly|urgent|next week|fast|immediately|whenever possible|somehow)\b/gi,
    hint: "Needs an exact calendar date or agreed schedule",
  },
  {
    label: "Tentative qualifier",
    regex: /\b(maybe|around|mostly|roughly|probably|approximately|if possible)\b/gi,
    hint: "Confirm exact commitment before locking scope",
  },
  {
    label: "Open-ended revisions",
    regex: /\b(tweak(?: it)? until|until (?:the )?team loves|unlimited revisions|keep changing)\b/gi,
    hint: "Cap revision rounds and name one approver",
  },
  {
    label: "Unverified prototype",
    regex: /\b(80%\s*(?:is\s*)?done|almost done|already built in lovable|already built in bolt|prototype is ready)\b/gi,
    hint: "Inspect working deliverables & persistence before quoting",
  },
  {
    label: "Open-ended scope",
    regex: /\b(etc\.?|and more|similar features|small change|standard stuff)\b/gi,
    hint: "List exact deliverables explicitly",
  },
];

const UNREVIEWED_DRAFT_RE =
  /\b(haven['’]?t reviewed|not reviewed|unreviewed|haven['’]?t checked|did not review)\b/i;

const EXPLICIT_ADOPTION_RE =
  /\b(read every line|(?<!(?:not|n['’]t)\s)reviewed (?:it|everything|all)|confirm(?:ed)? (?:i |we )?want|explicitly approve|approved all)\b/i;

const DRAFT_SECTION_RE = /\b(draft\s*:|ai draft\s*:|expanded idea\s*:)/i;

function isExclusion(text: string) {
  // A negative quantifier, timing dependency or waived fee is not a removed deliverable.
  const remainder = text.replace(/\b(?:no|not) (?:later than|earlier than|more than|less than|greater than|to exceed|per\b|only\b)|\b(?:without|no) (?:any )?(?:extra|additional) (?:[\w-]+ ){0,2}(?:fee|cost|charge|payment)s?\b|\bnot (?:an? )?(?:additional|extra) (?:charge|fee|payment)\b/gi,"").replace(/\b(?:no (?:more|less|later|earlier) than|not (?:exceed|before|after|until|later than|less than|more than)|without (?:any )?(?:additional|extra) (?:[\w-]+ ){0,2}(?:costs?|charges?|fees?)|not per [\w-]+|no public launch before)\b/gi, "");
  return NEGATION_RE.test(remainder);
}

const NEGATION_RE =
  /\b(no|not|without|exclude|excluded|outside (?:launch|current|initial)\s*scope|don['’]?t need|do not need|skip|never|prohibit(?:ed)?|venam|vendam|nahi\s+chahiye)\b/i;

const COMPOUND_EXCLUSION_RE =
  /^(.+?)\s+(?:but\s+not|except(?:\s+for)?|excluding|without)\s+([^.!?;]+)[.!?;]?$/i;

const CODE_MIXED_EXCLUSION_RE =
  /\b([a-z0-9][a-z0-9\s-]{1,35}?)\s+(?:venam|vendam|nahi\s+chahiye)\b/i;

const CONDITIONAL_GATE = /\b(?:must not|cannot|may not|do not|no)\b[^.!?]{1,100}\b(?:until|before receiving|without (?:[\w’\x27-]+ ){0,4}(?:permission|consent|approval|authori[sz]ation))\b|\bonly (?:after|once|upon)\b/i;
const APPROVAL_GATE_RE =
  /\b(do\s+not\s+(?:start|begin|proceed|book|produce|print|ship|publish|manufacture|launch)|don['’]?t\s+(?:start|begin|proceed|book|produce|print|ship|publish|manufacture|launch)|wait\s+until|pending\s+(?:[a-z]+\s+){0,2}approval|until\s+[a-z0-9\s-]{2,40}\s+(?:is\s+)?approved)\b/i;

const FUTURE_RE =
  /\b(may be added later|maybe later|later phase|phase\s*2|in future|post[- ]launch|for later|later stage|eventually)\b/i;

const HISTORICAL_REF_RE =
  /\b(last\s+time|previously|earlier\s+vendor|another\s+supplier|old\s+quote|previous\s+(?:project|vendor|order|contract)|used\s+to\s+pay)\b/i;

const NON_AUTH_SUGGESTION_RE =
  /\b(i\s+think|we\s+could|maybe\s+we|just\s+an?\s+idea|suggestion|what\s+if\s+we|might\s+have|rough\s+thought|brainstorm|could\s+also\s+consider)\b/i;

const AUTHORITATIVE_COMMIT_RE =
  /\b(confirmed|approved|finalized|agreed|authorized|sign[- ]?off|we\s+need|must|required|proceed\s+with)\b/i;

export function detectAuthorityLevel(
  clause: string,
  inDraftZone: boolean
): AuthorityLevel {
  if (inDraftZone) return "untrusted_reference";
  if (isReference(clause) || HISTORICAL_REF_RE.test(clause)) return "previous_project_reference";
  if (NON_AUTH_SUGGESTION_RE.test(clause) && !AUTHORITATIVE_COMMIT_RE.test(clause)) {
    return "non_authoritative_suggestion";
  }
  if (AUTHORITATIVE_COMMIT_RE.test(clause)) {
    return "authorized_decision_maker";
  }
  return "unspecified";
}

export function findVerifiedSpan(source: string, quote: string | null): SpanMatch | null {
  if (!quote || !quote.trim()) return null;
  const trimmed = quote.trim().replace(/^["'“”]+|["'“”]+$/g, "");
  if (trimmed.length < 2) return null;

  const exactIdx = source.indexOf(trimmed);
  if (exactIdx !== -1) {
    return { start: exactIdx, end: exactIdx + trimmed.length, exactText: source.slice(exactIdx, exactIdx + trimmed.length) };
  }

  const lowerIdx = source.toLowerCase().indexOf(trimmed.toLowerCase());
  if (lowerIdx !== -1) {
    return { start: lowerIdx, end: lowerIdx + trimmed.length, exactText: source.slice(lowerIdx, lowerIdx + trimmed.length) };
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
  const re = new RegExp(escaped, "i");
  const match = re.exec(source);
  if (match && match.index !== undefined) {
    return { start: match.index, end: match.index + match[0].length, exactText: match[0] };
  }

  // Recover punctuation-only variants without fabricating source offsets.
  const fold = (v: string) => v.normalize("NFKC").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,"-").toLowerCase();
  const pairs = [...source.matchAll(/\S+/gu)];
  const wanted = fold(trimmed).split(/\s+/);
  const start = pairs.findIndex((v,i)=> fold(v[0])===wanted[0] && wanted.every((w,j)=>pairs[i+j] && fold(pairs[i+j][0])===w));
  if(start>=0){
    const a=pairs[start].index!, last=pairs[start+wanted.length-1], b=last.index!+last[0].length;
    return {start:a,end:b,exactText:source.slice(a,b)};
  }
  return null;
}

export function getSurroundingClause(source: string, start: number, end: number): string {
  const before = source.slice(0, start);
  const clauseStart = Math.max(
    before.lastIndexOf("."),
    before.lastIndexOf("\n"),
    before.lastIndexOf(";"),
    before.lastIndexOf("!")
  ) + 1;
  const endsWithBoundary = /[.!?\n;]$/.test(source.slice(start, end).trimEnd());
  if (endsWithBoundary) {
    return source.slice(clauseStart, end).trim();
  }
  const after = source.slice(end);
  const nextBreaks = [after.indexOf("."), after.indexOf("\n"), after.indexOf(";"), after.indexOf("!")].filter((i) => i >= 0);
  const clauseEnd = nextBreaks.length > 0 ? end + Math.min(...nextBreaks) : source.length;
  return source.slice(clauseStart, clauseEnd).trim();
}

export function detectDraftZoneStart(source: string): number | null {
  const hasUnreviewed = UNREVIEWED_DRAFT_RE.test(source);
  const hasExplicitAdoption = EXPLICIT_ADOPTION_RE.test(source);
  if (!hasUnreviewed || hasExplicitAdoption) return null;
  const draftMatch = DRAFT_SECTION_RE.exec(source);
  if (draftMatch && draftMatch.index !== undefined) {
    return draftMatch.index;
  }
  const unreviewedMatch = UNREVIEWED_DRAFT_RE.exec(source);
  return unreviewedMatch ? unreviewedMatch.index : null;
}

export function detectSmellsInText(text: string): Array<{ label: string; phrase: string; hint: string; start: number; end: number }> {
  const found: Array<{ label: string; phrase: string; hint: string; start: number; end: number }> = [];
  for (const smell of ISO_SMELLS) {
    smell.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = smell.regex.exec(text)) !== null) {
      found.push({
        label: smell.label,
        phrase: m[0],
        hint: smell.hint,
        start: m.index,
        end: m.index + m[0].length,
      });
    }
  }
  return found;
}

export function extractBudgetInr(source: string): number | null {
  return extractAuthoritativeBudgetInr(source, detectDraftZoneStart(source));
}

export function extractWorkingDays(source: string): number | null {
  const wordToNum: Record<string, number> = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  };
  const windows = source.split(/(?<=[.!?])\s+|\n+/).filter(c=>!isReference(c) && !/\b(?:after|following|postpone|delay|calendar days|within .*receipt)\b/i.test(c));
  const duration = windows.find(c=>/working days?/i.test(c)) ?? windows.join(" ");
  const m = duration.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:working\s+)?days?\b/i);
  if (!m) return null;
  const val = m[1].toLowerCase();
  return wordToNum[val] ?? parseInt(val, 10);
}

/**
 * General deterministic conflict detector across:
 * 1. Conflicting delivery/launch dates (phase-aware, authority-aware)
 * 2. Semantic budget conflicts via financial.ts (ignores unit_price + additive_fee,
 *    distinct phases, incompatible currencies, historical/speculative/untrusted quotes)
 * 3. Mandatory vs prohibited policy clashes (authority-aware)
 * 4. Conflicting explicit deliverable counts in the same phase
 * 5. Circular dependencies & impossible schedule ordering via dependencies.ts
 */
export function detectGeneralConflicts(source: string): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  const draftZoneStart = detectDraftZoneStart(source);
  const sentences = source
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const isAuthoritativeClause = (clause: string): boolean => {
    const span = findVerifiedSpan(source, clause);
    const inDraft = draftZoneStart !== null && span !== null && span.start >= draftZoneStart;
    const auth = detectAuthorityLevel(clause, inDraft);
    return (
      auth !== "non_authoritative_suggestion" &&
      auth !== "previous_project_reference" &&
      auth !== "untrusted_reference"
    );
  };

  // 1. Conflicting launch / delivery dates
  const dateClauseRe = /([^.\n;!?]*\b\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b[^.\n;!?]*)/gi;
  const dateMatches = Array.from(source.matchAll(dateClauseRe)).filter((m) =>
    isAuthoritativeClause(m[1].trim())
  );
  if (dateMatches.length >= 2) {
    const c1 = dateMatches[0][1].trim();
    const c2 = dateMatches[1][1].trim();
    const hasDistinctPhases =
      (/\bphase\s*1\b/i.test(c1) && /\bphase\s*2\b/i.test(c2)) ||
      (/\bbatch\s*1\b/i.test(c1) && /\bbatch\s*2\b/i.test(c2));
    if (!hasDistinctPhases) {
      const hasNegatedLaunch =
        /\bno\s+(?:public\s+)?launch\s+before\b|\bnot\s+before\b|\bafter\b/i.test(c2) ||
        /\bno\s+(?:public\s+)?launch\s+before\b|\bnot\s+before\b/i.test(c1);
      const bothLaunch =
        /\b(live|launch|release|go[- ]live|final\s+delivery|handover)\b/i.test(c1) &&
        /\b(live|launch|release|go[- ]live|final\s+delivery|handover)\b/i.test(c2);
      if (hasNegatedLaunch || bothLaunch) {
        const sA = findVerifiedSpan(source, c1);
        const sB = findVerifiedSpan(source, c2);
        conflicts.push({
          id: `conflict-dates-${conflicts.length + 1}`,
          title: "Conflicting delivery dates",
          severity: "critical",
          quoteA: sA?.exactText ?? c1,
          spanAStart: sA?.start ?? null,
          spanAEnd: sA?.end ?? null,
          quoteB: sB?.exactText ?? c2,
          spanBStart: sB?.start ?? null,
          spanBEnd: sB?.end ?? null,
          affectedItemIds: [],
          question: "Do both dates refer to the same delivery milestone, or is the earlier date a preliminary stage?",
          resolved: false,
          resolutionNote: "",
        });
      }
    }
  }

  // 2. Semantic budget conflict detection (via financial.ts)
  // NEVER flags UNIT_PRICE vs ADDITIVE_FEE, distinct phases, different currencies, or historical/speculative quotes.
  const monetaryMentions = extractMonetaryMentions(source, draftZoneStart).filter(
    (m) =>
      m.role !== "HISTORICAL_REFERENCE" &&
      m.role !== "SPECULATION" &&
      m.role !== "UNTRUSTED_REFERENCE" &&
      !/(?:₹|INR|Rs\.?|\$|USD|€|£)\s*[\d,]+\s*(?:–|-|to)\s*(?:₹|INR|Rs\.?|\$|USD|€|£)?\s*[\d,]+/i.test(m.clause)
  );

  const totalBudgets = monetaryMentions.filter((m) => m.role === "TOTAL_BUDGET");
  const componentCosts = monetaryMentions.filter((m) => m.role === "COMPONENT_COST");

  // 2a. Two conflicting TOTAL_BUDGET figures for the same currency and same phase
  let budgetConflictAdded = false;
  for (let i = 0; i < totalBudgets.length && !budgetConflictAdded; i++) {
    for (let j = i + 1; j < totalBudgets.length && !budgetConflictAdded; j++) {
      const a = totalBudgets[i];
      const b = totalBudgets[j];
      const sameCurrency = a.currency === b.currency && a.currency !== "UNKNOWN";
      const samePhase = a.phase === b.phase;
      if (sameCurrency && samePhase && a.clause !== b.clause && Math.abs(a.amount - b.amount) > 0) {
        const sA = findVerifiedSpan(source, a.clause);
        const sB = findVerifiedSpan(source, b.clause);
        conflicts.push({
          id: `conflict-budget-${conflicts.length + 1}`,
          title: "Conflicting budget figures",
          severity: "critical",
          quoteA: sA?.exactText ?? a.clause,
          spanAStart: sA?.start ?? a.spanStart,
          spanAEnd: sA?.end ?? a.spanEnd,
          quoteB: sB?.exactText ?? b.clause,
          spanBStart: sB?.start ?? b.spanStart,
          spanBEnd: sB?.end ?? b.spanEnd,
          affectedItemIds: [],
          question: "Which budget figure applies to this scope, or do the two amounts cover different phases?",
          resolved: false,
          resolutionNote: "",
        });
        budgetConflictAdded = true;
      }
    }
  }

  // 2b. Mandatory COMPONENT_COST exceeding TOTAL_BUDGET of the same currency & phase
  if (!budgetConflictAdded) {
    for (const comp of componentCosts) {
      const matchingTotal = totalBudgets.find(
        (tb) => tb.currency === comp.currency && tb.phase === comp.phase && comp.amount > tb.amount
      );
      if (matchingTotal) {
        const sA = findVerifiedSpan(source, matchingTotal.clause);
        const sB = findVerifiedSpan(source, comp.clause);
        conflicts.push({
          id: `conflict-budget-${conflicts.length + 1}`,
          title: "Component cost exceeds stated budget",
          severity: "critical",
          quoteA: sA?.exactText ?? matchingTotal.clause,
          spanAStart: sA?.start ?? matchingTotal.spanStart,
          spanAEnd: sA?.end ?? matchingTotal.spanEnd,
          quoteB: sB?.exactText ?? comp.clause,
          spanBStart: sB?.start ?? comp.spanStart,
          spanBEnd: sB?.end ?? comp.spanEnd,
          affectedItemIds: [],
          question: "The stated component cost alone exceeds the total budget. Should the budget increase or is this cost covered separately?",
          resolved: false,
          resolutionNote: "",
        });
        break;
      }
    }
  }

  // 3. Mandatory vs prohibited policy clashes (authority-aware)
  const authoritativeSentences = sentences.filter(isAuthoritativeClause);
  const polarityPairs: Array<{ title: string; pos: RegExp; neg: RegExp; question: string }> = [
    {
      title: "Conflicting account / login policy",
      pos: /\b(mandatory\s+(?:user\s+)?account|must\s+(?:create\s+an?\s+)?(?:account|log\s*in|sign\s*up)|login\s+(?:is\s+)?required)\b/i,
      neg: /\b(no\s+(?:user\s+)?accounts?|guest[- ]only|without\s+(?:creating\s+)?(?:an?\s+)?(?:account|login)|no\s+login\s+required)\b/i,
      question: "Should users be required to create an account, or should guest access without accounts be supported?",
    },
    {
      title: "Conflicting personal data / phone policy",
      pos: /\b(mandatory\s+phone|require\s+phone\s+number|must\s+collect\s+phone)\b/i,
      neg: /\b(no\s+personal\s+data|zero\s+pii|do\s+not\s+collect\s+(?:phone|personal\s+data)|anonymous\s+only)\b/i,
      question: "Should phone numbers be collected as mandatory, or must the flow remain strictly free of personal data?",
    },
  ];

  for (const pair of polarityPairs) {
    const posSent = authoritativeSentences.find((s) => pair.pos.test(s));
    const negSent = authoritativeSentences.find((s) => pair.neg.test(s) && s !== posSent);
    if (posSent && negSent) {
      const sA = findVerifiedSpan(source, posSent);
      const sB = findVerifiedSpan(source, negSent);
      conflicts.push({
        id: `conflict-policy-${conflicts.length + 1}`,
        title: pair.title,
        severity: "critical",
        quoteA: sA?.exactText ?? posSent,
        spanAStart: sA?.start ?? null,
        spanAEnd: sA?.end ?? null,
        quoteB: sB?.exactText ?? negSent,
        spanBStart: sB?.start ?? null,
        spanBEnd: sB?.end ?? null,
        affectedItemIds: [],
        question: pair.question,
        resolved: false,
        resolutionNote: "",
      });
    }
  }

  // 4. Conflicting explicit deliverable counts in same phase (authority-aware)
  const wordNum: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
  const pageCountSentences = authoritativeSentences
    .filter((s) => !/\bphase\s*\d+\b/i.test(s))
    .map((s) => {
      const m = s.match(/\b(?:exactly\s+)?(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:-|\s)?pages?\b/i);
      if (!m) return null;
      const n = wordNum[m[1].toLowerCase()] ?? parseInt(m[1], 10);
      return Number.isFinite(n) ? { sentence: s, count: n } : null;
    })
    .filter((x): x is { sentence: string; count: number } => x !== null);

  if (pageCountSentences.length >= 2) {
    const a = pageCountSentences[0];
    const b = pageCountSentences.find((x) => x.count !== a.count && x.sentence !== a.sentence);
    if (b) {
      const sA = findVerifiedSpan(source, a.sentence);
      const sB = findVerifiedSpan(source, b.sentence);
      conflicts.push({
        id: `conflict-count-${conflicts.length + 1}`,
        title: "Conflicting deliverable count",
        severity: "critical",
        quoteA: sA?.exactText ?? a.sentence,
        spanAStart: sA?.start ?? null,
        spanAEnd: sA?.end ?? null,
        quoteB: sB?.exactText ?? b.sentence,
        spanBStart: sB?.start ?? null,
        spanBEnd: sB?.end ?? null,
        affectedItemIds: [],
        question: `Should the current scope include ${a.count} pages or ${b.count} pages?`,
        resolved: false,
        resolutionNote: "",
      });
    }
  }

  // 5. Circular dependencies & impossible schedule ordering
  const depConflicts = [...detectTemporalAndDependencyConflicts(source), ...quantityConflicts(source, authoritativeSentences)];
  for (const dc of depConflicts) {
    if (!conflicts.some((c) => c.title === dc.title && c.quoteA === dc.quoteA)) {
      conflicts.push(dc);
    }
  }

  return conflicts;
}

export function detectDateConflicts(source: string): ConflictItem[] {
  return detectGeneralConflicts(source).filter((c) => c.id.startsWith("conflict-dates"));
}

/**
 * Core ClariWise Verification Gate:
 * Enforces source provenance, negation/exclusion, future-scope, unreviewed AI draft,
 * ISO 29148 ambiguity smells, conflict consequences, AND adaptive missing decisions
 * identically for both Gemini and offline deterministic modes.
 */
export function verifyAndGateSuggestion(
  originalText: string,
  raw: RawAiSuggestion,
  mode: "gemini_verified" | "offline_deterministic",
  aiNotice: string | null = null
): BriefAnalysis {
  const redaction = redactForAi(originalText);
  const draftZoneStart = detectDraftZoneStart(originalText);
  const guardrails: GuardrailEvent[] = [];
  const verifiedItems: BriefItem[] = [];

  raw.items.forEach((candidate, idx) => {
    const id = `item-${idx + 1}`;
    const span = findVerifiedSpan(originalText, candidate.sourceQuote);
    let finalStatus: RequirementStatus = candidate.status;
    let commitment: BriefItem["commitment"] = "unverified";
    let intent: BriefItem["intent"] = "mandatory";
    let guardrailReason: string | null = null;
    const smells: string[] = [];

    if (finalStatus === "missing") {
      verifiedItems.push({
        id,
        title: candidate.title,
        detail: candidate.detail,
        category: candidate.category,
        status: "missing",
        owner: candidate.owner,
        sourceQuote: null,
        spanStart: null,
        spanEnd: null,
        sourceVersion: 1,
        intent: "mandatory",
        commitment: "unverified",
        authorityLevel: "unspecified",
        humanApproved: false,
        conflictIds: [],
        dependencies: [],
        supersededBy: null,
        resolutionHistory: [],
        guardrailReason: null,
        smells: [],
        phase: candidate.phase,
        minHours: null,
        maxHours: null,
      });
      return;
    }

    // Rule 1: Fabricated or unverified quote cannot be Confirmed
    if (!span) {
      if (candidate.status === "confirmed" || candidate.status === "excluded") {
        finalStatus = "unclear";
        guardrailReason = "No matching source phrase found in original message; held in Unclear.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "unclear",
          rule: "Source Provenance Gate",
          explanation: guardrailReason,
        });
      }
      verifiedItems.push({
        id,
        title: candidate.title,
        detail: candidate.detail,
        category: candidate.category,
        status: finalStatus,
        owner: candidate.owner,
        sourceQuote: null,
        spanStart: null,
        spanEnd: null,
        sourceVersion: 1,
        intent: finalStatus === "excluded" ? "excluded" : "tentative",
        commitment: "unverified",
        authorityLevel: "unspecified",
        humanApproved: false,
        conflictIds: [],
        dependencies: [],
        supersededBy: null,
        resolutionHistory: [],
        guardrailReason,
        smells,
        phase: candidate.phase,
        minHours: null,
        maxHours: null,
      });
      return;
    }

    const context = getSurroundingClause(originalText, span.start, span.end);
    // Keep the source's negation, but isolate independent coordinated predicates.
    const parts = context.split(/[,;]?\s+(?:but|whereas|while|and)\s+(?=(?:we|they|the client|you|i|no |do not|must not|without |will |must |shall |it |these |their ))/i);
    const local = parts.filter(part=>part.includes(span.exactText));
    const clause = local.length===1 ? local[0] : context;
    const kind=ruleKind(clause);
    const clauseSmells = detectSmellsInText(clause);
    clauseSmells.forEach((s) => {
      if (!smells.includes(s.label)) smells.push(s.label);
    });

    const inDraftZone = draftZoneStart !== null && span.start >= draftZoneStart;
    const authorityLevel = restrictedSpeaker(originalText,span.start) && /approve|spend|[₹$£€]/i.test(clause) ? "non_authoritative_suggestion" : detectAuthorityLevel(clause, inDraftZone);
    const isApprovalGate = APPROVAL_GATE_RE.test(clause) || CONDITIONAL_GATE.test(clause);
    const compoundMatch = !/\bwithout (?:any )?(?:extra|additional)\b/i.test(clause) && COMPOUND_EXCLUSION_RE.exec(clause);
    let finalCategory = candidate.category;

    // Rule 2: Unreviewed AI draft zone check (Provenance != Commitment)
    if (inDraftZone) {
      commitment = "unreviewed_draft";
      intent = "tentative";
      if (finalStatus === "confirmed") {
        finalStatus = "unclear";
        guardrailReason = "Phrase appears inside an unreviewed AI draft; held as proposal until client commits.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "unclear",
          rule: "Provenance != Commitment Gate",
          explanation: guardrailReason,
        });
      }
    } else if (
      authorityLevel === "non_authoritative_suggestion" ||
      authorityLevel === "previous_project_reference"
    ) {
      commitment = "unverified";
      intent = "tentative";
      if (finalStatus === "confirmed") {
        finalStatus = "unclear";
        guardrailReason =
          authorityLevel === "previous_project_reference"
            ? "Historical/previous supplier reference cannot set confirmed scope or budget."
            : "Non-authoritative suggestion requires decision-maker confirmation.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "unclear",
          rule: "Authority & Provenance Gate",
          explanation: guardrailReason,
        });
      }
    } else if(kind==="missing"){
      finalStatus="missing"; commitment="unverified"; intent="tentative";
    } else if (isApprovalGate) {
      // Pre-execution approval blocker stays visible as a gated dependency, never an unlocked execution commitment
      finalCategory = "dependency";
      commitment = "client_committed";
      intent = "conditional";
      if (finalStatus !== "unclear") {
        finalStatus = "unclear";
        guardrailReason = "Pre-execution approval gate — action remains blocked until required sign-off is received.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "unclear",
          rule: "Execution / Approval Gate",
          explanation: guardrailReason,
        });
      }
    } else if (FUTURE_RE.test(clause) && /\b(may|maybe|might|later|optional|eventually)\b/i.test(clause)) {
      commitment = "conditional_future";
      intent = "optional";
      if (finalStatus === "confirmed" || finalStatus === "excluded") {
        finalStatus = "future";
        guardrailReason = "Wording indicates a conditional future possibility, not an active deliverable or hard permanent exclusion.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "future",
          rule: "Future-Scope Gate",
          explanation: guardrailReason,
        });
      }
    } else if(kind==="constraint"){
      finalCategory="constraint";
      // A model may phrase the title as the prohibited action, so keep ambiguous reversals open.
      if(finalStatus==="excluded") finalStatus="unclear";
      commitment=finalStatus==="confirmed"?"client_committed":"unverified";
      intent=finalStatus==="confirmed"?"mandatory":"tentative";
    } else if (compoundMatch && finalStatus !== "excluded") {
      // Compound preference + exclusion ("dark colour but not black"):
      // Keep the positive preference (unclear if vague) and emit a separate excluded item below
      commitment = "client_committed";
      intent = smells.length > 0 ? "tentative" : "mandatory";
      if (finalStatus === "confirmed" && smells.length > 0) {
        finalStatus = "unclear";
        guardrailReason = `Preference contains ambiguous qualifier (${smells.join(", ")}); exclusion separated into Explicit Exclusions.`;
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "unclear",
          rule: "Compound Exclusion & Ambiguity Gate",
          explanation: guardrailReason,
        });
      }
    } else if (isExclusion(clause)) {
      commitment = "excluded_by_client";
      intent = "excluded";
      if (finalStatus !== "excluded") {
        finalStatus = "excluded";
        guardrailReason = "Surrounding clause contains explicit negation/exclusion wording; moved to Explicit Exclusions.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "excluded",
          rule: "Negation / Exclusion Gate",
          explanation: guardrailReason,
        });
      }
    } else {
      commitment = "client_committed";
      intent = finalStatus === "future" ? "optional" : finalStatus === "excluded" ? "excluded" : "mandatory";
    }

    if (finalStatus==="confirmed") {
      const unsupported=extractMonetaryMentions(candidate.title+" "+candidate.detail).some(m=>
        !extractMonetaryMentions(clause).some(e=>e.currency===m.currency && e.amount===m.amount));
      if(unsupported){
        finalStatus="unclear";
        intent="tentative";
        guardrailReason="The cited phrase does not support this amount.";
      }
    }
    if (finalCategory === "budget" && finalStatus === "confirmed") {
      const evidence = extractMonetaryMentions(clause);
      if (!evidence.length || evidence.some(m => ["HISTORICAL_REFERENCE", "SPECULATION", "CONTINGENT", "UNTRUSTED_REFERENCE"].includes(m.role))) {
        finalStatus = "unclear";
        intent = "tentative";
        guardrailReason = "No unconditional amount verified for this budget.";
      }
    }

    // Rule 5: High-severity smell on Confirmed item -> downgrade to Unclear
    if (finalStatus === "confirmed" && smells.length > 0 && candidate.category !== "responsibility") {
      const hasVagueInQuoteOrClause =
        detectSmellsInText(span.exactText).length > 0 ||
        /\b(premium|affordable|stylish|dark colou?r|bright colou?r|somehow|maybe|around|mostly)\b/i.test(clause);
      if (hasVagueInQuoteOrClause) {
        finalStatus = "unclear";
        intent = "tentative";
        guardrailReason = `Contains ambiguous wording (${smells.join(", ")}); requires clarification before checklist.`;
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "unclear",
          rule: "ISO 29148 Ambiguity Gate",
          explanation: guardrailReason,
        });
      }
    }

    verifiedItems.push({
      id,
      title: candidate.title,
      detail: candidate.detail,
      category: finalCategory,
      status: finalStatus,
      owner: candidate.owner,
      sourceQuote: span.exactText,
      spanStart: span.start,
      spanEnd: span.end,
      sourceVersion: 1,
      intent,
      commitment,
      authorityLevel,
      humanApproved:
        finalStatus === "confirmed" &&
        commitment === "client_committed" &&
        authorityLevel !== "non_authoritative_suggestion" &&
        authorityLevel !== "previous_project_reference" &&
        authorityLevel !== "untrusted_reference",
      conflictIds: [],
      dependencies: [],
      supersededBy: null,
      resolutionHistory: [],
      guardrailReason,
      smells,
      phase: candidate.phase,
      minHours: null,
      maxHours: null,
    });

    // If compound preference + exclusion existed, ensure the explicit exclusion is split out separately
    if (compoundMatch && !kind && finalStatus !== "excluded") {
      const excludedPhrase = compoundMatch[2].trim();
      const exSpan = findVerifiedSpan(originalText, excludedPhrase);
      const alreadyHasEx = verifiedItems.some(
        (v) => v.status === "excluded" && v.title.toLowerCase().includes(excludedPhrase.toLowerCase())
      );
      if (!alreadyHasEx && excludedPhrase.length >= 2) {
        verifiedItems.push({
          id: `${id}-excl`,
          title: `Excluded: ${excludedPhrase}`,
          detail: clause,
          category: "constraint",
          status: "excluded",
          owner: "client",
          sourceQuote: exSpan?.exactText ?? excludedPhrase,
          spanStart: exSpan?.start ?? span.start,
          spanEnd: exSpan?.end ?? span.end,
          sourceVersion: 1,
          intent: "excluded",
          commitment: "excluded_by_client",
          authorityLevel,
          humanApproved: false,
          conflictIds: [],
          dependencies: [],
          supersededBy: null,
          resolutionHistory: [],
          guardrailReason: "Split from compound preference/exclusion statement.",
          smells: [],
          phase: candidate.phase,
          minHours: null,
          maxHours: null,
        });
      }
    }
  });

  // Conflicts: verify both quotes exist in source AND filter false phase-budget conflicts
  const verifiedConflicts: ConflictItem[] = [];
  raw.conflicts.forEach((c, idx) => {
    const sA = findVerifiedSpan(originalText, c.quoteA);
    const sB = findVerifiedSpan(originalText, c.quoteB);
    if (!sA || !sB || sA.start === sB.start) return;
    const a = extractMonetaryMentions(getSurroundingClause(originalText, sA.start, sA.end));
    const b = extractMonetaryMentions(getSurroundingClause(originalText, sB.start, sB.end));
    if (a.length === 1 && b.length === 1 && /budget|cost|price|fee|payment/i.test(c.title)) {
      const roles = [a[0].role, b[0].role];
      if (a[0].currency !== b[0].currency || roles.some(r =>
        ["HISTORICAL_REFERENCE", "SPECULATION", "CONTINGENT", "PAYMENT"].includes(r)) ||
        (roles.includes("UNIT_PRICE") && roles.includes("ADDITIVE_FEE"))) return;
    }
    const contexts = [sA,sB].map(q=>getSurroundingClause(originalText,q.start,q.end));
    if(contexts.some((v,i)=>restrictedSpeaker(originalText,[sA,sB][i].start) || isReference(v) || ["non_authoritative_suggestion","untrusted_reference","previous_project_reference"].includes(
      detectAuthorityLevel(v,draftZoneStart!==null && [sA,sB][i].start>=draftZoneStart)))) return;
    const phases=contexts.map(v=>v.match(/\b(?:phase|tranche|batch)\s+\w+/i)?.[0].toLowerCase());
    if(phases[0] && phases[1] && phases[0]!==phases[1]) return;
    if(a.length && b.length){
      const roles=[...a,...b].map(m=>m.role);
      if(roles.every(r=>r==="UNIT_PRICE") && /\bfirst\b/i.test(contexts.join(" ")) && /\b(?:beyond|remaining|thereafter|above)\b/i.test(contexts.join(" ")))return;
      if(roles.includes("UNIT_PRICE") && roles.includes("ADDITIVE_FEE")) return;
      if(roles.includes("PAYMENT") && roles.includes("CONTINGENT")) return;
    }
    verifiedConflicts.push({
      id: `conflict-${idx + 1}`,
      title: c.title,
      severity: c.severity,
      quoteA: sA.exactText,
      spanAStart: sA.start,
      spanAEnd: sA.end,
      quoteB: sB.exactText,
      spanBStart: sB.start,
      spanBEnd: sB.end,
      affectedItemIds: [],
      question: c.question,
      resolved: false,
      resolutionNote: "",
    });
  });

  // Merge deterministic general conflicts if AI missed them
  const detConflicts = detectGeneralConflicts(originalText);
  for (const dc of detConflicts) {
    const alreadyExists = verifiedConflicts.some(
      (vc) =>
        (vc.quoteA === dc.quoteA && vc.quoteB === dc.quoteB) ||
        (vc.quoteB === dc.quoteA && vc.quoteA === dc.quoteB)
    );
    if (!alreadyExists) verifiedConflicts.push(dc);
    else if(dc.evidence || dc.id.startsWith("bounds-")){
      const idx=verifiedConflicts.findIndex(vc=>(vc.quoteA===dc.quoteA && vc.quoteB===dc.quoteB)||(vc.quoteA===dc.quoteB && vc.quoteB===dc.quoteA));
      if(idx>=0) verifiedConflicts[idx]=dc;
    }
  }

  // CRITICAL ENFORCEMENT: Link conflicts to affected items & demote conflicting Confirmed items
  const enforced = enforceConflictConsequences(verifiedItems, verifiedConflicts, guardrails);

  const initialQuestions: ClarificationQuestion[] = raw.questions.map((q, idx) => ({
    id: `q-${idx + 1}`,
    priority: q.priority,
    reason: q.reason,
    question: q.question,
    answered: false,
    clientAnswer: "",
  }));

  enforced.conflicts.forEach((c, idx) => {
    if (!initialQuestions.some((q) => q.question.toLowerCase().includes(c.quoteA.slice(0, 12).toLowerCase()))) {
      initialQuestions.unshift({
        id: `q-conflict-${idx + 1}`,
        priority: "P0",
        reason: `Resolve conflict: ${c.title}`,
        question: c.question,
        answered: false,
        clientAnswer: "",
      });
    }
  });

  // ADAPTIVE MISSING DECISION ENGINE: runs identically for Gemini & offline modes
  const augmented = augmentAdaptiveMissingDecisions(originalText, enforced.items, initialQuestions);

  return {
    id: `brief-${Date.now()}`,
    createdAt: new Date().toISOString(),
    mode,
    projectTitle: raw.projectTitle,
    summary: raw.summary,
    terms: deriveTerms(originalText.slice(0,draftZoneStart ?? originalText.length)),
    originalText,
    redactedText: redaction.redactedText,
    items: augmented.items,
    conflicts: enforced.conflicts,
    questions: augmented.questions,
    guardrails: enforced.guardrails,
    statedBudgetInr: extractBudgetInr(originalText),
    statedWorkingDays: extractWorkingDays(originalText),
    clientReplyLog: [],
    lockedVersion: null,
    aiNotice,
  };
}

/**
 * 100% Deterministic Offline Analyzer (Fallback when Gemini is disabled/unavailable)
 */
export function runDeterministicOfflineAnalysis(
  originalText: string,
  aiNotice: string | null = "Offline deterministic mode — local clause scanner active (no AI call made)."
): BriefAnalysis {
  const sentences = originalText
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const items: RawAiSuggestion["items"] = [];
  const questions: RawAiSuggestion["questions"] = [];
  const draftZoneStart = detectDraftZoneStart(originalText);

  for (const sentence of sentences) {
    const span = findVerifiedSpan(originalText, sentence);
    const inDraft = draftZoneStart !== null && span !== null && span.start >= draftZoneStart;

    if (FUTURE_RE.test(sentence) && /\b(may|maybe|might|later|eventually)\b/i.test(sentence)) {
      items.push({
        title: "Deferred / Future possibility",
        detail: sentence,
        category: "feature",
        status: "future",
        owner: "tbd",
        sourceQuote: sentence,
        phase: "Phase 2 / Later",
      });
      continue;
    }

    if (APPROVAL_GATE_RE.test(sentence) || CONDITIONAL_GATE.test(sentence)) {
      items.push({
        title: "Pre-execution approval gate",
        detail: sentence,
        category: "dependency",
        status: "unclear",
        owner: "client",
        sourceQuote: sentence,
        phase: null,
      });
      questions.push({
        priority: "P0",
        reason: "Execution blocked pending client sign-off",
        question: `Who will issue written approval for "${sentence}", and by what date?`,
      });
      continue;
    }

    const compoundEx = !/\bwithout (?:any )?(?:extra|additional)\b/i.test(sentence) && COMPOUND_EXCLUSION_RE.exec(sentence);
    if (compoundEx && !ruleKind(sentence)) {
      const prefPart = compoundEx[1].trim();
      const exclPart = compoundEx[2].trim();
      items.push({
        title: "Preference (needs exact spec)",
        detail: prefPart,
        category: "feature",
        status: detectSmellsInText(prefPart).length > 0 ? "unclear" : "confirmed",
        owner: "freelancer",
        sourceQuote: prefPart,
        phase: null,
      });
      items.push({
        title: `Explicit exclusion: ${exclPart}`,
        detail: sentence,
        category: "constraint",
        status: "excluded",
        owner: "client",
        sourceQuote: exclPart,
        phase: null,
      });
      continue;
    }

    const codeMixedEx = CODE_MIXED_EXCLUSION_RE.exec(sentence);
    if (codeMixedEx) {
      items.push({
        title: `Explicit exclusion: ${codeMixedEx[1].trim()}`,
        detail: sentence,
        category: "constraint",
        status: "excluded",
        owner: "client",
        sourceQuote: sentence,
        phase: "Current scope exclusion",
      });
      continue;
    }

    if(ruleKind(sentence)){
      items.push({title:ruleKind(sentence)==="missing"?"Decision needed":"Required constraint",detail:sentence,category:"constraint",status:ruleKind(sentence)==="missing"?"missing":"confirmed",owner:"shared",sourceQuote:sentence,phase:null});
      continue;
    }
    if (isExclusion(sentence)) {
      items.push({
        title: "Explicit client exclusion",
        detail: sentence,
        category: "constraint",
        status: "excluded",
        owner: "client",
        sourceQuote: sentence,
        phase: "Current scope exclusion",
      });
      continue;
    }

    if (/\b(i['’]?ll send|we will provide|photos and text are ready|i will share)\b/i.test(sentence)) {
      items.push({
        title: "Client-provided assets",
        detail: sentence,
        category: "responsibility",
        status: "confirmed",
        owner: "client",
        sourceQuote: sentence,
        phase: null,
      });
      continue;
    }

    if (UNREVIEWED_DRAFT_RE.test(sentence) && !/\b(need|want|build)\b/i.test(sentence)) {
      continue;
    }

    const phaseMatch = sentence.match(/\b(phase\s*\d+)\b/i);
    if (inDraft) {
      items.push({
        title: "Unreviewed AI draft proposal",
        detail: sentence.replace(/^Draft\s*:\s*/i, ""),
        category: "feature",
        status: "unclear",
        owner: "freelancer",
        sourceQuote: sentence,
        phase: null,
      });
      questions.push({
        priority: "P0",
        reason: "Unreviewed AI draft feature",
        question: `Your unreviewed draft mentions "${sentence.replace(/^Draft\s*:\s*/i, "")}". Do you actually want this in launch scope?`,
      });
      continue;
    }

    const smells = detectSmellsInText(sentence);
    if (
      /\b(website|site|landing page|booking|portfolio|razorpay|checkout|dashboard|contact form|google maps|whatsapp|backend|online ordering|login|app|api|automation|campaign|brand|design|video|content|report|audit|consulting|deliver|supply|produce|print|install|translate|cater|build|ship|prepare|shoot|edit|manufacture|paint|pack|arrange)\b/i.test(
        sentence
      )
    ) {
      items.push({
        title: phaseMatch ? `${phaseMatch[1]} deliverable` : "Requested deliverable",
        detail: sentence,
        category: "deliverable",
        status: "confirmed",
        owner: "freelancer",
        sourceQuote: sentence,
        phase: phaseMatch ? phaseMatch[1] : null,
      });
    }

    for (const s of smells) {
      items.push({
        title: `${s.label}: "${s.phrase}"`,
        detail: s.hint,
        category: "constraint",
        status: "unclear",
        owner: "tbd",
        sourceQuote: s.phrase,
        phase: null,
      });
      questions.push({
        priority: "P1",
        reason: `${s.label} ("${s.phrase}")`,
        question: `Could you clarify "${s.phrase}"? (${s.hint})`,
      });
    }
  }

  if (/\btable booking\b/i.test(originalText) && !/\b(staff approve|manual|instant confirmation|email form)\b/i.test(originalText)) {
    items.push({
      title: "Table booking confirmation method",
      detail: "Open decision: email request form vs. live availability with instant confirmation.",
      category: "feature",
      status: "unclear",
      owner: "tbd",
      sourceQuote: "table booking",
      phase: null,
    });
    questions.unshift({
      priority: "P0",
      reason: "Build-changing ambiguity",
      question: "For table booking, should staff approve each request manually or should guests get live instant reservations?",
    });
  }

  const raw: RawAiSuggestion = {
    projectTitle: "Project Brief Review (Local Scan)",
    summary: "Extracted deterministically from the pasted client message. Review and edit any item before copying.",
    items,
    conflicts: detectGeneralConflicts(originalText).map((c) => ({
      title: c.title,
      severity: c.severity,
      quoteA: c.quoteA,
      quoteB: c.quoteB,
      question: c.question,
    })),
    questions,
    statedBudgetInr: extractBudgetInr(originalText),
    statedWorkingDays: extractWorkingDays(originalText),
  };

  return verifyAndGateSuggestion(originalText, raw, "offline_deterministic", aiNotice);
}
