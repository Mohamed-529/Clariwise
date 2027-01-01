import type {
  BriefAnalysis,
  BriefItem,
  ClarificationQuestion,
  ConflictItem,
  GuardrailEvent,
  RawAiSuggestion,
  RequirementStatus,
} from "./types";
import { redactForAi } from "./redact";

interface SpanMatch {
  start: number;
  end: number;
  exactText: string;
}

const ISO_SMELLS: Array<{ label: string; regex: RegExp; hint: string }> = [
  { label: "Vague aesthetic", regex: /\b(modern|super clean|sleek|nice|clean|attractive|professional|user[- ]friendly|intuitive)\b/gi, hint: "Needs reference links or concrete visual criteria" },
  { label: "Vague timeline", regex: /\b(asap|soon|quickly|urgent|next week|fast|immediately)\b/gi, hint: "Needs an exact calendar date" },
  { label: "Open-ended revisions", regex: /\b(tweak(?: it)? until|until (?:the )?team loves|unlimited revisions|keep changing)\b/gi, hint: "Cap revision rounds and name one approver" },
  { label: "Unverified prototype", regex: /\b(80%\s*(?:is\s*)?done|almost done|already built in lovable|already built in bolt|prototype is ready)\b/gi, hint: "Inspect working persistence & flows before quoting" },
  { label: "Open-ended scope", regex: /\b(etc\.?|and more|similar features|small change)\b/gi, hint: "List exact deliverables explicitly" },
];

const UNREVIEWED_DRAFT_RE =
  /\b(haven['’]?t reviewed|not reviewed|unreviewed|haven['’]?t checked|did not review)\b/i;

const EXPLICIT_ADOPTION_RE =
  /\b(read every line|reviewed (?:it|everything|all)|confirm(?:ed)? (?:i |we )?want|explicitly approve|approved all)\b/i;

const DRAFT_SECTION_RE = /\b(draft\s*:|ai draft\s*:|expanded idea\s*:)/i;

const NEGATION_RE =
  /\b(no|not|without|exclude|excluded|outside launch|don['’]?t need|do not need|skip)\b/i;

const FUTURE_RE =
  /\b(may be added later|maybe later|later phase|phase\s*2|in future|post[- ]launch|for later|later release)\b/i;

const PHASE_MARKER_RE = /\bphase\s*(\d+|[a-z])\b/gi;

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

  // Whitespace-normalized search preserving source offsets
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
  const re = new RegExp(escaped, "i");
  const match = re.exec(source);
  if (match && match.index !== undefined) {
    return { start: match.index, end: match.index + match[0].length, exactText: match[0] };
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
  // If phased budgets exist (e.g. Phase 1 ₹20,000, Phase 2 ₹30,000), return Phase 1 budget or null so we don't conflate
  const phaseMatches = Array.from(source.matchAll(PHASE_MARKER_RE));
  const moneyRe = /(?:₹|INR|Rs\.?)\s*([\d,]+(?:\.\d+)?)\s*(k)?/gi;
  const amounts = Array.from(source.matchAll(moneyRe)).map((m) => {
    const raw = parseFloat(m[1].replace(/,/g, ""));
    return m[2] ? raw * 1000 : raw;
  });
  if (amounts.length === 0) return null;
  if (phaseMatches.length >= 2) return amounts[0];
  return amounts[0];
}

export function extractWorkingDays(source: string): number | null {
  const wordToNum: Record<string, number> = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  };
  const m = source.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:working\s+)?days?\b/i);
  if (!m) return null;
  const val = m[1].toLowerCase();
  return wordToNum[val] ?? parseInt(val, 10);
}

export function detectDateConflicts(source: string): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  // Detect conflicting launch dates when not cleanly separated by Phase 1 / Phase 2
  const dateClauseRe = /([^.\n;!?]*\b\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b[^.\n;!?]*)/gi;
  const matches = Array.from(source.matchAll(dateClauseRe));
  if (matches.length >= 2) {
    const c1 = matches[0][1].trim();
    const c2 = matches[1][1].trim();
    const hasPhase1 = /\bphase\s*1\b/i.test(c1);
    const hasPhase2 = /\bphase\s*2\b/i.test(c2);
    if (!(hasPhase1 && hasPhase2)) {
      const hasNegatedLaunch = /\bno\s+(?:public\s+)?launch\s+before\b|\bnot\s+before\b|\bafter\b/i.test(c2) ||
        /\bno\s+(?:public\s+)?launch\s+before\b|\bnot\s+before\b/i.test(c1);
      const bothLaunch = /\b(live|launch|release|go[- ]live)\b/i.test(c1) && /\b(live|launch|release|go[- ]live)\b/i.test(c2);
      if (hasNegatedLaunch || bothLaunch) {
        const sA = findVerifiedSpan(source, c1);
        const sB = findVerifiedSpan(source, c2);
        conflicts.push({
          id: "conflict-dates-1",
          title: "Conflicting launch dates",
          severity: "critical",
          quoteA: sA?.exactText ?? c1,
          spanAStart: sA?.start ?? null,
          spanAEnd: sA?.end ?? null,
          quoteB: sB?.exactText ?? c2,
          spanBStart: sB?.start ?? null,
          spanBEnd: sB?.end ?? null,
          question: "Do both dates refer to the same public launch, or is the earlier date a private staging/pilot release?",
          resolved: false,
          resolutionNote: "",
        });
      }
    }
  }
  return conflicts;
}

/**
 * Core BriefReady Verification Gate:
 * Takes raw AI suggestions (or deterministic candidates) and enforces:
 * 1. Exact/normalized source quote verification (unverified Confirmed -> downgraded to Unclear or rejected)
 * 2. Negation / Explicit Exclusion guard ("no payments", "no blog" -> cannot enter Confirmed)
 * 3. Future-possibility guard ("may be added later" -> Future, not Confirmed or Hard Exclusion)
 * 4. Provenance vs Commitment guard (items inside unreviewed AI draft -> Unclear proposal unless explicitly adopted)
 * 5. Phase-aware conflict filter (Phase 1 ₹20K vs Phase 2 ₹30K -> filtered out as non-conflict)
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
    let guardrailReason: string | null = null;
    const smells: string[] = [];

    if (finalStatus === "missing") {
      commitment = "unverified";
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
        commitment,
        humanApproved: false,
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
      if (candidate.status === "confirmed") {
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
        commitment: "unverified",
        humanApproved: false,
        guardrailReason,
        smells,
        phase: candidate.phase,
        minHours: null,
        maxHours: null,
      });
      return;
    }

    const clause = getSurroundingClause(originalText, span.start, span.end);
    const clauseSmells = detectSmellsInText(clause);
    clauseSmells.forEach((s) => {
      if (!smells.includes(s.label)) smells.push(s.label);
    });

    // Rule 2: Unreviewed AI draft zone check (Provenance != Commitment)
    if (draftZoneStart !== null && span.start >= draftZoneStart) {
      commitment = "unreviewed_draft";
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
    } else if (FUTURE_RE.test(clause) && /\b(may|maybe|might|later|optional)\b/i.test(clause)) {
      // Rule 3: Future possibility ("may be added later") -> Future, neither Confirmed launch nor Hard Exclusion
      commitment = "conditional_future";
      if (finalStatus === "confirmed" || finalStatus === "excluded") {
        finalStatus = "future";
        guardrailReason = "Wording indicates a conditional future possibility, not a launch deliverable or hard permanent exclusion.";
        guardrails.push({
          id: `gr-${guardrails.length + 1}`,
          itemTitle: candidate.title,
          rawStatus: candidate.status,
          verifiedStatus: "future",
          rule: "Future-Scope Gate",
          explanation: guardrailReason,
        });
      }
    } else if (NEGATION_RE.test(clause) && !/\bno\s+public\s+launch\s+before\b/i.test(clause)) {
      // Rule 4: Explicit negation/exclusion guard
      commitment = "excluded_by_client";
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
    }

    // Rule 5: High-severity smell on Confirmed item -> downgrade to Unclear
    if (finalStatus === "confirmed" && smells.length > 0 && candidate.category !== "responsibility") {
      const onlyVagueInShortQuote = detectSmellsInText(span.exactText).length > 0;
      if (onlyVagueInShortQuote) {
        finalStatus = "unclear";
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
      category: candidate.category,
      status: finalStatus,
      owner: candidate.owner,
      sourceQuote: span.exactText,
      spanStart: span.start,
      spanEnd: span.end,
      commitment,
      // 3 checks: exact source + client commitment + human approval (starts approved only if explicitly committed & clean, toggleable by freelancer)
      humanApproved: finalStatus === "confirmed" && commitment === "client_committed",
      guardrailReason,
      smells,
      phase: candidate.phase,
      minHours: null,
      maxHours: null,
    });
  });

  // Conflicts: verify both quotes exist in source AND filter false phase-budget conflicts
  const verifiedConflicts: ConflictItem[] = [];
  raw.conflicts.forEach((c, idx) => {
    const sA = findVerifiedSpan(originalText, c.quoteA);
    const sB = findVerifiedSpan(originalText, c.quoteB);
    if (!sA || !sB) return; // Reject single-quote or hallucinated conflicts
    const isDistinctPhases =
      /\bphase\s*1\b/i.test(getSurroundingClause(originalText, sA.start, sA.end)) &&
      /\bphase\s*2\b/i.test(getSurroundingClause(originalText, sB.start, sB.end));
    if (isDistinctPhases) return; // FP03: separate phases do not conflict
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
      question: c.question,
      resolved: false,
      resolutionNote: "",
    });
  });

  // Merge deterministic date conflicts if AI missed them
  const detConflicts = detectDateConflicts(originalText);
  for (const dc of detConflicts) {
    const alreadyExists = verifiedConflicts.some(
      (vc) => vc.quoteA === dc.quoteA || vc.quoteB === dc.quoteB
    );
    if (!alreadyExists) verifiedConflicts.push(dc);
  }

  const questions: ClarificationQuestion[] = raw.questions.map((q, idx) => ({
    id: `q-${idx + 1}`,
    priority: q.priority,
    reason: q.reason,
    question: q.question,
    answered: false,
    clientAnswer: "",
  }));

  // Ensure every conflict has a P0 question
  verifiedConflicts.forEach((c, idx) => {
    if (!questions.some((q) => q.question.toLowerCase().includes(c.quoteA.slice(0, 12).toLowerCase()))) {
      questions.unshift({
        id: `q-conflict-${idx + 1}`,
        priority: "P0",
        reason: `Resolve conflict: ${c.title}`,
        question: c.question,
        answered: false,
        clientAnswer: "",
      });
    }
  });

  return {
    id: `brief-${Date.now()}`,
    createdAt: new Date().toISOString(),
    mode,
    projectTitle: raw.projectTitle,
    summary: raw.summary,
    originalText,
    redactedText: redaction.redactedText,
    items: verifiedItems,
    conflicts: verifiedConflicts,
    questions,
    guardrails,
    statedBudgetInr: raw.statedBudgetInr ?? extractBudgetInr(originalText),
    statedWorkingDays: raw.statedWorkingDays ?? extractWorkingDays(originalText),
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

    // 1. Future possibilities
    if (FUTURE_RE.test(sentence) && /\b(may|maybe|might|later)\b/i.test(sentence)) {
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

    // 2. Explicit exclusions
    if (NEGATION_RE.test(sentence) && !/\bno\s+public\s+launch\s+before\b/i.test(sentence)) {
      items.push({
        title: "Explicit client exclusion",
        detail: sentence,
        category: "constraint",
        status: "excluded",
        owner: "client",
        sourceQuote: sentence,
        phase: "Launch exclusion",
      });
      continue;
    }

    // 3. Client responsibilities ("I'll send photos")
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

    // 4. Draft disclaimer sentence itself — skip turning meta-sentence into deliverable
    if (UNREVIEWED_DRAFT_RE.test(sentence) && !/\b(need|want|build)\b/i.test(sentence)) {
      continue;
    }

    // 5. Phase-specific deliverables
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

    // 6. Core requested feature/deliverable
    const smells = detectSmellsInText(sentence);
    if (/\b(website|site|landing page|booking|portfolio|razorpay|checkout|dashboard|contact form|google maps|whatsapp|backend|online ordering|login)\b/i.test(sentence)) {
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

    // 7. Add explicit Unclear items for detected smells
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

  // Missing canonical slots check (deterministic)
  if (!extractBudgetInr(originalText) && !/\$\s*\d+/i.test(originalText)) {
    items.push({
      title: "Budget",
      detail: "To be confirmed — no budget stated in original message.",
      category: "budget",
      status: "missing",
      owner: "client",
      sourceQuote: null,
      phase: null,
    });
    questions.push({
      priority: "P1",
      reason: "Missing budget",
      question: "What budget range should I plan around?",
    });
  }

  if (!extractWorkingDays(originalText) && !/\b\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(originalText)) {
    items.push({
      title: "Target launch date",
      detail: "To be confirmed — no concrete calendar date stated.",
      category: "date",
      status: "missing",
      owner: "client",
      sourceQuote: null,
      phase: null,
    });
    questions.push({
      priority: "P1",
      reason: "Missing launch date",
      question: "What exact launch date are you targeting?",
    });
  }

  if (!/\b(approv|acceptance|sign[- ]?off|done looks like)\b/i.test(originalText)) {
    items.push({
      title: "Approval & acceptance criteria",
      detail: "To be confirmed — no sign-off or testing criteria mentioned.",
      category: "constraint",
      status: "missing",
      owner: "shared",
      sourceQuote: null,
      phase: null,
    });
    questions.push({
      priority: "P2",
      reason: "Missing acceptance criteria",
      question: "What does a successful launch look like, and who gives final sign-off?",
    });
  }

  // Special check for ambiguous table booking flow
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
    conflicts: detectDateConflicts(originalText).map((c) => ({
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
