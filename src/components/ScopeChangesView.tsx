"use client";

import React, { useState } from "react";
import { Check, Copy, Lock } from "lucide-react";
import type {
  BriefAnalysis,
  FeasibilityResult,
  FreelancerParams,
  ScopeDeltaItem,
} from "@/lib/types";
import {
  MAX_ITEM_HOURS,
  calculateDeltaImpact,
  extractScopeDeltaCandidates,
} from "@/lib/commitment";
import { isCommitmentEligible } from "@/lib/eligibility";
import { formatChangeOrderReply } from "@/lib/export";
import { FeasibilityCharts } from "@/components/FeasibilityCharts";

interface Props {
  brief: BriefAnalysis;
  params: FreelancerParams;
  feasibility: FeasibilityResult;
  onUpdateParams: (next: FreelancerParams) => void;
  onUpdateItemHours: (id: string, minHours: number | null, maxHours: number | null) => void;
}

const VERDICT_STYLE: Record<FeasibilityResult["verdict"], string> = {
  Blocked: "border-l-[#B42334] bg-[#FEF6F7] text-[#6E121D]",
  Renegotiate: "border-l-[#B42334] bg-[#FEF6F7] text-[#6E121D]",
  Caution: "border-l-[#C77D0A] bg-[#FDF8EC] text-[#5C3400]",
  Ready: "border-l-[#0B6B5F] bg-[#F2F7F6] text-[#08443C]",
};

function formatOwner(owner: string): string {
  if (owner === "tbd") return "TBD";
  return owner.charAt(0).toUpperCase() + owner.slice(1);
}

export function ScopeChangesView({
  brief,
  params,
  feasibility,
  onUpdateParams,
  onUpdateItemHours,
}: Props) {
  const [followUpText, setFollowUpText] = useState(
    "Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?"
  );
  const [deltas, setDeltas] = useState<ScopeDeltaItem[]>([]);
  const [copiedReply, setCopiedReply] = useState(false);

  const approvedItems = brief.items.filter((i) => isCommitmentEligible(i, brief.conflicts));
  const isV1Locked = brief.lockedVersion !== null;

  const compareAgainstV1 = () => {
    if (!brief.lockedVersion) return;
    const lockedTitles = brief.lockedVersion.confirmedItems.map((i) => i.title);
    setDeltas(extractScopeDeltaCandidates(followUpText, lockedTitles));
  };

  const updateDeltaHours = (id: string, minHours: number | null, maxHours: number | null) => {
    setDeltas((prev) => prev.map((d) => (d.id === id ? { ...d, minHours, maxHours } : d)));
  };

  const deltaImpact = calculateDeltaImpact(deltas, params.hourlyRate);
  const changeReply = deltas.length > 0 ? formatChangeOrderReply(deltas, params.hourlyRate) : "";

  const copyChangeReply = async () => {
    if (!changeReply) return;
    try {
      await navigator.clipboard.writeText(changeReply);
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 1800);
    } catch {
      // ignore
    }
  };

  const parseNum = (val: string): number | null => {
    if (val.trim() === "") return null;
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  return (
    <div className="divide-y divide-[#DCE0DB]">
      {/* Section 1: Commitment Readiness */}
      <section className="pb-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-2xl font-medium text-[#14191F]">
              Commitment readiness
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#55606E]">
              Calculated strictly from your own rate and effort ranges. Enter 0 for client-owned tasks; leave blank to keep the quote open.
            </p>
          </div>
          <span
            className={`shrink-0 whitespace-nowrap rounded-md border border-l-4 px-3 py-1.5 text-xs font-bold ${VERDICT_STYLE[feasibility.verdict]}`}
          >
            {feasibility.verdict}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <div>
            <label htmlFor="param-hourly-rate" className="block text-xs font-medium text-[#55606E]">
              Hourly rate (INR)
            </label>
            <input
              id="param-hourly-rate"
              type="number"
              name="hourlyRate"
              inputMode="numeric"
              autoComplete="off"
              min={0}
              value={params.hourlyRate ?? ""}
              onChange={(e) => onUpdateParams({ ...params, hourlyRate: parseNum(e.target.value) })}
              placeholder="500"
              className="tabular-nums mt-1.5 min-h-11 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] px-3 py-2 text-sm text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="param-hours-day" className="block text-xs font-medium text-[#55606E]">
              Hours per day
            </label>
            <input
              id="param-hours-day"
              type="number"
              name="hoursPerDay"
              inputMode="numeric"
              autoComplete="off"
              min={1}
              max={16}
              value={params.hoursPerDay}
              onChange={(e) =>
                onUpdateParams({ ...params, hoursPerDay: Math.max(1, Number(e.target.value) || 8) })
              }
              className="tabular-nums mt-1.5 min-h-11 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] px-3 py-2 text-sm text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="param-working-days" className="block text-xs font-medium text-[#55606E]">
              Working days
            </label>
            <input
              id="param-working-days"
              type="number"
              name="workingDays"
              inputMode="numeric"
              autoComplete="off"
              min={1}
              value={params.availableDays ?? ""}
              onChange={(e) => onUpdateParams({ ...params, availableDays: parseNum(e.target.value) })}
              placeholder="3"
              className="tabular-nums mt-1.5 min-h-11 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] px-3 py-2 text-sm text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
            />
          </div>
          <div>
            <label htmlFor="param-client-budget" className="block text-xs font-medium text-[#55606E]">
              Client budget (INR)
            </label>
            <input
              id="param-client-budget"
              type="number"
              name="clientBudget"
              inputMode="numeric"
              autoComplete="off"
              min={0}
              value={params.clientBudget ?? ""}
              onChange={(e) => onUpdateParams({ ...params, clientBudget: parseNum(e.target.value) })}
              placeholder="15000"
              className="tabular-nums mt-1.5 min-h-11 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] px-3 py-2 text-sm text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
            />
          </div>
        </div>

        {/* Per-item Effort Inputs */}
        <div className="mt-6">
          <div className="mb-2 flex items-baseline justify-between text-xs">
            <span className="font-semibold text-[#14191F]">Confirmed deliverables effort</span>
            <span className="text-[#55606E]">Min and max hours</span>
          </div>
          {approvedItems.length === 0 ? (
            <p className="border-y border-[#DCE0DB] py-4 text-xs text-[#55606E]">
              Approve at least one confirmed item in Brief review to estimate effort.
            </p>
          ) : (
            <div className="divide-y divide-[#ECEFE9] border-y border-[#DCE0DB]">
              {approvedItems.map((item) => {
                const invalidRange =
                  item.minHours !== null && item.maxHours !== null && item.minHours > item.maxHours;
                const exceedsMax =
                  (item.minHours !== null && item.minHours > MAX_ITEM_HOURS) ||
                  (item.maxHours !== null && item.maxHours > MAX_ITEM_HOURS);
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-semibold text-[#14191F]">{item.title}</span>
                      <span className="ml-2 text-[#55606E]">({formatOwner(item.owner)})</span>
                      {invalidRange ? (
                        <p role="alert" className="mt-0.5 text-[11px] font-medium text-[#B42334]">
                          Min hours cannot exceed max hours.
                        </p>
                      ) : exceedsMax ? (
                        <p role="alert" className="mt-0.5 text-[11px] font-medium text-[#B42334]">
                          Effort hours cannot exceed {MAX_ITEM_HOURS.toLocaleString("en-IN")}h per item.
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        inputMode="numeric"
                        autoComplete="off"
                        min={0}
                        placeholder="Min"
                        aria-label={`Minimum hours for ${item.title}`}
                        aria-invalid={invalidRange}
                        value={item.minHours ?? ""}
                        onChange={(e) =>
                          onUpdateItemHours(item.id, parseNum(e.target.value), item.maxHours)
                        }
                        className={`tabular-nums min-h-11 w-20 rounded-md border bg-white px-2.5 py-2 text-xs text-[#14191F] ${
                          invalidRange ? "border-[#B42334]" : "border-[#DCE0DB]"
                        }`}
                      />
                      <span className="text-[#55606E]">to</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        autoComplete="off"
                        min={0}
                        placeholder="Max"
                        aria-label={`Maximum hours for ${item.title}`}
                        aria-invalid={invalidRange}
                        value={item.maxHours ?? ""}
                        onChange={(e) =>
                          onUpdateItemHours(item.id, item.minHours, parseNum(e.target.value))
                        }
                        className={`tabular-nums min-h-11 w-20 rounded-md border bg-white px-2.5 py-2 text-xs text-[#14191F] ${
                          invalidRange ? "border-[#B42334]" : "border-[#DCE0DB]"
                        }`}
                      />
                      <span className="text-[#55606E]">hrs</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <FeasibilityCharts feasibility={feasibility} params={params} />

        {/* Verdict Summary */}
        <div className={`mt-6 border-l-4 px-4 py-3.5 text-xs ${VERDICT_STYLE[feasibility.verdict]}`}>
          <div className="tabular-nums flex flex-wrap gap-x-6 gap-y-1 font-semibold">
            <span>
              Effort:{" "}
              {feasibility.totalMinHours !== null
                ? `${feasibility.totalMinHours}–${feasibility.totalMaxHours} hrs`
                : "Not entered"}
            </span>
            <span>
              Capacity: {feasibility.availableHours !== null ? `${feasibility.availableHours} hrs` : "Open"}
            </span>
            <span>
              Estimated cost:{" "}
              {feasibility.minCost !== null && feasibility.maxCost !== null
                ? `₹${feasibility.minCost.toLocaleString("en-IN")}–₹${feasibility.maxCost.toLocaleString("en-IN")}`
                : "Open (no invented price)"}
            </span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-4 leading-relaxed">
            {feasibility.reasons.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>

          {feasibility.negotiationOptions.length > 0 ? (
            <div className="mt-3 space-y-1.5 border-t border-[#F2B8C0] pt-3">
              <div className="font-semibold">Negotiation alternatives</div>
              {feasibility.negotiationOptions.map((opt, idx) => (
                <p key={idx} className="bg-white/80 px-3 py-2 text-[#14191F]">
                  <span className="font-semibold">{opt.label}:</span> {opt.summary}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 2: Scope Change Comparison */}
      <section id="changes" tabIndex={-1} className="pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[#14191F]">
              Compare later changes against version 1
            </h2>
            <p className="mt-1 text-xs text-[#55606E]">
              Paste a new client request. Additions are priced separately without altering your locked baseline.
            </p>
          </div>
          {brief.lockedVersion ? (
            <span className="tabular-nums inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#0B6B5F]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Version {brief.lockedVersion.version} locked ({brief.lockedVersion.fingerprint})
            </span>
          ) : (
            <span className="text-xs font-medium text-[#9A5B00]">
              Lock version 1 in Brief review before comparing changes
            </span>
          )}
        </div>

        <label htmlFor="scope-change-input" className="mt-4 block text-xs font-medium text-[#14191F]">
          New client change request
        </label>
        <textarea
          id="scope-change-input"
          name="scopeChangeRequest"
          autoComplete="off"
          value={followUpText}
          onChange={(e) => setFollowUpText(e.target.value)}
          rows={2}
          placeholder="Paste a new mid-project client request…"
          className="mt-1.5 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] p-3 text-sm text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!isV1Locked}
            onClick={compareAgainstV1}
            className="min-h-11 rounded-md bg-[#14191F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A333E] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Compare against version 1
          </button>
          {!isV1Locked ? (
            <span className="text-xs text-[#55606E]">
              Disabled until version 1 is locked in Brief review.
            </span>
          ) : null}
        </div>

        {deltas.length > 0 ? (
          <div className="mt-5 space-y-4">
            <div className="divide-y divide-[#ECEFE9] border-y border-[#DCE0DB]">
              {deltas.map((d) => {
                const invalidRange =
                  d.minHours !== null && d.maxHours !== null && d.minHours > d.maxHours;
                const isInformational =
                  d.kind === "unchanged_constraint" || d.kind === "rejected_change";
                const hasUnitPrice = d.unitQuantity != null && d.unitPrice != null;
                const unitDerivedTotal = hasUnitPrice
                  ? Math.round(d.unitQuantity! * d.unitPrice! * 100) / 100
                  : null;
                const unitSym =
                  d.currency === "USD" ? "$" : d.currency === "EUR" ? "€" : d.currency === "GBP" ? "£" : "₹";
                const badgeLabel: Record<typeof d.kind, string> = {
                  new_scope: "New scope",
                  approved_change: "Approved change",
                  proposed_change: "Proposed (unapproved)",
                  removed_scope: "Removed scope",
                  modified_scope: "Modified scope",
                  rejected_change: "Not approved",
                  unchanged_constraint: /\b(unchanged|same|no change)\b/i.test(d.title)
                    ? "Unchanged constraint" : "Schedule / constraint",
                  commercial_term: "Commercial term",
                };
                return (
                  <div
                    key={d.id}
                    className={`flex flex-wrap items-center justify-between gap-2 border-l-2 py-3 pl-3.5 pr-2 text-xs ${
                      d.kind === "approved_change"
                        ? "border-[#0B6B5F] bg-[#F2F7F6]/70"
                        : isInformational
                          ? "border-[#8C96A3] bg-[#F5F6F4]"
                          : "border-[#C77D0A] bg-[#FDF8EC]/50"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#E2E8F0] px-1.5 py-0.5 text-[10px] font-bold text-[#14191F]">
                        {badgeLabel[d.kind]}
                      </span>
                      <span className="font-semibold text-[#14191F]">{d.title}</span>
                      {unitDerivedTotal !== null ? (
                        <span
                          className={`tabular-nums rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            d.approvalState === "approved"
                              ? "bg-[#E2F3EF] text-[#08443C]"
                              : "bg-[#FDF1D3] text-[#6B3F00]"
                          }`}
                        >
                          {d.approvalState === "approved" ? "Approved" : "Potential impact (not approved)"}:{" "}
                          {d.unitQuantity} × {unitSym}
                          {d.unitPrice!.toLocaleString("en-IN")} = {unitSym}
                          {unitDerivedTotal.toLocaleString("en-IN")}
                        </span>
                      ) : d.clientApprovedAdditionalInr !== null ? (
                        <span className="tabular-nums rounded bg-[#E2F3EF] px-1.5 py-0.5 text-[10px] font-semibold text-[#08443C]">
                          Client approved +₹{d.clientApprovedAdditionalInr.toLocaleString("en-IN")}
                        </span>
                      ) : null}
                    </div>
                    {!isInformational && !hasUnitPrice ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          inputMode="numeric"
                          autoComplete="off"
                          min={0}
                          placeholder="Min"
                          aria-label={`Minimum hours for ${d.title}`}
                          aria-invalid={invalidRange}
                          value={d.minHours ?? ""}
                          onChange={(e) => updateDeltaHours(d.id, parseNum(e.target.value), d.maxHours)}
                          className={`tabular-nums min-h-11 w-20 rounded-md border bg-white px-2 py-2 text-xs ${
                            invalidRange ? "border-[#B42334]" : "border-[#DCE0DB]"
                          }`}
                        />
                        <span className="text-[#55606E]">to</span>
                        <input
                          type="number"
                          inputMode="numeric"
                          autoComplete="off"
                          min={0}
                          placeholder="Max"
                          aria-label={`Maximum hours for ${d.title}`}
                          aria-invalid={invalidRange}
                          value={d.maxHours ?? ""}
                          onChange={(e) => updateDeltaHours(d.id, d.minHours, parseNum(e.target.value))}
                          className={`tabular-nums min-h-11 w-20 rounded-md border bg-white px-2 py-2 text-xs ${
                            invalidRange ? "border-[#B42334]" : "border-[#DCE0DB]"
                          }`}
                        />
                        <span className="text-[#55606E]">hrs</span>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="border-l-2 border-[#0B6B5F] bg-[#F5F6F4] p-4 text-xs">
              <p className="tabular-nums font-semibold text-[#14191F]">
                {deltaImpact.hasInvalidRange
                  ? "Fix invalid min/max hour range to calculate additional cost."
                  : deltaImpact.approvedUnitTotal !== null
                    ? `Approved unit-price delta: ${deltaImpact.unitCurrency === "USD" ? "$" : deltaImpact.unitCurrency === "EUR" ? "€" : deltaImpact.unitCurrency === "GBP" ? "£" : "₹"}${deltaImpact.approvedUnitTotal.toLocaleString("en-IN")}${
                        deltaImpact.potentialUnitTotal !== null
                          ? ` • Potential impact (not approved): ${deltaImpact.unitCurrency === "USD" ? "$" : deltaImpact.unitCurrency === "EUR" ? "€" : deltaImpact.unitCurrency === "GBP" ? "£" : "₹"}${deltaImpact.potentialUnitTotal.toLocaleString("en-IN")}`
                          : ""
                      }`
                    : deltaImpact.potentialUnitTotal !== null
                      ? `Potential impact (not approved): ${deltaImpact.unitCurrency === "USD" ? "$" : deltaImpact.unitCurrency === "EUR" ? "€" : deltaImpact.unitCurrency === "GBP" ? "£" : "₹"}${deltaImpact.potentialUnitTotal.toLocaleString("en-IN")}`
                      : deltaImpact.allEstimated && deltaImpact.minCost !== null && deltaImpact.maxCost !== null
                        ? `Additional effort: ${deltaImpact.minHours}–${deltaImpact.maxHours} hours, additional cost: ₹${deltaImpact.minCost.toLocaleString("en-IN")}–₹${deltaImpact.maxCost.toLocaleString("en-IN")}`
                        : "Enter min and max hours for hourly additions to calculate cost."}
              </p>
              <p className="mt-2.5 bg-white p-3 font-serif text-sm leading-relaxed text-[#14191F]">
                “{changeReply}”
              </p>
              <button
                type="button"
                onClick={copyChangeReply}
                className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#0B6B5F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#08544B]"
              >
                {copiedReply ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copiedReply ? "Copied change-order reply" : "Copy change-order reply"}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
