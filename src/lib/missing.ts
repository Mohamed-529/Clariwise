import type { BriefItem, ClarificationQuestion } from "./types";

interface MissingCheck {
  key: string;
  title: string;
  detail: string;
  category: BriefItem["category"];
  owner: BriefItem["owner"];
  priority: ClarificationQuestion["priority"];
  question: string;
  isCovered: (text: string, items: BriefItem[]) => boolean;
}

const CURRENCY_OR_BUDGET_RE =
  /(?:₹|INR|Rs\.?|\$|USD|€|EUR|£|GBP|AED)\s*[\d,]+(?:\.\d+)?(?:\s*(?:k|lakh|lakhs|cr|million))?|\bbudget\s*(?:is|of|:)?\s*[\d,]+/i;

const CONCRETE_DATE_OR_DURATION_RE =
  /\b(?:\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}|\d{4}-\d{2}-\d{2}|\d+\s*(?:working\s+)?(?:days?|weeks?|months?)|(?:one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:working\s+)?(?:days?|weeks?|months?))\b/i;

const ACCEPTANCE_RE =
  /\b(acceptance\s+(?:criteria|requires|depends|means|is conditional)|accepted (?:once|when|after|if)|completion requires|deemed complete|success requires|sign[- ]?off|approved?\s+when|we\s+will\s+accept\s+once|accept\s+once|work\s+is\s+complete\s+when|complete\s+when|inspect\s+before\s+acceptance|proof\s+of\s+delivery|written\s+approval|in\s+good\s+condition|success\s+criteria|definition\s+of\s+done|uat|verified?\s+when)\b/i;

const BOUNDARY_OR_QTY_RE =
  /\b(\d+\s*(?:pages?|screens?|endpoints?|modules?|emails?|posts?|videos?|articles?|slides?|deliverables?|sections?|units?|pieces?|items?|guests?|plates?|boxes?|hours?|days?|sessions?|batches?|documents?|words?)|(?:one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:pages?|modules?|deliverables?|units?|batches?|items?)|exact\s+deliverables)\b/i;

const RESPONSIBILITY_RE =
  /\b(i['’]?ll\s+send|we\s+will\s+provide|client\s+provides|assets?\s+(?:are\s+)?ready|photos\s+and\s+text|copy\s+(?:is\s+)?ready|we\s+supply|brand\s+kit\s+ready|api\s+keys?\s+ready|materials?\s+provided|we\s+will\s+share)\b/i;

const ADAPTIVE_CHECKS: MissingCheck[] = [
  {
    key: "deliverable_boundaries",
    title: "Exact deliverable boundaries",
    detail: "To be confirmed — concrete deliverable quantities, dimensions, or boundaries are not specified.",
    category: "deliverable",
    owner: "shared",
    priority: "P0",
    question: "Which exact deliverables, quantities, or outputs must be included in the current scope?",
    isCovered: (text, items) =>
      BOUNDARY_OR_QTY_RE.test(text) ||
      items.filter((i) => i.status === "confirmed" && (i.category === "deliverable" || i.category === "feature")).length >= 3,
  },
  {
    key: "timeline",
    title: "Concrete delivery timeline",
    detail: "To be confirmed — no fixed calendar date or milestone duration is specified.",
    category: "date",
    owner: "client",
    priority: "P1",
    question: "What concrete target date or milestone timeline should we plan around?",
    isCovered: (text, items) =>
      CONCRETE_DATE_OR_DURATION_RE.test(text) ||
      items.some((i) => i.category === "date" && i.status === "confirmed"),
  },
  {
    key: "budget",
    title: "Budget or commercial terms",
    detail: "To be confirmed — no authoritative budget or fee structure is confirmed.",
    category: "budget",
    owner: "client",
    priority: "P1",
    question: "What confirmed budget range or fee structure should this scope follow?",
    isCovered: (text, items) =>
      (CURRENCY_OR_BUDGET_RE.test(text) &&
        !/\b(last\s+time|another\s+supplier|i\s+think\s+we\s+have)\b/i.test(text)) ||
      items.some((i) => i.category === "budget" && (i.status === "confirmed" || i.status === "excluded")),
  },
  {
    key: "acceptance_criteria",
    title: "Acceptance and sign-off criteria",
    detail: "To be confirmed — no completion, inspection, or approval criteria are defined.",
    category: "constraint",
    owner: "shared",
    priority: "P1",
    question: "What defines completion and acceptance for these deliverables, and who gives final sign-off?",
    isCovered: (text, items) =>
      ACCEPTANCE_RE.test(text) ||
      items.some(
        (i) =>
          i.status === "confirmed" &&
          /acceptance|sign[- ]?off|approval|inspect|proof of delivery|complete when/i.test(`${i.title} ${i.detail}`)
      ),
  },
  {
    key: "inputs_and_ownership",
    title: "Client inputs and responsibilities",
    detail: "To be confirmed — unclear who supplies required materials, content, assets, or access.",
    category: "responsibility",
    owner: "client",
    priority: "P2",
    question: "Which required inputs (materials, content, assets, credentials, or approvals) will your side supply, and by when?",
    isCovered: (text, items) =>
      RESPONSIBILITY_RE.test(text) ||
      items.some((i) => i.category === "responsibility" && i.status === "confirmed"),
  },
];

/**
 * Domain-agnostic Adaptive Missing Decision Engine.
 * Evaluates each project dimension independently (explicit quantities alone never
 * silence missing acceptance, budget, timeline, or responsibility checks).
 */
export function augmentAdaptiveMissingDecisions(
  originalText: string,
  items: BriefItem[],
  questions: ClarificationQuestion[]
): { items: BriefItem[]; questions: ClarificationQuestion[] } {
  const nextItems = items.filter(i=>!(i.status==="missing" && ACCEPTANCE_RE.test(originalText) &&
    /^(?:acceptance(?: and sign-off)? criteria|definition of done|completion criteria)$/i.test(i.title.trim())));
  const nextQuestions = [...questions];

  for (const check of ADAPTIVE_CHECKS) {
    if (check.isCovered(originalText, nextItems)) continue;

    const alreadyMissing = nextItems.some(
      (i) =>
        i.status === "missing" &&
        (i.category === check.category ||
          i.title.toLowerCase().includes(check.title.split(" ")[0].toLowerCase()))
    );
    if (!alreadyMissing) {
      nextItems.push({
        id: `missing-${check.key}`,
        title: check.title,
        detail: check.detail,
        category: check.category,
        status: "missing",
        owner: check.owner,
        sourceQuote: null,
        spanStart: null,
        spanEnd: null,
        sourceVersion: 1,
        authorityLevel: "unspecified",
        intent: "mandatory",
        commitment: "unverified",
        humanApproved: false,
        conflictIds: [],
        dependencies: [],
        supersededBy: null,
        resolutionHistory: [],
        guardrailReason: null,
        smells: [],
        phase: null,
        minHours: null,
        maxHours: null,
      });
    }

    const qAlreadyExists = nextQuestions.some((q) => {
      const lower = q.question.toLowerCase();
      if (check.key === "budget") return /\bbudget|price|cost|fee\b/.test(lower);
      if (check.key === "timeline") return /\bdate|deadline|timeline|milestone|delivery\b/.test(lower);
      if (check.key === "acceptance_criteria") return /\bsign[- ]?off|acceptance|approv|complete|inspect\b/.test(lower);
      if (check.key === "deliverable_boundaries") return /\bdeliverable|outputs?|quantities?|included|scope\b/.test(lower);
      return /\bprovide|supply|assets?|materials?|inputs?\b/.test(lower);
    });

    if (!qAlreadyExists) {
      nextQuestions.push({
        id: `q-missing-${check.key}`,
        priority: check.priority,
        reason: `Missing decision: ${check.title}`,
        question: check.question,
        answered: false,
        clientAnswer: "",
      });
    }
  }

  return { items: nextItems, questions: nextQuestions };
}
