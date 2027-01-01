"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Lock, Plus, Trash2 } from "lucide-react";
import type {
  BriefAnalysis,
  BriefItem,
  ClarificationQuestion,
  ConflictItem,
  FeasibilityResult,
  ReplyProposal,
  RequirementStatus,
} from "@/lib/types";
import {
  formatClientQuestionsMessage,
  formatConfirmedChecklist,
  formatEditableBrief,
} from "@/lib/export";
import { canLockVersion1, evaluateItemEligibility, isCommitmentEligible } from "@/lib/eligibility";
import { applyReplyProposals, generateReplyProposals } from "@/lib/reconcile";
import { ScopeClarityBar } from "@/components/ScopeClarityViz";

interface Props {
  brief: BriefAnalysis;
  feasibility: FeasibilityResult;
  selectedItemId: string | null;
  selectedConflictId: string | null;
  onSelectItem: (id: string | null) => void;
  onSelectConflict: (id: string | null) => void;
  onUpdateBrief: (updated: BriefAnalysis) => void;
  onLockVersion1: (clientApprovalQuote: string) => void;
}

const STATUS_STYLE: Record<RequirementStatus, { border: string; pill: string }> = {
  confirmed: {
    border: "border-l-[#0B6B5F]",
    pill: "bg-[#E2F3EF] text-[#08443C] border-[#BFE6DE]",
  },
  unclear: {
    border: "border-l-[#C77D0A]",
    pill: "bg-[#FDF1D3] text-[#6B3F00] border-[#F6D58E]",
  },
  missing: {
    border: "border-l-[#8C96A3]",
    pill: "bg-[#ECEFE9] text-[#374151] border-[#DCE0DB]",
  },
  excluded: {
    border: "border-l-[#B42334]",
    pill: "bg-[#FDE8EB] text-[#7D1824] border-[#F7C3CB]",
  },
  future: {
    border: "border-l-[#1D5D8F]",
    pill: "bg-[#E6F1FA] text-[#174A73] border-[#C2DCF2]",
  },
};

function formatOwner(owner: string): string {
  if (owner === "tbd") return "TBD";
  return owner.charAt(0).toUpperCase() + owner.slice(1);
}

export function BriefAuditView({
  brief,
  feasibility,
  selectedItemId,
  selectedConflictId,
  onSelectItem,
  onSelectConflict,
  onUpdateBrief,
  onLockVersion1,
}: Props) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showGuardrailDiff, setShowGuardrailDiff] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [newItemStatus, setNewItemStatus] = useState<RequirementStatus>("unclear");
  const [replyDraft, setReplyDraft] = useState("");
  const [replyProposals, setReplyProposals] = useState<ReplyProposal[]>([]);
  const [approvalQuote, setApprovalQuote] = useState("");
  const [filterStatus, setFilterStatus] = useState<RequirementStatus | "all">("all");

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore in restricted environments
    }
  };

  const updateItem = (id: string, patch: Partial<BriefItem>) => {
    const items = brief.items.map((item) => {
      if (item.id !== id) return item;
      const next = { ...item, ...patch };
      if (next.status !== "confirmed") next.humanApproved = false;
      return next;
    });
    onUpdateBrief({ ...brief, items });
  };

  const deleteItem = (id: string) => {
    onUpdateBrief({ ...brief, items: brief.items.filter((i) => i.id !== id) });
    if (selectedItemId === id) onSelectItem(null);
  };

  const addManualItem = () => {
    if (!newItemTitle.trim()) return;
    const item: BriefItem = {
      id: `manual-${Date.now()}`,
      title: newItemTitle.trim(),
      detail: "Added manually by reviewer.",
      category: "deliverable",
      status: newItemStatus,
      owner: "freelancer",
      sourceQuote: null,
      spanStart: null,
      spanEnd: null,
      sourceVersion: brief.clientReplyLog.length + 1,
      intent: newItemStatus === "excluded" ? "excluded" : "mandatory",
      commitment:
        newItemStatus === "excluded"
          ? "excluded_by_client"
          : newItemStatus === "confirmed"
            ? "client_committed"
            : "unverified",
      authorityLevel: "unspecified",
      humanApproved: newItemStatus === "confirmed",
      conflictIds: [],
      dependencies: [],
      supersededBy: null,
      resolutionHistory: [
        {
          timestamp: new Date().toISOString(),
          action: "Added manually",
          source: "manual_edit",
          note: newItemTitle.trim(),
        },
      ],
      guardrailReason:
        newItemStatus === "confirmed"
          ? null
          : "Manual item — confirm with client before locking.",
      smells: [],
      phase: null,
      minHours: null,
      maxHours: null,
    };
    onUpdateBrief({ ...brief, items: [item, ...brief.items] });
    setNewItemTitle("");
  };

  const updateConflict = (id: string, patch: Partial<ConflictItem>) => {
    onUpdateBrief({
      ...brief,
      conflicts: brief.conflicts.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const updateQuestion = (id: string, patch: Partial<ClarificationQuestion>) => {
    onUpdateBrief({
      ...brief,
      questions: brief.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    });
  };

  const reviewClientReply = () => {
    const trimmed = replyDraft.trim();
    if (!trimmed) return;
    const localProposals = generateReplyProposals(brief, trimmed);
    if (localProposals.length === 0) {
      // No structured changes detected -> still log reply honestly
      const entry = {
        id: `reply-${Date.now()}`,
        timestamp: new Date().toISOString(),
        rawReply: trimmed,
        notes: "No mappable brief updates detected — review and clarify manually.",
        applied: false,
        changesAppliedCount: 0,
      };
      onUpdateBrief({ ...brief, clientReplyLog: [entry, ...brief.clientReplyLog] });
      setReplyDraft("");
      return;
    }
    setReplyProposals(localProposals);

    // Sync with server reconciliation endpoint in background without blocking instant UI response
    void fetch("/api/reconcile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ brief, clientReply: trimmed }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { proposals?: ReplyProposal[] } | null) => {
        if (data && Array.isArray(data.proposals) && data.proposals.length > localProposals.length) {
          setReplyProposals(data.proposals);
        }
      })
      .catch(() => {
        // local proposals already active
      });
  };

  const applyReviewedReply = () => {
    if (!replyDraft.trim()) return;
    const reconciled = applyReplyProposals(brief, replyDraft.trim(), replyProposals);
    onUpdateBrief(reconciled);
    setReplyDraft("");
    setReplyProposals([]);
  };

  const { verifiedQuotesCount, approvedChecklist, openConflictsCount, visibleItems, lockGate } = useMemo(() => {
    let verified = 0;
    const approved: BriefItem[] = [];
    const filtered: BriefItem[] = [];
    for (const item of brief.items) {
      if (item.spanStart !== null) verified += 1;
      if (isCommitmentEligible(item, brief.conflicts)) approved.push(item);
      if (filterStatus === "all" || item.status === filterStatus) filtered.push(item);
    }
    const openConflicts = brief.conflicts.reduce((acc, c) => acc + (c.resolved ? 0 : 1), 0);
    const gate = canLockVersion1(brief.items, brief.conflicts);
    return {
      verifiedQuotesCount: verified,
      approvedChecklist: approved,
      openConflictsCount: openConflicts,
      visibleItems: filtered,
      lockGate: gate,
    };
  }, [brief.items, brief.conflicts, filterStatus]);

  return (
    <div className="divide-y divide-[#DCE0DB]">
      {/* Ledger Header + Scope Clarity + Inline Verification Summary */}
      <section className="pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <input
            id="project-title-input"
            name="projectTitle"
            autoComplete="off"
            value={brief.projectTitle}
            onChange={(e) => onUpdateBrief({ ...brief, projectTitle: e.target.value })}
            aria-label="Project title"
            className="min-h-11 min-w-0 flex-1 bg-transparent font-serif text-2xl font-medium tracking-tight text-[#14191F] focus:outline-none focus:underline"
          />
          <button
            type="button"
            aria-expanded={showGuardrailDiff}
            onClick={() => setShowGuardrailDiff((v) => !v)}
            className="min-h-11 rounded-md px-3 py-2 text-xs font-medium text-[#55606E] underline decoration-[#DCE0DB] underline-offset-4 transition-colors hover:bg-[#F5F6F4] hover:text-[#14191F] hover:decoration-[#14191F]"
          >
            {brief.guardrails.length > 0
              ? showGuardrailDiff
                ? "Hide guardrail log"
                : `${brief.guardrails.length} guardrail override${brief.guardrails.length === 1 ? "" : "s"}`
              : "0 guardrail overrides"}
          </button>
        </div>

        <p className="mt-1.5 max-w-[68ch] text-xs leading-relaxed text-[#55606E]">
          <span className="tabular-nums font-semibold text-[#14191F]">{verifiedQuotesCount}</span> verified quotes,{" "}
          <span className="tabular-nums font-semibold text-[#0B6B5F]">{approvedChecklist.length}</span> checklist-ready,{" "}
          <span className={`tabular-nums font-semibold ${openConflictsCount > 0 ? "text-[#B42334]" : "text-[#14191F]"}`}>
            {openConflictsCount}
          </span>{" "}
          open conflicts. Only source-verified, client-committed, approved items copy into the checklist.
        </p>

        {showGuardrailDiff ? (
          <div className="mt-4 border-l-2 border-[#C77D0A] bg-[#FDF8EC] px-4 py-3 text-xs text-[#5C3400]">
            <div className="font-semibold">Verification guardrail log</div>
            {brief.guardrails.length === 0 ? (
              <p className="mt-1">Every extracted item passed source-offset, negation, and commitment checks.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {brief.guardrails.map((g) => (
                  <li key={g.id}>
                    <span className="font-semibold text-[#14191F]">{g.itemTitle}:</span>{" "}
                    {g.rawStatus} changed to <span className="font-semibold">{g.verifiedStatus}</span> ({g.rule} — {g.explanation})
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        <div className="mt-5">
          <ScopeClarityBar
            items={brief.items}
            activeFilter={filterStatus}
            onSelectFilter={setFilterStatus}
          />
        </div>

        {/* Copy Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5" aria-live="polite">
          <button
            type="button"
            onClick={() => copyText("checklist", formatConfirmedChecklist(brief))}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[#0B6B5F] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#08544B]"
          >
            {copiedKey === "checklist" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedKey === "checklist" ? "Copied checklist" : `Copy checklist (${approvedChecklist.length})`}
          </button>
          <button
            type="button"
            onClick={() => copyText("brief", formatEditableBrief(brief))}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[#14191F] bg-white px-3.5 py-2 text-xs font-semibold text-[#14191F] transition-colors hover:bg-[#14191F] hover:text-white"
          >
            {copiedKey === "brief" ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedKey === "brief" ? "Copied brief" : "Copy brief"}
          </button>
          <button
            type="button"
            onClick={() => copyText("questions", formatClientQuestionsMessage(brief, feasibility))}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[#DCE0DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#14191F] transition-colors hover:border-[#9CA3AF] hover:bg-[#F5F6F4]"
          >
            {copiedKey === "questions" ? <Check className="h-3.5 w-3.5 text-[#0B6B5F]" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedKey === "questions" ? "Copied client questions" : "Copy client questions"}
          </button>
        </div>
      </section>

      {/* Dual-Quote Conflicts (Only When Present) */}
      {brief.conflicts.length > 0 ? (
        <section className="py-6">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h3 className="font-serif text-lg font-medium text-[#7D1824]">
              Conflicting statements ({openConflictsCount} unresolved)
            </h3>
          </div>
          <div className="space-y-3">
            {brief.conflicts.map((c) => {
              const isSelected = selectedConflictId === c.id;
              return (
                <article
                  key={c.id}
                  className={`border-l-2 border-[#B42334] bg-[#FEF6F7] px-4 py-3.5 text-xs transition-colors ${
                    isSelected ? "ring-1 ring-[#B42334]" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[#14191F]">{c.title}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectItem(null);
                          onSelectConflict(isSelected ? null : c.id);
                        }}
                        className="min-h-11 rounded-md border border-[#F2B8C0] bg-white px-3 py-2 text-xs font-semibold text-[#7D1824] hover:bg-[#FDE8EB]"
                      >
                        {isSelected ? "Hide highlight" : "Highlight quotes"}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateConflict(c.id, { resolved: !c.resolved })}
                        className={`min-h-11 rounded-md px-3 py-2 text-xs font-semibold ${
                          c.resolved
                            ? "bg-[#E2F3EF] text-[#08443C]"
                            : "bg-[#B42334] text-white hover:bg-[#931B29]"
                        }`}
                      >
                        {c.resolved ? "Resolved" : "Mark resolved"}
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    <p className="bg-white/85 px-2.5 py-1.5 text-[#6E121D]">
                      <span className="font-semibold">Quote A:</span> “{c.quoteA}”
                    </p>
                    <p className="bg-white/85 px-2.5 py-1.5 text-[#6E121D]">
                      <span className="font-semibold">Quote B:</span> “{c.quoteB}”
                    </p>
                  </div>
                  <p className="mt-2 text-[#374151]">
                    <span className="font-semibold text-[#14191F]">Ask client:</span> {c.question}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Requirements Sign-Off Ledger */}
      <section className="py-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-lg font-medium text-[#14191F]">
            Requirements ledger
          </h3>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <label htmlFor="new-requirement-title" className="sr-only">
              Add manual requirement or exclusion
            </label>
            <input
              id="new-requirement-title"
              name="newRequirementTitle"
              autoComplete="off"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addManualItem()}
              placeholder="Add requirement or exclusion…"
              className="min-h-11 min-w-0 flex-1 rounded-md border border-[#DCE0DB] bg-[#F5F6F4] px-3 py-2 text-xs text-[#14191F] focus:border-[#0B6B5F] focus:bg-white sm:w-52 sm:flex-none"
            />
            <select
              value={newItemStatus}
              onChange={(e) => setNewItemStatus(e.target.value as RequirementStatus)}
              aria-label="New item status"
              className="min-h-11 rounded-md border border-[#DCE0DB] bg-white px-3 py-2 text-xs text-[#14191F]"
            >
              <option value="unclear">Unclear</option>
              <option value="confirmed">Confirmed</option>
              <option value="missing">Missing</option>
              <option value="excluded">Excluded</option>
              <option value="future">Future</option>
            </select>
            <button
              type="button"
              onClick={addManualItem}
              className="inline-flex min-h-11 items-center gap-1 rounded-md border border-[#DCE0DB] bg-white px-3.5 py-2 text-xs font-semibold text-[#14191F] hover:bg-[#F5F6F4]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add
            </button>
          </div>
        </div>

        <div className="divide-y divide-[#ECEFE9] border-y border-[#DCE0DB]">
          {visibleItems.map((item) => {
            const st = STATUS_STYLE[item.status];
            const isSelected = selectedItemId === item.id;
            return (
              <article
                key={item.id}
                className={`border-l-2 py-4 pl-4 pr-2 transition-colors ${st.border} ${
                  isSelected ? "bg-[#F2F7F6]" : "bg-white hover:bg-[#FAFBF9]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateItem(item.id, { status: e.target.value as RequirementStatus })
                      }
                      aria-label={`Status for ${item.title}`}
                      className={`min-h-11 rounded-md border px-2.5 py-2 text-xs font-semibold ${st.pill}`}
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="unclear">Unclear</option>
                      <option value="missing">Missing</option>
                      <option value="excluded">Excluded</option>
                      <option value="future">Future</option>
                    </select>

                    <input
                      value={item.title}
                      aria-label={`Title for ${item.title}`}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      className="min-h-11 min-w-0 flex-1 bg-transparent text-sm font-semibold text-[#14191F] focus:outline-none focus:underline"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    {item.status === "confirmed" ? (
                      (() => {
                        const elig = evaluateItemEligibility(
                          { ...item, humanApproved: true },
                          brief.conflicts
                        );
                        return elig.eligible ? (
                          <label className="inline-flex min-h-11 items-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[#08443C] hover:bg-[#E2F3EF]/60">
                            <input
                              type="checkbox"
                              checked={item.humanApproved}
                              onChange={(e) =>
                                updateItem(item.id, { humanApproved: e.target.checked })
                              }
                              className="h-4 w-4 accent-[#0B6B5F]"
                            />
                            In checklist
                          </label>
                        ) : (
                          <span
                            title={elig.reasons.join(" ")}
                            className="rounded bg-[#FDE8EB] px-2 py-1 text-[11px] font-semibold text-[#7D1824]"
                          >
                            Blocked
                          </span>
                        );
                      })()
                    ) : null}
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[#55606E] hover:bg-[#FDE8EB] hover:text-[#B42334]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <textarea
                  value={item.detail}
                  rows={2}
                  aria-label={`Details for ${item.title}`}
                  onChange={(e) => updateItem(item.id, { detail: e.target.value })}
                  className="mt-1.5 w-full resize-y bg-transparent text-xs leading-relaxed text-[#55606E] focus:outline-none"
                />

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#55606E]">
                  {item.sourceQuote ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConflict(null);
                        onSelectItem(isSelected ? null : item.id);
                      }}
                      className={`min-h-11 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
                        isSelected
                          ? "bg-[#0B6B5F] text-white"
                          : "bg-[#F5F6F4] text-[#14191F] hover:bg-[#E2F3EF]"
                      }`}
                    >
                      Source: <span className="italic">“{item.sourceQuote}”</span>
                    </button>
                  ) : (
                    <span className="text-[11px]">No supporting text in message</span>
                  )}
                  <span className="text-[11px]">Owner: {formatOwner(item.owner)}</span>
                  {item.commitment === "unreviewed_draft" ? (
                    <span className="text-[11px] font-semibold text-[#9A5B00]">Unreviewed AI draft</span>
                  ) : null}
                  {item.guardrailReason ? (
                    <span className="text-[11px] text-[#9A5B00]">{item.guardrailReason}</span>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Prioritised Questions */}
      <section className="py-6">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <h3 className="font-serif text-lg font-medium text-[#14191F]">
            Questions in decision order
          </h3>
          <span className="tabular-nums text-xs text-[#55606E]">
            {brief.questions.filter((q) => !q.answered).length} open
          </span>
        </div>
        <ol className="divide-y divide-[#ECEFE9]">
          {brief.questions.map((q, idx) => (
            <li key={q.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs sm:flex-nowrap">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="tabular-nums mt-0.5 font-semibold text-[#55606E]">{idx + 1}.</span>
                <div className="min-w-0">
                  <p className={`max-w-[66ch] text-[13px] font-medium leading-relaxed ${q.answered ? "text-[#55606E] line-through" : "text-[#14191F]"}`}>
                    {q.question}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#55606E]">
                    {q.priority} — {q.reason}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateQuestion(q.id, { answered: !q.answered })}
                className={`min-h-11 shrink-0 rounded-md border px-3 py-2 text-xs font-semibold transition-colors ${
                  q.answered
                    ? "border-[#BFE6DE] bg-[#E2F3EF] text-[#08443C]"
                    : "border-[#DCE0DB] bg-white text-[#374151] hover:bg-[#F5F6F4]"
                }`}
              >
                {q.answered ? "Answered" : "Mark answered"}
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* Reply Log & Local Baseline Lock (Aligned CTAs) */}
      <section className="grid gap-8 pt-6 md:grid-cols-2">
        <div className="flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-lg font-medium text-[#14191F]">Client reply review</h3>
            <p className="mt-1 text-xs leading-relaxed text-[#55606E]">
              Paste a reply to log the client’s words while you update items above individually.
            </p>
            <label htmlFor="client-reply-input" className="mt-3 block text-xs font-medium text-[#14191F]">
              Client reply text
            </label>
            <textarea
              id="client-reply-input"
              name="clientReply"
              autoComplete="off"
              value={replyDraft}
              onChange={(e) => setReplyDraft(e.target.value)}
              rows={3}
              placeholder='e.g. "Staff approve requests. No deposits for launch. Launch 20 Jan."'
              className="mt-1.5 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] p-2.5 text-xs text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
            />
          </div>
          <div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={reviewClientReply}
                className="min-h-11 rounded-md bg-[#14191F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2A333E]"
              >
                Reconcile reply
              </button>
              {replyProposals.length > 0 ? (
                <button
                  type="button"
                  onClick={applyReviewedReply}
                  className="min-h-11 rounded-md bg-[#0B6B5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08544B]"
                >
                  Apply {replyProposals.filter((p) => p.accepted).length} update(s)
                </button>
              ) : null}
            </div>

            {replyProposals.length > 0 ? (
              <div className="mt-3 space-y-2 border-l-2 border-[#0B6B5F] bg-[#F2F7F6] p-3 text-xs">
                <div className="font-semibold text-[#08443C]">
                  Proposed updates from client reply (review before applying):
                </div>
                {replyProposals.map((p) => (
                  <label key={p.id} className="flex items-start gap-2 text-[#14191F]">
                    <input
                      type="checkbox"
                      checked={p.accepted}
                      onChange={(e) =>
                        setReplyProposals((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, accepted: e.target.checked } : x
                          )
                        )
                      }
                      className="mt-0.5 h-4 w-4 accent-[#0B6B5F]"
                    />
                    <span>
                      <span className="font-medium">{p.label}</span>{" "}
                      <span className="text-[#55606E]">(“{p.evidenceQuote}”)</span>
                    </span>
                  </label>
                ))}
              </div>
            ) : null}

            {brief.clientReplyLog.length > 0 ? (
              <div className="mt-3 space-y-2 border-t border-[#ECEFE9] pt-3">
                {brief.clientReplyLog.map((r) => (
                  <div key={r.id} className="border-l-2 border-[#DCE0DB] pl-3 text-xs">
                    <p className="text-[#14191F]">“{r.rawReply}”</p>
                    <p className="mt-0.5 text-[11px] text-[#55606E]">{r.notes}</p>
                    <p className="tabular-nums mt-0.5 text-[11px] text-[#55606E]">
                      {new Date(r.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <h3 className="flex items-center gap-2 font-serif text-lg font-medium text-[#14191F]">
              <Lock className="h-4 w-4 text-[#0B6B5F]" aria-hidden="true" />
              Lock local version 1
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#55606E]">
              Record client approval wording separately from the local lock so later changes compare against v1.
            </p>
            <label htmlFor="approval-quote-input" className="mt-3 block text-xs font-medium text-[#14191F]">
              Client approval wording
            </label>
            <textarea
              id="approval-quote-input"
              name="clientApprovalQuote"
              autoComplete="off"
              value={approvalQuote}
              onChange={(e) => setApprovalQuote(e.target.value)}
              rows={3}
              placeholder='Client approval words, e.g. "Approved — proceed with v1 scope for ₹15,000."'
              className="mt-1.5 w-full rounded-md border border-[#DCE0DB] bg-[#F5F6F4] p-2.5 text-xs text-[#14191F] focus:border-[#0B6B5F] focus:bg-white"
            />
          </div>
          <div>
            <button
              type="button"
              onClick={() => onLockVersion1(approvalQuote)}
              disabled={!lockGate.allowed}
              className="mt-3 min-h-11 rounded-md bg-[#0B6B5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08544B] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {brief.lockedVersion
                ? "Update version 1 lock"
                : `Lock version 1 (${approvedChecklist.length} confirmed)`}
            </button>
            {!lockGate.allowed && lockGate.reason ? (
              <p role="alert" className="mt-2 text-xs font-medium text-[#B42334]">
                {lockGate.reason}
              </p>
            ) : null}
            {brief.lockedVersion ? (
              <div className="mt-3 border-l-2 border-[#0B6B5F] bg-[#F2F7F6] px-3 py-2 text-xs text-[#08443C]">
                <p className="font-semibold">
                  Version {brief.lockedVersion.version} locked ({brief.lockedVersion.fingerprint})
                </p>
                <p className="tabular-nums mt-0.5 text-[11px]">
                  {brief.lockedVersion.confirmedItems.length} confirmed,{" "}
                  {brief.lockedVersion.exclusions.length} exclusions, saved{" "}
                  {new Date(brief.lockedVersion.lockedAt).toLocaleString()}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
