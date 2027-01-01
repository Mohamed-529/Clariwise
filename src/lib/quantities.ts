import { numberValue } from "./terms";
import type { ConflictItem } from "./types";
import { extractMonetaryMentions } from "./financial";

// Only compare dimensionally compatible bounds with a single identified basis.
export function quantityConflicts(
  source: string,
  clauses: string[],
): ConflictItem[] {
  const result: ConflictItem[] = [];
  const active = clauses.filter(
    (c) =>
      !/\b(?:maybe|optional|previous|historical|example|if|proposed alternative|could)\b/i.test(
        c,
      ),
  );
  function single(re: RegExp) {
    const hits = active.flatMap((text) => {
      const match = re.exec(text);
      return match ? [{ text, match, value: Number(match[1]) }] : [];
    });
    return hits.length === 1 ? hits[0] : null;
  }
  function add(title: string, a: string, b: string, question: string) {
    const i = source.indexOf(a),
      j = source.indexOf(b);
    if (i < 0 || j < 0) return;
    result.push({
      id: "bounds-" + title.toLowerCase().replace(/ /g, "-"),
      title,
      severity: "critical",
      quoteA: a,
      spanAStart: i,
      spanAEnd: i + a.length,
      quoteB: b,
      spanBStart: j,
      spanBEnd: j + b.length,
      question,
      affectedItemIds: [],
      resolutionNote: "",
      resolved: false,
    });
  }
  const count = single(/\bexactly (\d+) (?:identical )?([a-z]+)s\b/i);
  if (count && count.value > 0) {
    const noun = count.match[2];
    const demand = single(
      /\bminimum [\w ]*capacity (?:of )?(\d+(?:\.\d+)?)\s*(kw|watts?|w)\b/i,
    );
    const rating = single(
      new RegExp(
        "\\b" + noun + " is rated at (\\d+(?:\\.\\d+)?)\\s*(kw|watts?|w)\\b",
        "i",
      ),
    );
    const scale = (unit: string) => (unit.toLowerCase() === "kw" ? 1000 : 1);
    if (demand && rating) {
      const possible = count.value * rating.value * scale(rating.match[2]);
      const required = demand.value * scale(demand.match[2]);
      if (possible < required)
        add(
          "Capacity below required minimum",
          count.text,
          rating.text,
          `The specified quantity supplies ${possible} W against ${required} W required. Which specification can change?`,
        );
    }
    const area = single(
      /\b(?:no more than|at most|maximum of) (\d+(?:\.\d+)?) (?:square met(?:re|er)s|m²)/i,
    );
    const footprint = single(
      new RegExp(
        "\\beach (?:required )?" +
          noun +
          " (?:occupies|requires) (?:exactly )?(\\d+(?:\\.\\d+)?) (?:square met(?:re|er)s|m²)",
        "i",
      ),
    );
    if (
      area &&
      footprint &&
      count.value * footprint.value > area.value &&
      active.some((c) => /no overlapping|cannot overlap/i.test(c))
    )
      add(
        "Required area exceeds limit",
        area.text,
        footprint.text,
        `${count.value} × ${footprint.value} m² exceeds ${area.value} m². Which limit can change?`,
      );
  }
  const effort = single(
    /\b(?:at least|minimum of) (\d+(?:\.\d+)?) (?:person[- ])?hours?\b/i,
  );
  const days = single(
    /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) working days?\b/i,
  );
  const hours = single(
    /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve) hours? per day\b/i,
  );
  if (
    days &&
    hours &&
    effort &&
    active.some((c) =>
      /\b(?:no (?:additional staff|overtime)|one (?:worker|person)|single (?:worker|person))\b/i.test(
        c,
      ),
    )
  ) {
    const capacity = numberValue(days.match[1]) * numberValue(hours.match[1]);
    if (capacity < effort.value)
      add(
        "Working capacity shortfall",
        days.text,
        effort.text,
        `Only ${capacity} hours are available for ${effort.value} required hours. Can the allocation change?`,
      );
  }
  const money = active
    .flatMap((c) => extractMonetaryMentions(c))
    .filter((m) => m.currency === "INR");
  const rates = money.filter(
    (m) => m.role === "UNIT_PRICE" && /per hour\b/i.test(m.clause),
  );
  const caps = money.filter(
    (m) => m.role === "TOTAL_BUDGET" && /maximum|cap\b/i.test(m.clause),
  );
  if (
    effort &&
    rates.length === 1 &&
    caps.length === 1 &&
    !money.some((m) => m.phase) &&
    active.some((c) => /all [\w ]*hours must be paid at that rate/i.test(c))
  ) {
    const minimum = Math.round(effort.value * rates[0].amount * 100) / 100;
    if (minimum > caps[0].amount)
      add(
        "Minimum fee exceeds cap",
        rates[0].clause,
        caps[0].clause,
        `${effort.value} hours cost at least ₹${minimum}. Can the fee cap or effort change?`,
      );
  }
  const groups = single(
    /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten) (?:[a-z]+ )?\w+ of (\d+) (\w+) each\b/i,
  );
  const list = source.match(
    /(?:register|roster|breakdown) is final:\s*\n((?:[^\n:]+:\s*\d+ \w+\.?[ \t]*(?:\n|$))+)/i,
  );
  if (groups && list && /every registered|all registered/i.test(source)) {
    const n =
      groups.value ||
      "zero one two three four five six seven eight nine ten"
        .split(" ")
        .indexOf(groups.match[1].toLowerCase());
    const rows = [...list[1].matchAll(/:\s*(\d+) (\w+)/g)];
    const total = rows.reduce((sum, r) => sum + Number(r[1]), 0);
    const capacity = n * Number(groups.match[2]);
    if (
      n > 0 &&
      total > capacity &&
      rows.every((r) => r[2].toLowerCase() === groups.match[3].toLowerCase())
    )
      add(
        "Roster exceeds available places",
        groups.text,
        list[1].trim(),
        `There are ${total} people for ${capacity} places. How should the remaining ${total - capacity} be accommodated?`,
      );
  }
  return result;
}
