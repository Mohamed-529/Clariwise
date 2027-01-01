import { extractMonetaryMentions, type MonetaryMention } from "./financial";

const words =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );
const amount = "(?:\\d[\\d,]*(?:\\.\\d+)?|" + words.join("|") + ")";
export function numberValue(s: string) {
  return /^\d/.test(s)
    ? Number(s.replace(/,/g, ""))
    : words.indexOf(s.toLowerCase());
}
export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export interface Terms {
  fee: number | null;
  basis: string;
  paid: number;
  incentive: number;
  incentiveState: "conditional" | "earned" | "forfeited";
  additions: { amount: number; quote: string; revoked: boolean }[];
}
export function describeTerms(t: Terms) {
  const lines: string[] = [];
  if (t.fee !== null) lines.push(`Calculated fee ${inr(t.fee)} (${t.basis})`);
  if (t.incentive) lines.push(`${inr(t.incentive)} bonus ${t.incentiveState}`);
  if (t.paid) lines.push(`${inr(t.paid)} paid`);
  if (t.paid && t.fee !== null)
    lines.push(
      `${inr(t.fee + (t.incentiveState === "earned" ? t.incentive : 0) - t.paid)} balance`,
    );
  return lines.join(" · ");
}
function matches(text: string, pattern: string) {
  return [...text.matchAll(new RegExp(pattern, "gi"))];
}
function rateUnit(rate: MonetaryMention) {
  const phrase = rate.clause.match(
    /\bper\s+([a-z-]+(?:\s+[a-z-]+){0,2})/i,
  )?.[1];
  return phrase
    ?.split(
      /\s+(?:for|and|with|across|in|on|from|to|thereafter|beyond|above|after|before)\b/i,
    )[0]
    .split(" ")
    .at(-1)
    ?.toLowerCase();
}
function quantities(text: string, unit: string) {
  const singular = unit.replace(/s$/, "");
  const stem = singular.endsWith("y")
    ? singular.slice(0, -1) + "(?:y|ies)"
    : singular + "s?";
  return matches(text, `\\b(${amount})\\s+(?:[a-z-]+\\s+){0,1}${stem}\\b`);
}
function addOn(m: MonetaryMention) {
  return (
    m.role === "ADDITIVE_FEE" &&
    !/\b(?:included|waived|no additional|not payable|refunded)\b/i.test(
      m.clause,
    )
  );
}

// Work in minor units. Unsupported or ambiguous price bases stay unresolved.
export function deriveTerms(text: string): Terms {
  const mentions = extractMonetaryMentions(text).filter(
    (m) =>
      !["HISTORICAL_REFERENCE", "SPECULATION", "UNTRUSTED_REFERENCE"].includes(
        m.role,
      ),
  );
  const t: Terms = {
    fee: null,
    basis: "",
    paid: 0,
    incentive: 0,
    incentiveState: "conditional",
    additions: [],
  };
  if (mentions.some((m) => m.currency !== "INR" || m.phase)) return t;
  const modifiers = mentions.filter(
    (m) => m.role === "CONTINGENT" && /bonus|incentive/i.test(m.clause),
  );
  if (modifiers.length === 1) t.incentive = modifiers[0].amount;
  const rates = mentions.filter(
    (m) => m.role === "UNIT_PRICE" && !restrictedSpeaker(text, m.spanStart),
  );
  const fees = mentions.filter(addOn);
  const active = text
    .replace(/(?:₹|\bINR|\bRs\.?)\s*[\d,]+(?:\.\d+)?/gi, "#")
    .split(/(?<=[.!?;])\s+|\n+/)
    .filter(
      (s) =>
        !restrictedSpeaker(text, text.indexOf(s.split("#")[0])) &&
        !isReference(s) &&
        !/\b(?:roughly|approximately|maybe|estimated|tentative|proposed|rejected|speculative|considering|pending approval|might|could|optional|suggested)\b/i.test(
          s,
        ),
    )
    .join("\n");
  const lines: string[] = [];
  let cents = 0;
  function charge(n: number, rate: number) {
    cents += n * Math.round(rate * 100);
    lines.push(`${n} × ${inr(rate)}`);
  }
  if (
    rates.length === 2 &&
    /\b(?:beyond|above|thereafter|remaining|excess|subsequent)\b/i.test(text)
  ) {
    const first = rates.find((m) => /\bfirst\b/i.test(m.clause));
    const other = rates.find((m) => m !== first);
    const unit = first && rateUnit(first);
    if (
      !unit ||
      !other ||
      rateUnit(other) !== unit ||
      !/beyond|above|thereafter|remaining|excess|subsequent/i.test(other.clause)
    )
      return t;
    const limit = first.clause.match(/\bfirst\s+([\d,]+)/i);
    if (!limit) return t;
    const boundary = numberValue(limit[1]);
    let gross = 0,
      deductions = 0;
    for (const clause of active.split("\n")) {
      if (/\b(?:first|beyond|threshold|above)\b/i.test(clause)) continue;
      const quantitiesHere = quantities(clause, unit);
      if (!quantitiesHere.length) continue;
      const subtotal = quantitiesHere.reduce(
        (sum, q) => sum + numberValue(q[1]),
        0,
      );
      if (/excluded|deduct|not billable|non.billable/i.test(clause))
        deductions += subtotal;
      else if (
        /\b(?:covers?|measures?|contains?|totals?|comprises?|quantity|volume|area|order|requires?)\b/i.test(
          clause,
        )
      )
        gross += subtotal;
      else return t;
    }
    const qty = gross - deductions;
    if (qty <= 0 || !boundary) return t;
    charge(Math.min(boundary, qty), first.amount);
    if (qty > boundary) charge(qty - boundary, other.amount);
  } else if (rates.length === 1) {
    const r = rates[0],
      unit = rateUnit(r);
    if (/\b(?:minimum|at least|up to|maximum|first)\b/i.test(r.clause))
      return t;
    const recurring =
      /\bmonthly\b|every (?:calendar )?month/i.test(r.clause + " " + active) &&
      /each|per month/i.test(r.clause);
    if (recurring) {
      const periods = matches(active, `\\b(${amount})[- ]months?\\b`);
      if (
        periods.length !== 1 ||
        !/\b(?:one|1)\b[^.\n]*every (?:calendar )?month|per month/i.test(active)
      )
        return t;
      const removed = active
        .split("\n")
        .filter((s) => /\bfee\b.*\b(?:removed|waived|deducted)\b/i.test(s));
      if (removed.some((s) => !/\bmonth['’]s\b|one month/i.test(s))) return t;
      const qty = numberValue(periods[0][1]) - removed.length;
      if (qty <= 0) return t;
      charge(qty, r.amount);
    } else {
      const inline = matches(
        r.clause,
        `\\b(${amount})\\s+(?:[a-z-]+\\s+){1,3}(?:at|@)\\s*(?=₹|INR|Rs)`,
      );
      const scoped = unit
        ? quantities(active, unit).filter(
            (q) =>
              !/(?:no more than|at least|up to|approximately|around)\s*$/i.test(
                active.slice(0, q.index),
              ),
          )
        : [];
      const choices = unit ? scoped : inline;
      if (
        choices.length !== 1 ||
        /\b(?:if approved|not approved|unapproved|without approval)\b/i.test(
          r.clause,
        )
      )
        return t;
      const qty = numberValue(choices[0][1]);
      if (qty <= 0) return t;
      charge(qty, r.amount);
    }
  } else return t;
  for (const fee of fees) charge(1, fee.amount);
  if (Number.isSafeInteger(cents) && cents > 0) {
    t.fee = cents / 100;
    t.basis = lines.join(" + ");
  }
  return t;
}

export function isReference(text: string) {
  return /\b(?:historical|for reference only|predates?|resurfaced|previous (?:project|contract|order|annual)|old (?:email|message|proposal)|unreviewed draft|earlier quote|former vendor)\b/i.test(
    text,
  );
}

// Updates are proposals. Only an accepted proposal may replace a commercial snapshot.
export function revisedTerms(
  original: string,
  current: Terms,
  reply: string,
): Terms | null {
  if (isReference(reply)) return null;
  const t: Terms = {
    ...current,
    additions: current.additions.map((x) => ({ ...x })),
  };
  const money = extractMonetaryMentions(reply).filter(
    (m) => m.currency === "INR",
  );
  const paid = money.filter(
    (m) =>
      m.role === "PAYMENT" &&
      /\b(?:has (?:now )?been paid|was paid|paid in full|received|paid today)\b/i.test(
        m.clause,
      ) &&
      !/\b(?:not|if|when|once)\b/i.test(m.clause),
  );
  if (paid.length === 1 && !t.paid) t.paid = paid[0].amount;
  if (t.incentive && t.incentiveState === "conditional") {
    if (
      /\b(?:every|all)\b[^.]*first submission/i.test(original) &&
      /\b(?:returned for revision|second submission|rejected on first)\b/i.test(
        reply,
      )
    )
      t.incentiveState = "forfeited";
    else if (
      /\b(?:bonus|incentive) (?:has been |is )(?:earned|approved for payment)\b/i.test(
        reply,
      )
    )
      t.incentiveState = "earned";
  }
  const rate = extractMonetaryMentions(original).filter(
    (m) => m.role === "UNIT_PRICE" && m.currency === "INR",
  );
  if (rate.length === 1 && /\b(?:approved|final|confirmed)\b/i.test(reply)) {
    const unit = rateUnit(rate[0]);
    if (unit) {
      const count = matches(
        reply,
        `\\b${unit}[- ]count[^.\\n]{0,30}?([\\d,]+)|\\b([\\d,]+)\\s+(?:approved )?${unit}s?\\b`,
      );
      if (
        count.length === 1 &&
        !/\b(?:not|approximate|tentative|unapproved)\b/i.test(reply)
      ) {
        const qty = numberValue(count[0][1] || count[0][2]);
        const cents = qty * Math.round(rate[0].amount * 100);
        if (Number.isSafeInteger(cents) && cents > 0) {
          t.fee = cents / 100;
          t.basis = qty + " × " + inr(rate[0].amount);
        }
      }
    }
  }
  if (t.fee !== null) {
    const addition = money.filter(
      (m) =>
        /\b(?:additional|extra)\b/i.test(m.clause) &&
        /\b(?:approve[sd]?|authori[sz]ed)\b/i.test(m.clause) &&
        m.role === "ADDITIVE_FEE" &&
        !/\b(?:not|pending|unless|if|per|each|considering|may|could)\b/i.test(
          m.clause,
        ),
    );
    const revoking = /\b(?:revoked|revoke|withdrawn|cancelled|rescind)\b/i.test(
      reply,
    );
    if (revoking) {
      const targets = t.additions.filter(
        (x) => !x.revoked && money.some((m) => m.amount === x.amount),
      );
      if (
        targets.length === 1 &&
        !/\b(?:not|might|may|if)\s+(?:have )?(?:been )?revok/i.test(reply)
      ) {
        targets[0].revoked = true;
        t.fee = Math.round((t.fee - targets[0].amount) * 100) / 100;
        t.basis += " − " + inr(targets[0].amount);
      }
    } else if (
      addition.length === 1 &&
      !t.additions.some((x) => !x.revoked && x.amount === addition[0].amount)
    ) {
      t.fee = Math.round((t.fee + addition[0].amount) * 100) / 100;
      t.additions.push({
        amount: addition[0].amount,
        quote: addition[0].clause,
        revoked: false,
      });
      t.basis += " + " + inr(addition[0].amount);
    }
  }
  return JSON.stringify(t) === JSON.stringify(current) ? null : t;
}

// Delegation is derived from an explicit restriction rather than a job title.
export function restrictedSpeaker(source: string, index: number) {
  const before = source.slice(0, index);
  const speaker = [
    ...before.matchAll(/(?:^|\n)\s*([a-z][a-z -]{1,45}):[ \t]*(?:\n|['"‘“])/gi),
  ].at(-1);
  if (!speaker) return false;
  const name = speaker[1].trim().toLowerCase().split(/\s+/).at(-1);
  if (!name) return false;
  return new RegExp(
    "\\b" +
      name +
      " (?:cannot|may not|is not (?:authorised|authorized) to) (?:approve|authorise|authorize)\\b",
    "i",
  ).test(before);
}
