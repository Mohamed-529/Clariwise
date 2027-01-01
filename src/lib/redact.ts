export interface RedactionResult {
  redactedText: string;
  redactionsCount: number;
  types: string[];
}

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_RE = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{2,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{3,5}\b/g;
const URL_CRED_RE = /\b(?:https?:\/\/[^\s]+:[^\s]+@[^\s]+)\b/g;

export function redactForAi(input: string): RedactionResult {
  let count = 0;
  const types = new Set<string>();

  let text = input.replace(URL_CRED_RE, () => {
    count += 1;
    types.add("credential-url");
    return "[REDACTED_URL]";
  });

  text = text.replace(EMAIL_RE, () => {
    count += 1;
    types.add("email");
    return "[REDACTED_EMAIL]";
  });

  text = text.replace(PHONE_RE, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) return match;
    count += 1;
    types.add("phone");
    return "[REDACTED_PHONE]";
  });

  return {
    redactedText: text,
    redactionsCount: count,
    types: Array.from(types),
  };
}
