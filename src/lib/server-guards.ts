import type { BriefAnalysis, RawAiSuggestion } from "./types";

const RATE_WINDOW_MS = 60_000;

export interface SharedAnalysisResult {
  analysis: BriefAnalysis;
  rawSuggestion: RawAiSuggestion | null;
}

const rateLimitBuckets = new Map<string, number[]>();
const inFlightRequests = new Map<string, Promise<SharedAnalysisResult>>();

export function resetServerGuards(): void {
  rateLimitBuckets.clear();
  inFlightRequests.clear();
}

export function getRateLimitMax(): number {
  const configured = Number(process.env.ANALYZE_RATE_LIMIT_PER_MIN);
  return Number.isFinite(configured) && configured > 0 ? Math.floor(configured) : 30;
}

export function checkRateLimit(
  clientKey: string,
  now = Date.now()
): { allowed: boolean; retryAfterSec: number } {
  const maxReqs = getRateLimitMax();
  const cutoff = now - RATE_WINDOW_MS;
  const timestamps = (rateLimitBuckets.get(clientKey) ?? []).filter((t) => t > cutoff);
  if (timestamps.length >= maxReqs) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_WINDOW_MS - now) / 1000));
    rateLimitBuckets.set(clientKey, timestamps);
    return { allowed: false, retryAfterSec };
  }
  timestamps.push(now);
  rateLimitBuckets.set(clientKey, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

export function getInFlightRequest(key: string): Promise<SharedAnalysisResult> | undefined {
  return inFlightRequests.get(key);
}

export function setInFlightRequest(key: string, promise: Promise<SharedAnalysisResult>): void {
  inFlightRequests.set(key, promise);
}

export function clearInFlightRequest(key: string): void {
  inFlightRequests.delete(key);
}
