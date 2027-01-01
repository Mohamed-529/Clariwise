"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { describeTerms } from "@/lib/terms";
import dynamic from "next/dynamic";
import { Eye, Lock, Trash2, ArrowRight, ArrowDown, MessageSquareText, Feather, LoaderCircle, FileCheck2, ChartNoAxesCombined, ArrowUp } from "lucide-react";
import type { BriefAnalysis, FreelancerParams } from "@/lib/types";
import { DEMO_PRESETS } from "@/lib/presets";
import { redactForAi } from "@/lib/redact";
import { runDeterministicOfflineAnalysis } from "@/lib/deterministic";
import { evaluateCommitmentReadiness } from "@/lib/commitment";
import { canLockVersion1 } from "@/lib/eligibility";
import {
  computeFingerprint,
  deleteAllLocalBriefs,
  loadAllBriefsLocalSafe,
  saveBriefLocal,
} from "@/lib/storage";
import { HighlightedSource } from "@/components/HighlightedSource";
import { BriefAuditView } from "@/components/BriefAuditView";

const ScopeChangesView = dynamic(
  () => import("@/components/ScopeChangesView").then((m) => m.ScopeChangesView),
  {
    ssr: false,
    loading: () => (
      <div className="py-8 text-xs text-[#55606E]" role="status" aria-live="polite">
        Loading feasibility calculator…
      </div>
    ),
  }
);

const SYNC_CHANNEL_NAME = "clariwise_sync_v1";

export default function HomePage() {
  const [inputText, setInputText] = useState(DEMO_PRESETS[0].message);
  const [inputError, setInputError] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string | null>(DEMO_PRESETS[0].id);
  const [useAi, setUseAi] = useState(true);
  const [showRedactionPreview, setShowRedactionPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState<"review" | "changes">("review");
  const [confirmClearLocal, setConfirmClearLocal] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightKeyRef = useRef<string | null>(null);
  const requestSeqRef = useRef(0);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const [brief, setBrief] = useState<BriefAnalysis>(() =>
    runDeterministicOfflineAnalysis(
      DEMO_PRESETS[0].message,
      "Sample review · Restaurant launch"
    )
  );
  const [savedBriefs, setSavedBriefs] = useState<BriefAnalysis[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedConflictId, setSelectedConflictId] = useState<string | null>(null);

  const [params, setParams] = useState<FreelancerParams>({
    hourlyRate: 500,
    hoursPerDay: 8,
    availableDays: null,
    clientBudget: null,
  });

  const redaction = useMemo(() => redactForAi(inputText), [inputText]);

  const syncFromStorage = useCallback(() => {
    loadAllBriefsLocalSafe()
      .then((res) => {
        setSavedBriefs(res.briefs);
        setStorageWarning(res.warning);
        if (res.briefs.length > 0) {
          const latest = res.briefs[0];
          setBrief(latest);
          setInputText(latest.originalText);
          setActivePresetId(null);
          setParams((p) => ({
            ...p,
            hourlyRate: latest.lockedVersion?.hourlyRate || p.hourlyRate,
            availableDays: latest.lockedVersion?.statedWorkingDays ?? latest.statedWorkingDays,
            clientBudget: latest.statedBudgetInr ?? latest.lockedVersion?.statedBudgetInr ?? null,
          }));
        }
      })
      .catch(() => {
        setStorageWarning("Browser storage could not be read; edits are in memory only.");
      });
  }, []);

  const notifyOtherTabs = useCallback(() => {
    try {
      channelRef.current?.postMessage({ type: "briefs_updated" });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const syncViewFromUrl = () => {
      const urlView = new URLSearchParams(window.location.search).get("view");
      setActiveView(urlView === "changes" ? "changes" : "review");
    };
    syncViewFromUrl();
    window.addEventListener("popstate", syncViewFromUrl);

    syncFromStorage();

    if (typeof BroadcastChannel !== "undefined") {
      try {
        const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
        ch.onmessage = () => syncFromStorage();
        channelRef.current = ch;
      } catch {
        // ignore
      }
    }

    return () => {
      window.removeEventListener("popstate", syncViewFromUrl);
      abortRef.current?.abort();
      channelRef.current?.close();
    };
  }, [syncFromStorage]);

  const switchView = useCallback((nextView: "review" | "changes") => {
    setActiveView((prev) => {
      if (prev === nextView) return prev;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("view", nextView);
        window.history.pushState({ view: nextView }, "", url.toString());
      } catch {
        // ignore
      }
      return nextView;
    });
  }, []);

  const openQuestions = brief.questions.filter(q => !q.answered).length;
  const conflicts = brief.conflicts.filter(c => !c.resolved).length;
  const draftChanged = inputText.trim() !== brief.originalText.trim();
  const showSection = (id: string) => {
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  };

  const feasibility = useMemo(
    () => evaluateCommitmentReadiness(brief.items, brief.conflicts, params),
    [brief.items, brief.conflicts, params]
  );

  const persistBrief = useCallback(
    (next: BriefAnalysis) => {
      saveBriefLocal(next)
        .then((res) => {
          if (res.warning) setStorageWarning(res.warning);
          return loadAllBriefsLocalSafe().then((loaded) => {
            setSavedBriefs(loaded.briefs);
            if (loaded.warning) setStorageWarning(loaded.warning);
            notifyOtherTabs();
          });
        })
        .catch(() => {
          setStorageWarning("Unable to persist locally. Copy your brief before leaving.");
        });
    },
    [notifyOtherTabs]
  );

  const handleAnalyze = useCallback(
    async (textOverride?: string) => {
      const source = (textOverride ?? inputText).trim();
      if (source.length < 5) {
        setInputError("Paste at least 5 characters of a client message to review.");
        textareaRef.current?.focus();
        return;
      }

      const requestKey = `${useAi ? "ai" : "offline"}::${source}`;
      // Genuine duplicate-request prevention: ignore rapid duplicate clicks while same request is in flight
      if (inFlightKeyRef.current === requestKey) {
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      inFlightKeyRef.current = requestKey;
      const seq = ++requestSeqRef.current;

      setInputError(null);
      setLoading(true);
      setSelectedItemId(null);
      setSelectedConflictId(null);

      try {
        const red = redactForAi(source);
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            originalText: source,
            aiInputText: red.redactedText,
            useAi,
          }),
        });
        if (seq !== requestSeqRef.current || controller.signal.aborted) return;
        if (res.status === 400) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          setInputError(
            errBody.error || "Message must be between 5 and 15,000 characters."
          );
          textareaRef.current?.focus();
          return;
        }
        if (res.status === 429) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          setInputError(errBody.error || "Too many requests. Wait briefly and try again.");
          return;
        }
        if (res.status === 413) {
          setInputError("Message exceeds the 32 KB server limit. Shorten the pasted text.");
          textareaRef.current?.focus();
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const data = (await res.json()) as { analysis: BriefAnalysis };
        if (seq !== requestSeqRef.current) return;

        setBrief(data.analysis);
        setParams((p) => ({
          ...p,
          availableDays: data.analysis.statedWorkingDays,
          clientBudget: data.analysis.statedBudgetInr,
        }));
        persistBrief(data.analysis);
        showSection("main-workbench");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (seq !== requestSeqRef.current) return;
        const offline = runDeterministicOfflineAnalysis(
          source,
          "API unavailable — running in local deterministic review mode."
        );
        setBrief(offline);
        setParams((p) => ({
          ...p,
          availableDays: offline.statedWorkingDays,
          clientBudget: offline.statedBudgetInr,
        }));
        persistBrief(offline);
        showSection("main-workbench");
      } finally {
        if (seq === requestSeqRef.current) {
          inFlightKeyRef.current = null;
          setLoading(false);
        }
      }
    },
    [inputText, useAi, persistBrief]
  );

  const handleUpdateBrief = useCallback(
    (updated: BriefAnalysis) => {
      const stamped: BriefAnalysis = { ...updated, createdAt: new Date().toISOString() };
      setBrief(stamped);
      setParams((p) => ({
        ...p,
        clientBudget: updated.statedBudgetInr ?? p.clientBudget,
        availableDays: updated.statedWorkingDays ?? p.availableDays,
      }));
      persistBrief(stamped);
    },
    [persistBrief]
  );

  const handleLockVersion1 = useCallback(
    async (clientApprovalQuote: string) => {
      const gate = canLockVersion1(brief.items, brief.conflicts);
      if (!gate.allowed) return;
      const confirmedItems = gate.eligibleItems;
      const exclusions = brief.items.filter((i) => i.status === "excluded");
      const payload = JSON.stringify({
        confirmed: confirmedItems.map((i) => i.title),
        exclusions: exclusions.map((i) => i.title),
        quote: clientApprovalQuote,
      });
      const fingerprint = await computeFingerprint(payload);
      const updated: BriefAnalysis = {
        ...brief,
        lockedVersion: {
          version: 1,
          lockedAt: new Date().toISOString(),
          fingerprint,
          clientApprovalQuote: clientApprovalQuote.trim() || "Recorded locally by freelancer.",
          confirmedItems,
          exclusions,
          statedBudgetInr: params.clientBudget,
          statedWorkingDays: params.availableDays,
          hourlyRate: params.hourlyRate ?? 0,
        },
      };
      handleUpdateBrief(updated);
    },
    [brief, params.clientBudget, params.availableDays, params.hourlyRate, handleUpdateBrief]
  );

  const handleUpdateItemHours = useCallback(
    (id: string, minHours: number | null, maxHours: number | null) => {
      setBrief((prev) => {
        const next: BriefAnalysis = {
          ...prev,
          createdAt: new Date().toISOString(),
          items: prev.items.map((item) =>
            item.id === id ? { ...item, minHours, maxHours } : item
          ),
        };
        persistBrief(next);
        return next;
      });
    },
    [persistBrief]
  );

  const handleSelectSourceItem = useCallback((id: string) => {
    setSelectedConflictId(null);
    setSelectedItemId(id);
  }, []);

  const handleDeleteLocalData = useCallback(async () => {
    await deleteAllLocalBriefs().catch(() => {});
    setSavedBriefs([]);
    setConfirmClearLocal(false);
    setStorageWarning(null);
    const reset = runDeterministicOfflineAnalysis(
      DEMO_PRESETS[0].message,
      "Local history cleared. Showing the restaurant sample."
    );
    setBrief(reset);
    setInputText(DEMO_PRESETS[0].message);
    setActivePresetId(DEMO_PRESETS[0].id);
    notifyOtherTabs();
  }, [notifyOtherTabs]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F6F4] text-[#14191F]">
      <a
        href="#main-workbench"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[#14191F] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main workbench
      </a>

      {/* Compact Editorial Masthead (<= 96px on 320-430px, 56px single-row on >=768px) */}
      <header className="sticky top-0 z-30 border-b border-[#DCE0DB] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col px-4 sm:px-6 md:flex-row md:items-center md:justify-between md:gap-4">
          {/* Row 1 on mobile: Brand + compact local controls (44px) */}
          <div className="flex h-11 items-center justify-between gap-2 md:h-14">
            <div className="flex min-w-0 items-center gap-2">
              <Feather className="brand-pen" aria-hidden="true" />
              <h1 translate="no" className="font-serif text-xl font-semibold tracking-tight text-[#14191F]">
                ClariWise
              </h1>

            </div>

            <div className="flex items-center gap-2 text-xs md:hidden">
              {brief.lockedVersion ? (
                <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-[#0B6B5F]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  v1
                </span>
              ) : null}
              {savedBriefs.length > 0 ? (
                confirmClearLocal ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleDeleteLocalData}
                      className="min-h-11 px-1.5 font-semibold text-[#B42334] underline"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearLocal(false)}
                      className="min-h-11 px-1.5 text-[#55606E]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearLocal(true)}
                    aria-label={`Clear ${savedBriefs.length} local briefs`}
                    className="inline-flex min-h-11 items-center gap-1 px-2 text-[#55606E] hover:text-[#B42334]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span className="tabular-nums">{savedBriefs.length}</span>
                  </button>
                )
              ) : null}
            </div>
          </div>

          {/* Row 2 on mobile / Center on desktop: WAI-ARIA Tabs (44px) */}
          <div
            role="tablist"
            aria-label="Workspace views"
            className="flex h-11 items-center gap-5 border-t border-[#ECEFE9] text-sm md:h-14 md:gap-6 md:border-t-0"
          >
            <button
              type="button"
              role="tab"
              id="tab-review"
              aria-selected={activeView === "review"}
              aria-controls="panel-workbench"
              onClick={() => { switchView("review"); showSection("main-workbench"); }}
              className={`min-h-11 border-b-2 px-1 py-2 font-medium transition-colors ${
                activeView === "review"
                  ? "border-[#0B6B5F] text-[#14191F]"
                  : "border-transparent text-[#55606E] hover:text-[#14191F]"
              }`}
            >
              <FileCheck2 size={16} aria-hidden="true" />Brief review
            </button>
            <button
              type="button"
              role="tab"
              id="tab-changes"
              aria-selected={activeView === "changes"}
              aria-controls="panel-workbench"
              onClick={() => { switchView("changes"); showSection("main-workbench"); }}
              className={`min-h-11 border-b-2 px-1 py-2 font-medium transition-colors ${
                activeView === "changes"
                  ? "border-[#0B6B5F] text-[#14191F]"
                  : "border-transparent text-[#55606E] hover:text-[#14191F]"
              }`}
            >
              <ChartNoAxesCombined size={16} aria-hidden="true" />Feasibility &amp; changes
            </button>
          </div>

          {/* Desktop Right Controls */}
          <div className="hidden items-center gap-3 text-xs md:flex">
            {brief.lockedVersion ? (
              <span className="inline-flex items-center gap-1 whitespace-nowrap font-medium text-[#0B6B5F]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                v1 locked
              </span>
            ) : null}

            {savedBriefs.length > 0 ? (
              confirmClearLocal ? (
                <div className="inline-flex items-center gap-2 rounded-md border border-[#F2B8C0] bg-[#FEF6F7] px-2.5">
                  <button
                    type="button"
                    onClick={handleDeleteLocalData}
                    className="min-h-11 font-semibold text-[#B42334] hover:underline"
                  >
                    Confirm delete ({savedBriefs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearLocal(false)}
                    className="min-h-11 text-[#55606E] hover:text-[#14191F]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearLocal(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-[#55606E] hover:bg-[#FEF6F7] hover:text-[#B42334]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear local ({savedBriefs.length})
                </button>
              )
            ) : null}
          </div>
        </div>
      </header>

      {storageWarning ? (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-[#F6D58E] bg-[#FDF8EC] px-4 py-2 text-xs text-[#5C3400] sm:px-6"
        >
          <div className="mx-auto max-w-7xl">{storageWarning}</div>
        </div>
      ) : null}

      <section aria-label="Client message input" className="intake" id="intake">
        <div className="desk">
          <div className="pitch">
            <h2>From client chat <br />to a <span>clear brief.
              <svg viewBox="0 0 240 16" aria-hidden="true"><path d="M3 12 Q85 -1 233 6 Q125 4 64 14" /></svg>
            </span></h2>
            <p>Check what’s agreed, spot missing details and get the right questions to ask before you quote.</p>
          </div>
          <form className="composer" noValidate onSubmit={e => { e.preventDefault(); handleAnalyze(); }}>
            <div className="composer-title">
              <label htmlFor="client-message-input"><MessageSquareText size={17} aria-hidden="true" />Client project request</label>
              <button type="button" disabled={loading || !inputText} onClick={() => {
                setInputText(""); setActivePresetId(null); setInputError(null); textareaRef.current?.focus();
              }}>Clear text</button>
            </div>
            <textarea ref={textareaRef} id="client-message-input" name="clientMessage" autoComplete="off"
              value={inputText} rows={3} readOnly={loading}
              onChange={e => { setActivePresetId(null); setInputText(e.target.value); setInputError(null); }}
              placeholder="Paste a client’s chat message, email or draft here…"
              aria-invalid={inputError !== null} aria-describedby={inputError ? "client-message-error" : undefined} />
            <div className="tools">
              <label className="inline-flex min-h-11 items-center gap-2 px-1 font-medium text-[#14191F]">
                <input
                  type="checkbox"
                  name="useAi"
                  checked={useAi}
                  onChange={(e) => setUseAi(e.target.checked)}
                  className="h-4 w-4 accent-[#0B6B5F]"
                />
                Gemini assist
              </label>
              <button
                type="button"
                aria-expanded={showRedactionPreview}
                onClick={() => setShowRedactionPreview((v) => !v)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 py-2 hover:bg-white hover:text-[#14191F]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                Preview redactions ({redaction.redactionsCount})
              </button>

              <button type="submit" disabled={loading}>
                {loading ? <>Reviewing… <LoaderCircle className="animate-spin" aria-hidden="true" size={17}/></> :
                  <>Review brief <ArrowRight size={17} aria-hidden="true"/></>}
              </button>
            </div>
          {inputError ? (
            <p
              id="client-message-error"
              role="alert"
              className="mt-2 text-xs font-medium text-[#B42334]"
            >
              {inputError}
            </p>
          ) : null}

          {showRedactionPreview ? (
            <div className="mt-3 max-h-36 overflow-y-auto border-l-2 border-[#55606E] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#374151]">
              <span className="font-semibold text-[#14191F]">Text sent to optional AI:</span>{" "}
              {redaction.redactedText}
            </div>
          ) : null}


          </form>
          <div className="examples">
            <span>Try a sample</span>
              {DEMO_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id} disabled={loading}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setActivePresetId(preset.id);
                      setInputText(preset.message);
                      setInputError(null);
                      handleAnalyze(preset.message);
                    }}
                    className={`min-h-11 rounded-md border px-3 py-2 font-medium transition-colors ${
                      selected
                        ? "border-[#14191F] bg-[#14191F] text-white"
                        : "border-[#DCE0DB] bg-white text-[#374151] hover:border-[#9CA3AF]"
                    }`}
                  >
                    {preset.label.replace(/^B\d+\s*•\s*/, "")}
                  </button>
                );
              })}

          </div>
        </div>
      </section>

      {/* Unified Two-Column Proofreader's Workbench Sheet */}
      <main
        id="main-workbench" tabIndex={-1}
        className="mx-auto w-full max-w-7xl flex-1 bg-white shadow-[0_1px_0_#DCE0DB] lg:border-x lg:border-[#DCE0DB]"
      >
        <div className="guide">
          <div>
            <h2>{activeView === "changes" ? "Check the commitment" :
              conflicts ? "Resolve conflicting instructions" : openQuestions ? "Clarify the open questions" : "Review the scope"}</h2>
            <p role="status">{draftChanged ? "Showing the previous review. Select Review brief to update it." : [brief.mode==="offline_deterministic" && !/offline/i.test(brief.aiNotice??"") ? "Offline review" : "", brief.aiNotice, brief.terms && describeTerms(brief.terms)].filter(Boolean).join(" · ")}</p>
          </div>
          <nav aria-label="Jump to section">
            {activeView === "review" ? <>
              <a href="#ledger">Requirements <b>{brief.items.length}</b></a>
              <a href="#questions">Open questions <b>{openQuestions}</b></a>
              <a href="#reply">Reply &amp; lock <ArrowDown size={14} aria-hidden="true"/></a>
            </> : <a href="#changes">Compare changes <ArrowDown size={14} aria-hidden="true"/></a>}
            <button type="button" onClick={() => showSection("client-message-input")}><ArrowUp size={14} aria-hidden="true"/> Edit request</button>
          </nav>
        </div>
        <div className="grid lg:grid-cols-12">
          {/* Left Exhibit Column (Sticky cleanly below header) */}
          <aside className="min-w-0 border-b border-[#DCE0DB] p-5 sm:p-6 lg:sticky lg:top-20 lg:col-span-5 lg:self-start lg:border-b-0 lg:border-r lg:p-8">
            <HighlightedSource
              originalText={brief.originalText}
              items={brief.items}
              conflicts={brief.conflicts}
              selectedItemId={selectedItemId}
              selectedConflictId={selectedConflictId}
              onSelectItem={handleSelectSourceItem}
            />

            <div className="mt-8 border-t border-[#ECEFE9] pt-5 text-xs leading-relaxed text-[#55606E]">
              <h3 className="font-semibold text-[#14191F]">Before you commit</h3>
              <p className="mt-1">
                Confirm unclear details with your client. Check effort estimates yourself before agreeing to a price or deadline.
              </p>
            </div>
          </aside>

          {/* Right Sign-Off Ledger Column */}
          <div
            id="panel-workbench"
            role="tabpanel"
            aria-labelledby={activeView === "review" ? "tab-review" : "tab-changes"}
            className="min-w-0 p-5 sm:p-6 lg:col-span-7 lg:p-8"
          >
            {activeView === "review" ? (
              <BriefAuditView
                brief={brief}
                feasibility={feasibility}
                selectedItemId={selectedItemId}
                selectedConflictId={selectedConflictId}
                onSelectItem={setSelectedItemId}
                onSelectConflict={setSelectedConflictId}
                onUpdateBrief={handleUpdateBrief}
                onLockVersion1={handleLockVersion1}
              />
            ) : (
              <ScopeChangesView
                brief={brief}
                params={params}
                feasibility={feasibility}
                onUpdateParams={setParams}
                onUpdateItemHours={handleUpdateItemHours}
              />
            )}
          </div>
        </div>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#DCE0DB] bg-[#F5F6F4]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#55606E] sm:px-6">
          <span>
            <span translate="no">ClariWise</span> — CodeOfDuty Hackathon (Mohamed-529)
          </span>
          <span>Local IndexedDB storage, server-side API keys, zero message logging</span>
        </div>
      </footer>
    </div>
  );
}
