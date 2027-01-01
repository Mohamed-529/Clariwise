import type {
  BriefItem,
  ConflictItem,
  FeasibilityResult,
  FreelancerParams,
  ScopeDeltaItem,
} from "./types";

/**
 * 100% Deterministic Commitment Readiness Engine.
 * NEVER invents hours or prices when freelancer inputs are blank.
 *
 * Rules (matching Round 1 PDF Page 5):
 * 1. Unresolved critical conflict OR unresolved critical dependency -> Blocked
 * 2. Missing freelancer hourly rate OR missing item estimates -> Caution (no invented cost!)
 * 3. Min hours > available hours OR min cost > client budget -> Renegotiate
 * 4. Max hours > available hours OR max cost > client budget (range crosses limit) -> Caution
 * 5. Full range fits within time & budget -> Ready
 */
export function evaluateCommitmentReadiness(
  items: BriefItem[],
  conflicts: ConflictItem[],
  params: FreelancerParams
): FeasibilityResult {
  const activeItems = items.filter((i) => i.status === "confirmed" && i.humanApproved);
  const reasons: string[] = [];
  const negotiationOptions: FeasibilityResult["negotiationOptions"] = [];

  const unresolvedCriticalConflicts = conflicts.filter((c) => c.severity === "critical" && !c.resolved);
  const unresolvedClientBlockers = items.filter(
    (i) => i.category === "dependency" && i.status !== "confirmed" && i.status !== "excluded"
  );

  // Sum ONLY freelancer-entered estimates (0 is valid e.g. for client-owned items; null = blank)
  let estimatedCount = 0;
  let invalidRangeCount = 0;
  let totalMin = 0;
  let totalMax = 0;
  for (const item of activeItems) {
    if (item.minHours !== null && item.maxHours !== null && item.minHours >= 0 && item.maxHours >= 0) {
      if (item.minHours > item.maxHours) {
        invalidRangeCount += 1;
      } else {
        estimatedCount += 1;
        totalMin += item.minHours;
        totalMax += item.maxHours;
      }
    }
  }

  const hasAllEstimates = activeItems.length > 0 && estimatedCount === activeItems.length && invalidRangeCount === 0;
  const hasAnyEstimate = estimatedCount > 0 && invalidRangeCount === 0;
  const availableHours =
    params.availableDays !== null && params.hoursPerDay > 0
      ? params.availableDays * params.hoursPerDay
      : null;

  const minCost =
    hasAnyEstimate && params.hourlyRate !== null && params.hourlyRate > 0
      ? totalMin * params.hourlyRate
      : null;
  const maxCost =
    hasAnyEstimate && params.hourlyRate !== null && params.hourlyRate > 0
      ? totalMax * params.hourlyRate
      : null;

  // Gate 1: Blocked
  if (unresolvedCriticalConflicts.length > 0) {
    reasons.push(
      `${unresolvedCriticalConflicts.length} unresolved critical conflict(s) must be clarified before committing.`
    );
  }
  if (unresolvedClientBlockers.length > 0) {
    reasons.push(
      `${unresolvedClientBlockers.length} critical client dependency blocker(s) unresolved.`
    );
  }
  if (unresolvedCriticalConflicts.length > 0 || unresolvedClientBlockers.length > 0) {
    return {
      verdict: "Blocked",
      reasons,
      totalMinHours: hasAnyEstimate ? totalMin : null,
      totalMaxHours: hasAnyEstimate ? totalMax : null,
      availableHours,
      minCost,
      maxCost,
      estimatedItemsCount: estimatedCount,
      totalActiveItemsCount: activeItems.length,
      negotiationOptions: [],
    };
  }

  // Gate 2: Invalid range (Min > Max) or blank estimates -> NEVER invent cost (FP05)
  if (invalidRangeCount > 0 || !hasAllEstimates || params.hourlyRate === null || params.hourlyRate <= 0) {
    if (invalidRangeCount > 0) {
      reasons.push(
        `Minimum hours exceed maximum hours on ${invalidRangeCount} item(s). Fix the hour range to calculate feasibility.`
      );
    } else if (activeItems.length === 0) {
      reasons.push("No confirmed & approved deliverables yet.");
    } else if (!hasAllEstimates) {
      reasons.push(
        `Effort estimates missing for ${activeItems.length - estimatedCount} of ${activeItems.length} confirmed item(s). Price left open.`
      );
    }
    if (params.hourlyRate === null || params.hourlyRate <= 0) {
      reasons.push("Enter your hourly rate to calculate cost feasibility.");
    }
    return {
      verdict: "Caution",
      reasons,
      totalMinHours: hasAnyEstimate ? totalMin : null,
      totalMaxHours: hasAnyEstimate ? totalMax : null,
      availableHours,
      minCost,
      maxCost,
      estimatedItemsCount: estimatedCount,
      totalActiveItemsCount: activeItems.length,
      negotiationOptions: [],
    };
  }

  // Gate 3: Renegotiate if minimum exceeds time or budget
  const minExceedsTime = availableHours !== null && totalMin > availableHours;
  const minExceedsBudget =
    params.clientBudget !== null && minCost !== null && minCost > params.clientBudget;

  if (minExceedsTime || minExceedsBudget) {
    if (minExceedsTime && availableHours !== null) {
      reasons.push(
        `Minimum effort (${totalMin}h) exceeds available capacity (${availableHours}h across ${params.availableDays} days).`
      );
    }
    if (minExceedsBudget && params.clientBudget !== null && minCost !== null) {
      reasons.push(
        `Minimum cost (₹${minCost.toLocaleString("en-IN")}) exceeds client budget (₹${params.clientBudget.toLocaleString("en-IN")}).`
      );
    }

    const neededDaysMin = Math.ceil(totalMin / Math.max(1, params.hoursPerDay));
    const neededDaysMax = Math.ceil(totalMax / Math.max(1, params.hoursPerDay));

    negotiationOptions.push(
      {
        label: "Option 1 — Reduce launch scope",
        summary: `Fit inside ${params.availableDays ?? "current"} working days${params.clientBudget ? ` / ₹${params.clientBudget.toLocaleString("en-IN")}` : ""} by deferring secondary features to Phase 2.`,
      },
      {
        label: "Option 2 — Adjust timeline & budget",
        summary: `Keep full scope with ${neededDaysMin}–${neededDaysMax} working days and ₹${minCost?.toLocaleString("en-IN")}–₹${maxCost?.toLocaleString("en-IN")} at ₹${params.hourlyRate}/hr.`,
      },
      {
        label: "Option 3 — Phased release",
        summary: `Ship core v1 inside the initial budget/window, then quote remaining modules separately after launch.`,
      }
    );

    return {
      verdict: "Renegotiate",
      reasons,
      totalMinHours: totalMin,
      totalMaxHours: totalMax,
      availableHours,
      minCost,
      maxCost,
      estimatedItemsCount: estimatedCount,
      totalActiveItemsCount: activeItems.length,
      negotiationOptions,
    };
  }

  // Gate 4: Caution if range crosses limit OR client budget/deadline is missing
  const maxCrossesTime = availableHours !== null && totalMax > availableHours;
  const maxCrossesBudget =
    params.clientBudget !== null && maxCost !== null && maxCost > params.clientBudget;

  if (maxCrossesTime || maxCrossesBudget || availableHours === null || params.clientBudget === null) {
    if (maxCrossesTime && availableHours !== null) {
      reasons.push(`Upper effort (${totalMax}h) crosses available capacity (${availableHours}h).`);
    }
    if (maxCrossesBudget && params.clientBudget !== null && maxCost !== null) {
      reasons.push(`Upper cost (₹${maxCost.toLocaleString("en-IN")}) crosses budget (₹${params.clientBudget.toLocaleString("en-IN")}).`);
    }
    if (availableHours === null) {
      reasons.push("Client deadline (working days) not yet confirmed.");
    }
    if (params.clientBudget === null) {
      reasons.push("Client budget not yet confirmed.");
    }
    return {
      verdict: "Caution",
      reasons,
      totalMinHours: totalMin,
      totalMaxHours: totalMax,
      availableHours,
      minCost,
      maxCost,
      estimatedItemsCount: estimatedCount,
      totalActiveItemsCount: activeItems.length,
      negotiationOptions: [],
    };
  }

  // Gate 5: Ready
  reasons.push(
    `Full estimate (${totalMin}–${totalMax}h, ₹${minCost?.toLocaleString("en-IN")}–₹${maxCost?.toLocaleString("en-IN")}) fits within ${availableHours}h capacity and ₹${params.clientBudget.toLocaleString("en-IN")} budget.`
  );

  return {
    verdict: "Ready",
    reasons,
    totalMinHours: totalMin,
    totalMaxHours: totalMax,
    availableHours,
    minCost,
    maxCost,
    estimatedItemsCount: estimatedCount,
    totalActiveItemsCount: activeItems.length,
    negotiationOptions: [],
  };
}

export function extractScopeDeltaCandidates(
  followUpMessage: string,
  lockedConfirmedTitles: string[]
): ScopeDeltaItem[] {
  const normalizedLocked = lockedConfirmedTitles.map((t) => t.toLowerCase());
  const cleaned = followUpMessage
    .replace(/^(?:hey|hi|bro|quick question|small change)[,!.\s]*/gi, "")
    .replace(/^(?:small change|quick update|one more thing)[,!.\s]*/gi, "")
    .replace(/^(?:can we (?:also )?add|could we (?:also )?add|please add|also add|add)\s+/i, "")
    .trim();
  const parts = cleaned
    .split(/(?:\band\b|,|\+|;|\n)+/i)
    .map((p) => p.replace(/^(?:also add|add|include)\s+/i, "").trim())
    .map((p) => p.replace(/\s*(?:before launch|as well|too|please)[?.!]*$/i, "").trim())
    .filter((p) => p.length >= 3);

  const unique: ScopeDeltaItem[] = [];
  parts.forEach((part, idx) => {
    const lower = part.toLowerCase();
    const alreadyInV1 = normalizedLocked.some((t) => t.includes(lower) || lower.includes(t));
    if (alreadyInV1) return;
    if (unique.some((u) => u.title.toLowerCase() === lower)) return;
    unique.push({
      id: `delta-${idx + 1}`,
      title: part.charAt(0).toUpperCase() + part.slice(1),
      sourceQuote: part,
      minHours: null,
      maxHours: null,
      accepted: false,
    });
  });

  if (unique.length === 0 && followUpMessage.trim().length > 0) {
    unique.push({
      id: "delta-1",
      title: followUpMessage.trim().slice(0, 80),
      sourceQuote: followUpMessage.trim(),
      minHours: null,
      maxHours: null,
      accepted: false,
    });
  }

  return unique;
}

export function calculateDeltaImpact(deltas: ScopeDeltaItem[], hourlyRate: number | null) {
  let minHours = 0;
  let maxHours = 0;
  let allEstimated = deltas.length > 0;
  let hasInvalidRange = false;

  for (const d of deltas) {
    if (d.minHours === null || d.maxHours === null || d.minHours < 0 || d.maxHours < 0) {
      allEstimated = false;
    } else if (d.minHours > d.maxHours) {
      allEstimated = false;
      hasInvalidRange = true;
    } else {
      minHours += d.minHours;
      maxHours += d.maxHours;
    }
  }

  const hasPrice = allEstimated && !hasInvalidRange && hourlyRate !== null && hourlyRate > 0;
  return {
    allEstimated,
    hasInvalidRange,
    minHours: allEstimated ? minHours : null,
    maxHours: allEstimated ? maxHours : null,
    minCost: hasPrice ? minHours * hourlyRate! : null,
    maxCost: hasPrice ? maxHours * hourlyRate! : null,
  };
}
