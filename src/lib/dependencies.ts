import type { ConflictItem } from "./types";

const MONTH_INDEX: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const DATE_RE =
  /\b(\d{1,2})\s+(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)(?:\s+(\d{4}))?\b/i;

function parseSimpleDate(clause: string): number | null {
  const m = clause.match(DATE_RE);
  if (!m) return null;
  const day = parseInt(m[1], 10);
  const month = MONTH_INDEX[m[2].toLowerCase()];
  const year = m[3] ? parseInt(m[3], 10) : 2027;
  if (month === undefined || day < 1 || day > 31) return null;
  return Date.UTC(year, month, day);
}

/**
 * Domain-agnostic temporal & directed dependency graph analyzer:
 * 1. Detects circular dependencies (A depends on B and B depends on A).
 * 2. Detects impossible milestone ordering (delivery deadline earlier than mandatory client input date).
 */
export function detectTemporalAndDependencyConflicts(source: string): ConflictItem[] {
  const conflicts: ConflictItem[] = [];
  const sentences = source
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // 1. Directed dependency graph for circular dependency detection
  const edges: Array<{ from: string; to: string; sentence: string }> = [];
  const depRe = /\b([a-z0-9][a-z0-9\s-]{1,30}?)\s+(?:depends\s+on|requires|cannot\s+start\s+until|waits\s+for)\s+([a-z0-9][a-z0-9\s-]{1,30}?)(?:[.!?,;]|$)/i;

  for (const s of sentences) {
    const m = s.match(depRe);
    if (m) {
      const from = m[1].trim().toLowerCase();
      const to = m[2].trim().toLowerCase().replace(/\s+(?:is\s+complete|is\s+done|is\s+approved|finishes)$/, "");
      if (from && to && from !== to) {
        edges.push({ from, to, sentence: s });
      }
    }
  }

  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const a = edges[i];
      const b = edges[j];
      if (a.from === b.to && a.to === b.from) {
        const idxA = source.indexOf(a.sentence);
        const idxB = source.indexOf(b.sentence);
        conflicts.push({
          id: `conflict-cycle-${conflicts.length + 1}`,
          title: "Circular task dependency",
          severity: "critical",
          quoteA: a.sentence,
          spanAStart: idxA >= 0 ? idxA : null,
          spanAEnd: idxA >= 0 ? idxA + a.sentence.length : null,
          quoteB: b.sentence,
          spanBStart: idxB >= 0 ? idxB : null,
          spanBEnd: idxB >= 0 ? idxB + b.sentence.length : null,
          affectedItemIds: [],
          question: `Both "${a.from}" and "${a.to}" depend on each other. Which milestone must complete first?`,
          resolved: false,
          resolutionNote: "",
        });
      }
    }
  }

  // 2. Impossible schedule: final delivery earlier than mandatory client input/asset delivery
  const deliverySent = sentences.find((s) =>
    /\b(final\s+delivery|deliver(?:y|ed)?\s+(?:by|on)|complete\s+by|handover\s+on)\b/i.test(s) &&
    !/\b(client|we\s+will\s+provide|i['’]?ll\s+send|assets?\s+arrive)\b/i.test(s) &&
    DATE_RE.test(s)
  );
  const inputSent = sentences.find((s) =>
    /\b(assets?|photos?|materials?|specs?|inputs?|content|credentials?)\b/i.test(s) &&
    /\b(provide|send|arrive|ready|available|share)\b/i.test(s) &&
    DATE_RE.test(s) &&
    s !== deliverySent
  );

  if (deliverySent && inputSent) {
    const dDate = parseSimpleDate(deliverySent);
    const iDate = parseSimpleDate(inputSent);
    if (dDate !== null && iDate !== null && iDate > dDate) {
      const idxA = source.indexOf(deliverySent);
      const idxB = source.indexOf(inputSent);
      conflicts.push({
        id: `conflict-schedule-${conflicts.length + 1}`,
        title: "Impossible schedule ordering",
        severity: "critical",
        quoteA: deliverySent,
        spanAStart: idxA >= 0 ? idxA : null,
        spanAEnd: idxA >= 0 ? idxA + deliverySent.length : null,
        quoteB: inputSent,
        spanBStart: idxB >= 0 ? idxB : null,
        spanBEnd: idxB >= 0 ? idxB + inputSent.length : null,
        affectedItemIds: [],
        question: "Required client inputs arrive after the requested delivery deadline. Should the delivery date shift or can inputs arrive earlier?",
        resolved: false,
        resolutionNote: "",
      });
    }
  }

  return conflicts;
}
