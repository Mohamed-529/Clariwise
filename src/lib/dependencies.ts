import {accessEdges,sequentialLimit} from "./constraints";
import { numberValue } from "./terms";
import type { ConflictItem } from "./types";

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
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
export function detectTemporalAndDependencyConflicts(
  source: string,
): ConflictItem[] {
  const conflicts: ConflictItem[] = sequentialLimit(source);
  const sentences = source
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // 1. Directed dependency graph for circular dependency detection
  const edges: Array<{ from: string; to: string; sentence: string }> = [];
  const depRe =
    /\b([a-z0-9][a-z0-9\s-]{1,30}?)\s+(?:depends\s+on|requires|cannot\s+start\s+until|waits\s+for)\s+([a-z0-9][a-z0-9\s-]{1,30}?)(?:[.!?,;]|$)/i;

  for (const s of sentences) {
    if (/\b(?:alternative|hypothetical|example|previously|optional)\b/i.test(s)) continue;
    edges.push(...accessEdges(s));
    const m = s.match(depRe);
    if (m) {
      const from = m[1].trim().toLowerCase();
      const to = m[2]
        .trim()
        .toLowerCase()
        .replace(/\s+(?:is\s+complete|is\s+done|is\s+approved|finishes)$/, "");
      if (from && to && from !== to) {
        edges.push({ from, to, sentence: s });
      }
    }
  }

  const normal = (value: string) =>
    value
      .toLowerCase()
      .trim()
      .replace(/^(?:a |an |the )/, "")
      .replace(/[- ]+/g, " ");
  for (const sentence of sentences) {
    const m = sentence.match(
      /(?:must (?:finish|complete) |^(?!.*must (?:finish|complete) ))([\w -]{2,64}?)(?: must be (?:completed|finished))? before ([\w -]{2,64}?) (?:begins?|starts?)[.!]?$/i,
    );
    if (
      m &&
      !/\b(?:withdrawn|cancelled|removed|no longer|not)\b/i.test(sentence)
    )
      edges.push({ from: m[2], to: m[1], sentence });
  }
  const graph = new Map<string, typeof edges>();
  for (const e of edges) {
    e.from = normal(e.from);
    e.to = normal(e.to);
    graph.set(e.from, [...(graph.get(e.from) ?? []), e]);
  }
  const path = new Map<string, number>(),
    stack: typeof edges = [],
    done = new Set<string>();
  function visit(node: string) {
    if (done.has(node)) return;
    path.set(node, stack.length);
    for (const edge of graph.get(node) ?? []) {
      stack.push(edge);
      const start = path.get(edge.to);
      if (start === undefined) visit(edge.to);
      else {
        const cycle = stack.slice(start);
        const a = cycle[0].sentence,
          b = edge.sentence;
        const i = source.indexOf(a),
          j = source.indexOf(b);
        conflicts.push({
          id: "conflict-cycle-" + (conflicts.length + 1),
          title: "Circular task dependency",
          severity: "critical",
          evidence: [...new Set(cycle.map(e=>e.sentence))],
          quoteA: a,
          spanAStart: i,
          spanAEnd: i + a.length,
          quoteB: b,
          spanBStart: j,
          spanBEnd: j + b.length,
          affectedItemIds: [],
          question:
            "Which dependency should change? " +
            [...cycle.map((e) => e.from), edge.to].join(" → "),
          resolved: false,
          resolutionNote: "",
        });
      }
      stack.pop();
    }
    path.delete(node);
    done.add(node);
  }
  for (const node of graph.keys()) visit(node);

  // 2. Impossible schedule: final delivery earlier than mandatory client input/asset delivery
  const deliverySent = sentences.find(
    (s) =>
      /\b(final\s+delivery|deliver(?:y|ed)?\s+(?:by|on)|complete\s+by|handover\s+on)\b/i.test(
        s,
      ) &&
      !/\b(client|we\s+will\s+provide|i['’]?ll\s+send|assets?\s+arrive)\b/i.test(
        s,
      ) &&
      DATE_RE.test(s),
  );
  const inputSent = sentences.find(
    (s) =>
      /\b(assets?|photos?|materials?|specs?|inputs?|content|credentials?)\b/i.test(
        s,
      ) &&
      /\b(provide|send|arrive|ready|available|share)\b/i.test(s) &&
      DATE_RE.test(s) &&
      s !== deliverySent,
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
        question:
          "Required client inputs arrive after the requested delivery deadline. Should the delivery date shift or can inputs arrive earlier?",
        resolved: false,
        resolutionNote: "",
      });
    }
  }

  return conflicts;
}

// Only a reported completion with an explicit year activates this relative rule.
export function completionDeadline(
  original: string,
  reply: string,
): string | null {
  if (
    !/\b(?:was|is now|has been|has now been) completed on\b/i.test(reply) ||
    /\b(if|not|expected|planned|scheduled)\b/i.test(reply)
  )
    return null;
  const rules = [
    ...original.matchAll(
      /within (\w+) calendar days? after ([^.!?\n]+?) (?:is |are )?completed/gi,
    ),
  ];
  const dates = [...reply.matchAll(new RegExp(DATE_RE.source, "gi"))];
  if (rules.length !== 1 || dates.length !== 1 || !dates[0][3]) return null;
  const anchor = rules[0][2]
    .replace(/\b(?:the|actual|all)\b/gi, "")
    .trim()
    .toLowerCase();
  if (!anchor || !reply.toLowerCase().includes(anchor)) return null;
  const date = parseSimpleDate(reply);
  const days = numberValue(rules[0][1]);
  if (
    date === null ||
    new Date(date).getUTCDate() !== Number(dates[0][1]) ||
    days < 0 ||
    days > 3650
  )
    return null;
  return new Date(date + days * 86400000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
