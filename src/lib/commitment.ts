import type {
  BriefItem,
  ConflictItem,
  FeasibilityResult,
  FreelancerParams,
  ScopeDeltaItem,
} from "./types";
import { isCommitmentEligible } from "./eligibility";
import { extractContextualScopeChanges } from "./scope-change";

export const MAX_ITEM_HOURS = 10_000;
export const MAX_HOURLY_RATE = 10_000_000;

/**
 * 100% Deterministic Commitment Readiness Engine.
 * Uses centralized isCommitmentEligible() so unresolved conflicting or unapproved
 * items NEVER enter effort/cost calculations.
 * Enforces numeric bounds and NEVER invents hours or prices when blank.
 */
export function evaluateCommitmentReadiness(
  items: BriefItem[],
  conflicts: ConflictItem[],
  params: FreelancerParams
): FeasibilityResult {
  const activeItems = items.filter((i) => isCommitmentEligible(i, conflicts));
  const reasons: string[] = [];
  const negotiationOptions: FeasibilityResult["negotiationOptions"] = [];

  const unresolvedCriticalConflicts = conflicts.filter((c) => c.severity === "critical" && !c.resolved);
  const unresolvedClientBlockers = items.filter(
    (i) => i.category === "dependency" && i.status !== "confirmed" && i.status !== "excluded"
  );

  // Sum ONLY freelancer-entered estimates within safe bounds
  let estimatedCount = 0;
  let invalidRangeCount = 0;
  let outOfBoundsCount = 0;
  let totalMin = 0;
  let totalMax = 0;

  for (const item of activeItems) {
    if (item.minHours !== null && item.maxHours !== null) {
      if (
        !Number.isFinite(item.minHours) ||
        !Number.isFinite(item.maxHours) ||
        item.minHours < 0 ||
        item.maxHours < 0 ||
        item.minHours > MAX_ITEM_HOURS ||
        item.maxHours > MAX_ITEM_HOURS
      ) {
        outOfBoundsCount += 1;
      } else if (item.minHours > item.maxHours) {
        invalidRangeCount += 1;
      } else {
        estimatedCount += 1;
        totalMin += item.minHours;
        totalMax += item.maxHours;
      }
    }
  }

  const rateOutOfBounds =
    params.hourlyRate !== null &&
    (!Number.isFinite(params.hourlyRate) || params.hourlyRate < 0 || params.hourlyRate > MAX_HOURLY_RATE);

  const hasAllEstimates =
    activeItems.length > 0 &&
    estimatedCount === activeItems.length &&
    invalidRangeCount === 0 &&
    outOfBoundsCount === 0;
  const hasAnyEstimate = estimatedCount > 0 && invalidRangeCount === 0 && outOfBoundsCount === 0;
  const availableHours =
    params.availableDays !== null && params.hoursPerDay > 0 && params.availableDays <= 3650
      ? params.availableDays * params.hoursPerDay
      : null;

  const minCost =
    hasAnyEstimate && !rateOutOfBounds && params.hourlyRate !== null && params.hourlyRate > 0
      ? Math.round(totalMin * params.hourlyRate)
      : null;
  const maxCost =
    hasAnyEstimate && !rateOutOfBounds && params.hourlyRate !== null && params.hourlyRate > 0
      ? Math.round(totalMax * params.hourlyRate)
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

  // Gate 2: Invalid bounds/ranges or blank estimates -> NEVER invent cost
  if (
    outOfBoundsCount > 0 ||
    rateOutOfBounds ||
    invalidRangeCount > 0 ||
    !hasAllEstimates ||
    params.hourlyRate === null ||
    params.hourlyRate <= 0
  ) {
    if (outOfBoundsCount > 0) {
      reasons.push(
        `Effort hours exceed the ${MAX_ITEM_HOURS.toLocaleString("en-IN")}h safety limit on ${outOfBoundsCount} item(s). Enter a realistic estimate.`
      );
    }
    if (rateOutOfBounds) {
      reasons.push(`Hourly rate must be between 0 and ₹${MAX_HOURLY_RATE.toLocaleString("en-IN")}.`);
    }
    if (invalidRangeCount > 0) {
      reasons.push(
        `Minimum hours exceed maximum hours on ${invalidRangeCount} item(s). Fix the hour range to calculate feasibility.`
      );
    } else if (outOfBoundsCount === 0 && activeItems.length === 0) {
      reasons.push("No confirmed & approved deliverables yet.");
    } else if (outOfBoundsCount === 0 && !hasAllEstimates) {
      reasons.push(
        `Effort estimates missing for ${activeItems.length - estimatedCount} of ${activeItems.length} confirmed item(s). Price left open.`
      );
    }
    if (!rateOutOfBounds && (params.hourlyRate === null || params.hourlyRate <= 0)) {
      reasons.push("Enter your hourly rate to calculate cost feasibility.");
    }
    return {
      verdict: "Caution",
      reasons,
      totalMinHours: hasAnyEstimate ? totalMin : null,
      totalMaxHours: hasAnyEstimate ? totalMax : null,
      availableHours,
      minCost: outOfBoundsCount > 0 || rateOutOfBounds ? null : minCost,
      maxCost: outOfBoundsCount > 0 || rateOutOfBounds ? null : maxCost,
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
        label: "Option 1 — Reduce initial scope",
        summary: `Fit inside ${params.availableDays ?? "current"} working days${params.clientBudget ? ` / ₹${params.clientBudget.toLocaleString("en-IN")}` : ""} by deferring secondary deliverables to a later phase.`,
      },
      {
        label: "Option 2 — Adjust timeline & budget",
        summary: `Keep full scope with ${neededDaysMin}–${neededDaysMax} working days and ₹${minCost?.toLocaleString("en-IN")}–₹${maxCost?.toLocaleString("en-IN")} at ₹${params.hourlyRate}/hr.`,
      },
      {
        label: "Option 3 — Phased delivery",
        summary: `Deliver core v1 inside the initial budget/window, then quote remaining deliverables separately in the next stage.`,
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
  return extractContextualScopeChanges(followUpMessage, lockedConfirmedTitles);
}

export function calculateDeltaImpact(deltas: ScopeDeltaItem[], hourlyRate: number | null) {
  // Only price actionable scope additions/modifications (exclude unchanged constraints & rejected changes)
  const actionable = deltas.filter(
    (d) =>
      d.kind === "new_scope" ||
      d.kind === "approved_change" ||
      d.kind === "proposed_change" ||
      d.kind === "modified_scope"
  );

  let minHours = 0;
  let maxHours = 0;
  let hourlyActionableCount = 0;
  let allHourlyEstimated = true;
  let hasInvalidRange = false;
  let clientApprovedTotalInr = 0;
  let approvedUnitTotal = 0;
  let potentialUnitTotal = 0;
  const seenCurrencies = new Set<string>();

  for (const d of actionable) {
    const unitDerived =
      d.unitQuantity != null && d.unitPrice != null
        ? Math.round(d.unitQuantity * d.unitPrice * 100) / 100
        : null;

    if (unitDerived !== null) {
      if (d.currency) seenCurrencies.add(d.currency);
      if (d.approvalState === "approved") {
        approvedUnitTotal = Math.round((approvedUnitTotal + unitDerived) * 100) / 100;
      } else {
        potentialUnitTotal = Math.round((potentialUnitTotal + unitDerived) * 100) / 100;
      }
    }

    if (d.clientApprovedAdditionalInr !== null && d.approvalState === "approved") {
      clientApprovedTotalInr = Math.round((clientApprovedTotalInr + d.clientApprovedAdditionalInr) * 100) / 100;
    }

    // Fixed/unit-priced items do not require hourly estimates
    if (unitDerived !== null) continue;

    hourlyActionableCount += 1;
    if (
      d.minHours === null ||
      d.maxHours === null ||
      !Number.isFinite(d.minHours) ||
      !Number.isFinite(d.maxHours) ||
      d.minHours < 0 ||
      d.maxHours < 0 ||
      d.minHours > MAX_ITEM_HOURS ||
      d.maxHours > MAX_ITEM_HOURS
    ) {
      allHourlyEstimated = false;
      if (
        (d.minHours !== null && d.minHours > MAX_ITEM_HOURS) ||
        (d.maxHours !== null && d.maxHours > MAX_ITEM_HOURS)
      ) {
        hasInvalidRange = true;
      }
    } else if (d.minHours > d.maxHours) {
      allHourlyEstimated = false;
      hasInvalidRange = true;
    } else {
      minHours += d.minHours;
      maxHours += d.maxHours;
    }
  }

  const allEstimated = hourlyActionableCount > 0 && allHourlyEstimated;
  const mixedCurrencies = seenCurrencies.size > 1;
  const unitCurrency = seenCurrencies.size === 1 ? Array.from(seenCurrencies)[0] : null;

  const hasPrice =
    allEstimated &&
    !hasInvalidRange &&
    hourlyRate !== null &&
    hourlyRate > 0 &&
    hourlyRate <= MAX_HOURLY_RATE;

  return {
    actionableCount: actionable.length,
    allEstimated,
    hasInvalidRange,
    clientApprovedTotalInr: clientApprovedTotalInr > 0 ? clientApprovedTotalInr : null,
    approvedUnitTotal: !mixedCurrencies && approvedUnitTotal > 0 ? approvedUnitTotal : null,
    potentialUnitTotal: !mixedCurrencies && potentialUnitTotal > 0 ? potentialUnitTotal : null,
    unitCurrency,
    mixedCurrencies,
    minHours: allEstimated ? minHours : null,
    maxHours: allEstimated ? maxHours : null,
    minCost: hasPrice ? Math.round(minHours * hourlyRate!) : null,
    maxCost: hasPrice ? Math.round(maxHours * hourlyRate!) : null,
  };
}
