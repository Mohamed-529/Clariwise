# Phase 10: Final Three Selected Improvements — BriefReady (Project Brief Review)

**Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
**Selection Date:** 2026-12-27  
**Selection Basis:** Independent Judge Evaluation (`13_Independent_Judge_Evaluation.md`) synthesizing all 47 searched platforms, 25 hackathon projects (8 verified winners), 31 live commercial products, 10 source-audited GitHub repos, 15 academic papers/methods, and 45 real-world user discussions.

---

## Executive Selection Summary: Keep / Upgrade / Merge Decisions

Rather than blindly rubber-stamping the three initial proposals—or discarding strong ideas for novelty's sake—the independent judge evaluation (`13_Independent_Judge_Evaluation.md`) **kept the strategic backbone of Proposed A, B, and C while upgrading each slot with the highest-scoring deterministic and real-world research innovations (`IC-04`, `IC-05`, `IC-06`, `IC-09`, `IC-20`)** so all three form one **closed-loop, mathematically grounded, demo-proof system**:

| Slot | Final Selected Improvement | Decision vs. Original Proposal | Research Candidates Unified | Core Requirements Covered |
| :---: | :--- | :--- | :--- | :--- |
| **#1** | **Verifiable Evidence Traceability & Anti-Hallucination Grounding Gate** | **UPGRADED Proposed A** *(fused with #2 & #3 ranked research candidates)* | `IC-01` (Proposed A) + `IC-05` (Abstention State Machine) + `IC-04` (ISO 29148 Smell Scanner) + `IC-20` (Novelty Scanner) | R1, R3, R4, R5, R8 |
| **#2** | **Hybrid Dual-Quote Contradiction & Scope-Clash Detector** | **UPGRADED Proposed B** *(hardened via ALICE hybrid comparators + dual-quote gate)* | `IC-02` (Proposed B) + ALICE deterministic date/budget/numeric comparators + `IC-08` bloat-ratio signal | R4, R6, R7, R11 |
| **#3** | **Interactive Scope Resolution Loop with EVPI Client Composer & Out-of-Scope Shield** | **UPGRADED & MERGED Proposed C** *(fused with #4 & #5 ranked research candidates)* | `IC-03` (Proposed C) + `IC-09` (EVPI Email/WhatsApp Composer) + `IC-06` (Explicit Out-of-Scope Shield) | R3, R5, R7, R8, R9, R10, R11 |

### Cohesive Closed-Loop Synergy (How the 3 Improvements Work Together)
1. **Improvement #1 (Trust & Verification Foundation)** guarantees that *no* extracted requirement, quote, or smell is fabricated—producing verified `[start, end]` character spans and strictly enforcing `Confirmed` vs. `Unclear` vs. `Missing`.
2. **Improvement #2 (Risk & Conflict Intelligence)** builds directly on Improvement #1's verified spans to catch deterministic date/budget clashes and semantic contradictions—requiring **two verified verbatim quotes** per conflict so false positives cannot pollute the UI.
3. **Improvement #3 (Action & Closure Workflow)** turns every verified conflict (`P0`), missing core blocker (`P1`), and high-risk ambiguity (`P2`) into **Two Possible Builds**, a **1-click Copy-Ready WhatsApp/Email Client Message** (EVPI-ranked), and a live **HITL Resolution Loop** where locking the client's chosen build automatically promotes it to `Confirmed` and locks the unchosen build into the **Explicit Out-of-Scope Shield**.

*(Foundational baseline enablers—`IC-10` 10-Slot Completeness Gate, `IC-11` Deterministic Readiness Score, `IC-12` Immutable Original + Edit Audit Trail, `IC-13` Zero-Key Offline Fallback, `IC-14` Golden Sabotage Test Suite, and `IC-18` 1-Click Prefill Showcase—run underneath all 3 improvements to protect Reliability [20–25 pts] and Usability [10–20 pts] across Rounds 2 and 3.)*

---

## Improvement 1: Verifiable Evidence Traceability & Anti-Hallucination Grounding Gate
*(Upgraded Proposed A: `IC-01` + `IC-05` + `IC-04` + `IC-20`)*

### 1. Why It Was Selected (Comparison vs. Alternatives)
- **Top-ranked trio combined:** `IC-01` (#1, 89.8), `IC-05` (#2, 89.0), and `IC-04` (#3, 88.8) occupied the top three spots across all 22 candidates in `11_Top_20_Innovations.md`.
- **Why Proposed A alone was insufficient:** Plain UI quote-highlighting without deterministic verification still permits the LLM to paraphrase or invent quotes (`ALCE`, Gao et al. 2023 found ~50% incomplete citation support; `epifaneia/reqif-extractor` measured 167/170 fabricated IDs in unguarded extraction). Fusing `IC-01` with `IC-05`'s automatic downgrade state machine, `IC-04`'s word-boundary ISO 29148 smell pre-scanner, and `IC-20`'s unseen-number/tool novelty scanner turns a visual highlight into a **provable engineering guarantee**.
- **Why chosen over `IC-21` (Two-Stage Critic LLM) and `SelfCheckGPT`:** Deterministic substring/smell/novelty verification runs in **<5 ms at \$0 cost with 100% repeatability**, whereas multi-pass critic LLMs or SelfCheckGPT multiply latency (2×–20×) and API failure risk during live judging.

### 2. Competitor Evidence
- **Commercial White Space (`05_Competitor_Feature_Matrix.md`):** **0 / 31 (0%)** live commercial products enforce a 3-state epistemic classification (`Confirmed` / `Unclear` / `Missing`) on a pasted client brief. Only **6 / 31 (19%)** cite exact phrases (`Specky` at €99–€500/mo and \$5k+/yr enterprise RM suites `QVscribe`, `ScopeMaster`, `Visure`, `Jama`, `IBM RQA`). **0 / 9** freelancer tools have ambiguity or hallucination guards.
- **GitHub & Hackathon Gaps (`02_Hackathon_Winners.md`, `07_Repository_Source_Audit.md`):** `ChatPRD`, `WriteMyPRD`, `AungMyoKyaw/prd-creator`, and `weedu230/reqbot` silently invent assumptions or output ungrounded `confidence_score` floats. `eduardenoiu/NALABS` (`nalabs_rules.py#L105-L106`) suffers from substring false positives (`"or"` matching `"order"`). All 6 baseline CodeOfDuty `BriefReady` repos lack interactive `[start, end]` span-highlight verification paired with a visible auto-downgrade guardrail log.

### 3. Real-World Problem Addressed (`09_Real_User_Pain_Points.md`)
- Directly targets **C2 Ambiguous Client Communication (9/45, 20.0% — `P06`, `P08`, `P29`, `P38`)**, **C10 AI-Generated Assumptions / Hallucinated Scope (5/45, 11.1% — `P22`, `P23`, `P37`, `P38`)**, and **C4 Undefined Deliverables (11/45, 24.4% — `P03`, `P40`)**.
- Prevents the HN "Specsmaxxing" (`P37`) and DEV.to "AI-written client brief" (`P38`) failure modes where vague terms (*"modern"*, *"fast"*, *"ASAP"*, *"make it pop"*) or AI extrapolations silently harden into fixed-price commitments.

### 4. Technical Approach (Conceptual Architecture — No Code)
- **Strict Deterministic vs. LLM Boundary:**
  1. **Immutable Source Layer (100% Deterministic):** Store `raw_request` as an immutable string with SHA-256 fingerprint (`epifaneia/reqif-extractor` custody pattern); never overwrite it.
  2. **Stage 1 — ISO 29148 Smell Pre-Scanner (100% Deterministic, <5 ms offline):** Operationalize Femmer et al.'s **Smella** (JSS 2017 — 82% recall) and Ezzini et al.'s high-recall pronoun flagging (ICSE 2022 — 100% recall) using **strict `\b` word-boundary regexes** across 6 categories (*Subjective Adjectives*, *Vague Quantifiers*, *Loopholes*, *Weak Modals*, *Passive Voice*, *Dangling Pronouns*), excluding polite conversational filler (`please`, `thanks`). Outputs `{ term, category, severity, start_offset, end_offset }`.
  3. **Stage 2 — Atomic Extraction (Bounded LLM, Schema-Enforced):** Single structured JSON call (`FActScore` atomic-claim design, Min et al. 2023) returning atomic items `{ id, category, claim, proposed_status, source_quotes[], rationale }`.
  4. **Stage 3 — Grounding & Abstention Gate (100% Deterministic Reducer):**
     - **3-Tier Substring Offset Verifier (ALCE pattern, Gao et al. 2023):** Match each `source_quote` against `raw_request` via Tier 1 Exact `indexOf` → Tier 2 Case/whitespace/punctuation-normalized match → Tier 3 Sliding-window Levenshtein similarity ≥0.88. Emit `match_type ∈ {exact, fuzzy, unverified}` and verified `[start, end]` spans.
     - **Novelty Scanner (`AlignScore` lightweight proxy, Zha et al. 2023):** Compare numeric literals, currencies, dates, and curated tech-stack proper nouns in `claim` against `raw_request`; tag unseen literals with `assumption_risk: true`.
     - **Hard Abstention Invariants (Feng et al., ACL 2024):**
       - `IF proposed_status == "Confirmed" AND no verified quote → DOWNGRADE to "Unclear"` (`reason: "missing_verbatim_quote"`).
       - `IF proposed_status == "Confirmed" AND high_severity_smell overlaps span → DOWNGRADE to "Unclear"` (`reason: "iso29148_smell_detected"`).
       - `IF canonical_slot has 0 verified items → FORCE "Missing"`.
     - Log every override to a visible **`guardrail_events[]`** counter rendered in the UI.
- **UI Interaction Contract:** Split-screen layout—left pane displays the immutable original message with color-coded interactive highlights; clicking or hovering any right-pane requirement scrolls to and pulses its exact `[start, end]` span on the left.

### 5. Demonstration Scenario (60-Second Judge Demo Script)
1. **0:00–0:10:** Judge clicks **Prefill #1 ("Rambling WhatsApp Voice-Note Transcript")**—or pastes their own messy text. Instant `<5 ms` deterministic highlights immediately underline *"ASAP"*, *"modern"*, and *"etc."* before the AI even finishes.
2. **0:10–0:25:** Structured brief renders on the right. Judge clicks a green `Confirmed` deliverable → the exact verbatim supporting phrase illuminates and scrolls into view in the immutable raw message on the left (`Match: Exact [142–189]`).
3. **0:25–0:45:** Judge hovers the **"Guardrail Active: 2 AI Claims Auto-Downgraded"** pill → sees that the LLM tried to mark *"fast, modern login page"* as `Confirmed`, and deterministic code automatically downgraded it to `Unclear` (citing ISO 29148 smells `fast`, `modern`) and flagged an unseen tech term if extrapolated.
4. **0:45–1:00:** Judge toggles the **"Pipeline Inspector"** (`Pre-Scan: 3ms | AI: 1.5s | Grounding Gate: 2ms`)—proving real deterministic software engineering, not a prompt wrapper.

### 6. Acceptance Criteria (Measurable Pass/Fail)
- **AC-1.1:** 100% of items badged `Verified Quote` resolve to valid bounds `0 <= start < end <= raw_request.length` matching the displayed substring.
- **AC-1.2:** Injecting a synthetic fabricated `source_quote` into a mocked LLM response with `proposed_status: "Confirmed"` results in 100% deterministic downgrade to `Unclear` with `downgrade_reason: "missing_verbatim_quote"` logged in `guardrail_events`.
- **AC-1.3:** Substring regression test: `"order"` does NOT trigger `"or"` and `"cancel"` does NOT trigger `"can"` (0% word-boundary false positives).
- **AC-1.4:** Novelty check flags an unseen currency (`"$5,000"`) or tech stack (`"Stripe"`) injected into an extracted claim when absent from `raw_request`.

### 7. Reliability Test Strategy
- **Golden Dataset:** 10 diverse messy briefs (WhatsApp voice-note transcripts, terse 2-line emails, AI-bloated briefs, clean well-formed briefs).
- **Adversarial / Sabotage Tests (inspired by `#3 Winner SoloTrace`):** Unit-test mocks deliberately injecting (a) 100% fabricated quotes, (b) punctuation-altered quotes (verifying Tier 2/3 fuzzy alignment), (c) unseen numbers/tools, and (d) empty/garbage inputs (<25 chars).
- **Offline Fallback Test:** Disable LLM API key → verify Stage 1 smell pre-scanner, regex date/budget extraction, and 10-slot gap detection still run cleanly offline in `<10 ms`.

### 8. Expected Judging Advantage (Exact Rubric Points Unlocked)
- **Round 1:** Technical Plan (+8/20), Originality (+6/15), Proposed Solution (+8/25).
- **Round 2:** Technical Depth & Reliability (+12/25), Three Named Improvements (+5/15), End-to-End Workflow (+10/30).
- **Round 3:** Three Improvements Delivered (+7/20), Reliability (+10/20), Product Completeness (+8/25).

### 9. Development Risk & Mitigations
- *Risk 1 (Fuzzy False Matches):* Over-permissive fuzzy matching links a quote to the wrong sentence. *Mitigation:* Enforce strict Levenshtein threshold `≥0.88`, prefer exact/normalized matches first, and badge `Exact` vs. `Fuzzy` transparently.
- *Risk 2 (Over-Aggressive Downgrades):* Downgrading every item with a mild adjective frustrates users. *Mitigation:* Auto-downgrade only on **missing/unverified quote** (hard rule) or **High-Severity ambiguity smells** on core deliverables, with 1-click human confirmation override.

### 10. Estimated Implementation Effort & Milestones
- **Total Effort:** **10–12 hours** (3h ISO 29148 word-boundary smell engine + 3h 3-tier substring offset verifier & novelty scanner + 2h abstention state machine & guardrail logger + 3–4h split-screen highlight UI & unit tests).
- **Milestones:** Round 1: Formal data contract & state-machine diagram. Round 2 (72h): Complete deterministic engine + split-screen click-to-highlight + offline tests. Round 3 (72h): Fuzzy badge polish, Pipeline Inspector, and sabotage regression suite.

---

## Improvement 2: Hybrid Dual-Quote Contradiction & Scope-Clash Detector
*(Upgraded Proposed B: `IC-02` + ALICE Deterministic Comparators + Dual-Quote Grounding Gate)*

### 1. Why It Was Selected (Comparison vs. Alternatives)
- **Widest competitive moat in the entire research corpus:** `07_Repository_Source_Audit.md` proved **0 / 9 (0%)** audited LLM GitHub repos perform cross-clause semantic contradiction detection, and `05_Competitor_Feature_Matrix.md` proved only **2 / 31 (6%)** live commercial products (`Visure Vivia`, `QVscribe` — enterprise quote-only) do it reliably.
- **Why upgraded instead of raw Proposed B or replaced by `IC-08`:** Raw LLM contradiction prompts suffer from false positives; hardening Proposed B with **ALICE's hybrid deterministic-first pattern** (Gärtner & Göhlich, 2024 — ~99% accuracy) plus Improvement 1's mandatory **dual-quote verification** eliminates hallucinated conflicts while directly satisfying Core Requirement **R6**. (Lightweight bloat-ratio detection from `IC-08` is folded in as a deterministic "Scope Bloat vs. Concrete Constraint" risk signal without overclaiming AI authorship.)

### 2. Competitor Evidence
- **Commercial (`05_Competitor_Feature_Matrix.md`):** 20/31 (65%) verified unavailable, 6/31 insufficient evidence, 3/31 partial (`ChatPRD`, `ScopeMaster`, `aqua`), only **2/31** verified (`Visure Vivia`, `QVscribe`). **0%** of freelancer/proposal tools (`Bonsai`, `HoneyBook`, `Wethos`, `PandaDoc`) detect contradictions.
- **GitHub (`07_Repository_Source_Audit.md`):** Only `NASA-SW-VnV/fret` (requiring formal FRETISH grammar + Kind2/JKind SMT solvers) performs formal conflict diagnosis. Zero LLM repos (`VibeDoc`, `kortext`, `automated-SRS-generator`, `requirements_extractor`, `scoper`, `reqbot`, `prd-creator`) detect cross-clause contradictions with paired verbatim quotes.
- **Hackathons (`02_Hackathon_Winners.md`):** Verified winner `Tracksync` (UNIHACK) proved side-by-side red conflict cards are an instant judge magnet; `ScopeAI` and baseline CodeOfDuty clones lack dual-quote-verified conflict cards.

### 3. Real-World Problem Addressed (`09_Real_User_Pain_Points.md`)
- Directly targets **C6 Unrealistic Deadlines / Hidden Timeline Constraints (4/45, 8.9% — `P17`, `P18`)**, **C1 Scope Creep (20/45, 44.4% — `P01`, `P22`, `P23`)**, and **C10 AI-Bloated Briefs (5/45, 11.1% — `P22`, `P23`, `P38`)**.
- Catches fatal pre-quote clashes before a freelancer commits to an impossible fixed-fee build—e.g., *"tight \$1,500 budget"* vs. *"native iOS + Android + web admin panel"*, *"no user accounts needed"* vs. *"users save favorites across devices"*, or conflicting launch dates (*"launch May 1"* in paragraph 1 vs. *"need it live April 20 for our event"* in the P.S.).

### 4. Technical Approach (Conceptual Architecture — No Code)
- **Hybrid Two-Tier ALICE-Inspired Architecture:**
  1. **Tier 1 — Deterministic Numeric/Date/Budget Comparator (100% Deterministic, <5 ms offline):**
     - Extract all explicit dates (`chrono-node` / `dateparser` regexes), currency amounts (`$`, `€`, `£`, `₹`, `USD/INR`), and explicit numeric counts (e.g., `"3 pages"` vs. `"8 pages"`).
     - Deterministically flag clashes when multiple conflicting hard deadlines, divergent budget ceilings, or incompatible counts appear in the same message, capturing exact `[start, end]` spans for both tokens.
     - Compute a deterministic **Scope-Bloat / Buzzword-to-Fact Ratio** (`IC-08` signal): flag `"High Bloat Risk"` when word count and enterprise buzzwords (*"scalable microservices, 99.99% SLA, omnichannel"*) are high while concrete literals (dates, budgets, countable deliverables) are zero.
  2. **Tier 2 — Dual-Quote-Gated NLI Semantic Contradiction Audit (Targeted LLM + Deterministic Filter):**
     - Prompt the LLM as a strict pairwise **NLI Contradiction Auditor** (Fazelnia et al., 2024 — >80% F1) restricted to **4 explicit conflict categories**: `Timeline vs. Scope`, `Budget vs. Scope`, `Logical / Feature Exclusion`, and `Conflicting Date / Metric`.
     - Explicit system rule: **"Returning an empty `conflicts: []` array is the expected correct output for a consistent brief."**
     - **Hard Deterministic Acceptance Filter:** Every LLM-reported conflict MUST include `quote_a` and `quote_b` pointing to **two distinct non-overlapping spans** in `raw_request`, and **both** must independently pass Improvement 1's substring verifier. Any conflict where either quote fails verification is deterministically dropped.
  3. **Downstream Propagation (100% Deterministic):** Each verified conflict automatically deducts `-20 pts` from the Readiness Score (`IC-11`) and injects a **`P0 Critical` clarification question** at the top of Improvement 3's client queue.
- **UI Interaction Contract:** Git-diff-style **Side-by-Side Red Conflict Card** (`Statement A` ↔ `Statement B` + Conflict Category + Severity + Explanation). Clicking the card highlights **both** conflicting spans simultaneously in the left-pane raw text (e.g., red highlight A + orange highlight B).

### 5. Demonstration Scenario (60-Second Judge Demo Script)
1. **0:00–0:10:** Judge clicks **Prefill #2 ("Contradictory Startup Founder Email")** containing: *"tight \$1,200 budget, simple no-login MVP"* in paragraph 1, *"users must log in to sync saved dashboards across iOS & web"* in paragraph 2, and *"launch May 15... P.S. actually need it ready May 1 for investor demo."*
2. **0:10–0:25:** Two red **Side-by-Side Conflict Cards** appear immediately at the top: (1) `Conflicting Date (Deterministic)` (`May 15` vs. `May 1`), and (2) `Logical Exclusion + Budget vs. Scope` (`no-login MVP / $1,200` vs. `sync saved dashboards across iOS & web`).
3. **0:25–0:40:** Judge clicks Conflict Card #2 → **both** clashing sentences illuminate simultaneously in the immutable email on the left, proving zero guesswork.
4. **0:40–1:00:** Judge sees both conflicts auto-promoted to `P0 Critical` at the top of the Clarification Questions panel—and then pastes a clean, self-consistent brief to verify **0 false-positive conflicts**.

### 6. Acceptance Criteria (Measurable Pass/Fail)
- **AC-2.1:** A golden brief with 1 planted date clash (`May 1` vs. `May 15`) and 1 planted logical/budget clash surfaces both with verified dual `[start, end]` spans.
- **AC-2.2:** A clean, self-consistent golden brief reports **0** contradictions (0% false-positive rate on clean benchmark).
- **AC-2.3:** Injecting a synthetic conflict with 1 fabricated quote causes the deterministic filter to drop it (0 ungrounded conflicts rendered).
- **AC-2.4:** Every verified conflict deterministically spawns a `P0` clarification item ranked above all `P1/P2/P3` questions.

### 7. Reliability Test Strategy
- **Paired Benchmark Suite:** 5 contradictory briefs (date clash, budget-vs-scope clash, feature exclusion, numeric page-count clash, mixed multi-conflict) + 5 clean self-consistent briefs (verifying 0 false alarms).
- **Deterministic Offline Test:** Verify Tier 1 catches conflicting explicit dates and currencies with the LLM disabled.
- **Sabotage Test:** Mock LLM emitting a conflict where `quote_a == quote_b` or `quote_b` is hallucinated → assert deterministic gate discards it cleanly.

### 8. Expected Judging Advantage (Exact Rubric Points Unlocked)
- **Round 1:** Originality (+5/15), Technical Plan (+6/20), Proposed Solution (+6/25).
- **Round 2:** Three Named Improvements (+5/15), Technical Depth & Reliability (+7/25), End-to-End Workflow (+8/30).
- **Round 3:** Three Improvements Delivered (+6/20), Reliability (+5/20), Product Completeness (+7/25).

### 9. Development Risk & Mitigations
- *Risk 1 (Semantic False Positives):* LLM flags complementary features (*"website"* + *"contact form"*) as conflicting. *Mitigation:* Restrict to the 4-category taxonomy, require dual non-overlapping verified quotes, explicitly instruct zero-conflict default, and tune prompt against the 5 clean golden briefs.
- *Risk 2 (Date Parsing Ambiguity):* Relative dates like `"next Friday"` vs. `"in two weeks"` vary by timezone. *Mitigation:* Never fabricate calendar dates for relative terms; flag relative dates as `Unclear` (`IC-17` rule) and trigger Tier 1 hard date conflicts only on explicit calendar dates or contradictory explicit durations.

### 10. Estimated Implementation Effort & Milestones
- **Total Effort:** **7–8 hours** (2.5h deterministic date/currency/count comparator + bloat-ratio check + 2h NLI structured prompt & dual-quote filter + 2.5–3.5h Side-by-Side Conflict Card + dual-span highlight UI + unit tests).
- **Milestones:** Round 1: 4-category conflict taxonomy & ALICE hybrid flow diagram. Round 2 (72h): Deterministic comparator + dual-quote NLI pass + Conflict Card UI. Round 3 (72h): Dual-span simultaneous highlight polish + 10-brief precision/recall verification.

---

## Improvement 3: Interactive Scope Resolution Loop with EVPI Client Composer & Out-of-Scope Shield
*(Upgraded & Merged Proposed C: `IC-03` + `IC-09` + `IC-06`)*

### 1. Why It Was Selected (Comparison vs. Alternatives)
- **Closes the complete real-world freelancer loop:** Raw Proposed C (`IC-03`, #7, 84.5) had high demo originality (`9.5/10`), while `IC-09` (EVPI Clarification Composer, #4, 86.8) and `IC-06` (Explicit Out-of-Scope Shield, #5, 85.5) directly solved the #1 and #2 real-world practitioner pain points (`C1` 44.4% and `C9` 31.1%).
- **Why merging them beats keeping them separate:** On its own, `IC-03` suffers from `ScopeAI`'s flaw (assuming the freelancer already knows the client's answer). By uniting `IC-03` + `IC-09` + `IC-06`, BriefReady:
  1. Shows **"Two Possible Builds"** (`Option A: Lean` vs. `Option B: Expanded`) for high-risk `Unclear` items;
  2. Packages the **Top 5 EVPI-ranked blockers** (with A/B options embedded!) into a **1-click Copy-Ready Email/WhatsApp message** (`IC-09`); and
  3. When the client's answer is logged in 1 click, promotes the chosen build to **`Confirmed (Client/Human Verified)`** AND **automatically locks the unchosen build into the `"Explicitly Out-of-Scope / Not Included"` Shield** (`IC-06`) while recalculating the deterministic Readiness Score (`IC-11`) live!

### 2. Competitor Evidence
- **Commercial (`05_Competitor_Feature_Matrix.md`):** Only **3 / 31 (10%)** live products (`Briefly AI`, `ScopeStack`, `ChatPRD`) generate prioritized clarification questions—and **0%** of enterprise RM tools (`QVscribe`, `Visure`, `ScopeMaster`) generate client-ready Email/WhatsApp messages. None link an unchosen disambiguation option to an auto-generated Out-of-Scope exclusion.
- **Hackathons & GitHub (`02_Hackathon_Winners.md`, `07_Repository_Source_Audit.md`):** Beats verified winner `ScopeAI` (which forces the freelancer to answer during intake rather than sending prioritized options to the client), adapts `Ambiguity Compiler`'s competing behavioral contracts for non-technical clients, improves on `Ta1al/automated-SRS-generator`'s `suggested_options` by adding deterministic EVPI ranking + WhatsApp/Email formatting, and borrows `Content Snare`'s per-item resolution ergonomics.

### 3. Real-World Problem Addressed (`09_Real_User_Pain_Points.md`)
- Directly targets the **top 3 real-world pain points** in the N = 45 practitioner study:
  - **C1 Scope Creep (20/45, 44.4% — `P01` \$2,300 lost on one build, `P03`, `P36`, `P39`)**
  - **C9 "I Thought X Was Included" Approval Disputes (14/45, 31.1% — `P02`, `P03`, `P05`, `P27`)**
  - **C4 Undefined Deliverables (11/45, 24.4% — `P03`, `P25`, `P40`)** + **C2 WhatsApp/Email Communication Chaos (9/45, 20.0% — `P29`, `P31`, `P39`)**.
- Directly operationalizes `P03` (*"login page"* hiding SSO/OTP/admin dashboards) and `P39` (copy-pasteable client scope emails).

### 4. Technical Approach (Conceptual Architecture — No Code)
- **Three-Stage Closed-Loop HITL Architecture (Mosqueira-Rey et al., 2023):**
  1. **"Two Possible Builds" Disambiguation (Bounded LLM → Strictly Quarantined State):**
     - For high-risk `Unclear` deliverable items, the LLM proposes `options: [Option A (Lean/Minimal), Option B (Expanded/Full)]` with concise effort/complexity contrast (e.g., *Lean: Email/Password auth* vs. *Expanded: Google/Apple SSO + Phone OTP + Admin Roles*).
     - **Anti-Hallucination Quarantine Rule:** Proposed options are strictly badged `Proposed Option (Not Confirmed)` and are **programmatically barred** from appearing in the `Confirmed Deliverables` export until explicitly locked by human action.
  2. **Deterministic EVPI Priority Scorer & Client Message Composer (Rao & Daumé, ACL 2018; Zhang & Choi, NAACL 2023):**
     - Deterministically score and sort every open issue by `Issue Severity × Slot Criticality`:
       - `P0 Critical`: Verified Contradictions (from Improvement 2)
       - `P1 High`: Missing Core Blockers (*Deliverables, Budget, Deadline, Acceptance Criteria*)
       - `P2 Medium`: Unclear Scope / Ambiguous Deliverables (with A/B build options)
       - `P3 Low`: Operational Details (*Revision policy, handoff format, hosting/asset ownership*)
     - Deduplicate by canonical slot and deterministically cap the default client message to the **Top 5 highest-EVPI blockers** (with an expandable drawer for remaining items) so clients actually reply.
     - Format via 1-click toggle between **Email (Professional)** and **WhatsApp / Slack (Concise, zero raw Markdown/JSON artifacts)**.
  3. **Live HITL Answer-to-Confirmed & Auto-Exclusion State Machine (100% Deterministic):**
     - User clicks **"Log Client Answer"** (selects `Option A`, `Option B`, or enters custom client reply).
     - Deterministic reducer executes 5 atomic updates simultaneously:
       1. Item status flips `Unclear`/`Missing` → **`Confirmed (Client/Human Verified)`** with timestamp & immutable original quote preserved (`IC-12`).
       2. If `Option A` was chosen over `Option B`, **`Option B` automatically appends to the `"Explicitly Out-of-Scope / Not Included"` Shield** (`IC-06`, user-editable/toggleable).
       3. Resolved item promotes cleanly into the **Confirmed Deliverables Checklist** (`R10`).
       4. Corresponding question is removed from the pending **Client Clarification Message**.
       5. Deterministic **Quote-Readiness Score (`IC-11`)** recalculates live (e.g., `54% Clarify First` → `78%` → `86% Ready to Quote`).

### 5. Demonstration Scenario (60-Second Judge Demo Script)
1. **0:00–0:15:** On the analyzed brief, judge sees an Amber `Unclear` card for `"login page"` displaying **"Two Possible Builds"**: `Option A: Basic Email/Password` vs. `Option B: OAuth (Google/Apple) + OTP + Admin Roles`.
2. **0:15–0:30:** Judge switches to the **Clarification Questions** tab: questions are cleanly ranked `P0 → P1 → P2` (capped at Top 5). Judge toggles `Email` → `WhatsApp` and clicks **"Copy Client Message"**, pasting a polite, human-sounding WhatsApp message with A/B choices.
3. **0:30–0:50:** Judge simulates the client replying *"Option A is plenty!"* by clicking **"Select Option A (Log Client Answer)"** → in real time:
   - Badge flips Amber (`Unclear`) → Green (`Confirmed — Client Verified`);
   - `Google/Apple SSO, Phone OTP, & Admin Roles` automatically locks into the **"Explicitly Out-of-Scope / Not Included"** shield;
   - Question disappears from the pending client email;
   - Readiness Gauge climbs live from `54%` → `74%`.
4. **0:50–1:00:** Judge clicks **"Export Alignment Brief (Markdown)"** → clean, client-ready brief containing Confirmed Deliverables, Explicit Out-of-Scope Exclusions, and Remaining Open Questions.

### 6. Acceptance Criteria (Measurable Pass/Fail)
- **AC-3.1:** EVPI ranker deterministically sorts `P0 Contradictions > P1 Missing Core > P2 Unclear > P3 Operational` across 100% of test runs.
- **AC-3.2:** Unselected `Option A`/`Option B` interpretations NEVER appear in the `Confirmed Deliverables` export.
- **AC-3.3:** Selecting `Option A` on an `Unclear` item deterministically (a) flips status to `Confirmed`, (b) adds `Option B` to `Explicit Out-of-Scope`, (c) removes the resolved question from the pending client message, and (d) increases Readiness Score by the exact deterministic delta.
- **AC-3.4:** "Copy for WhatsApp" produces clean plain text with ≤5 prioritized questions and zero raw Markdown tables or JSON syntax.

### 7. Reliability Test Strategy
- **State-Machine Unit Tests:** Verify every transition (`Unclear → Confirmed`, `Missing → Confirmed`, `Contradiction → Resolved`, `Undo/Revert`) preserves immutable `raw_request`, updates `exclusions[]`, and produces byte-identical Readiness Scores.
- **Export Hygiene Tests:** Assert that exporting a brief with unresolved `Unclear` items strictly segregates `Confirmed Deliverables` from `Pending Clarification` and never leaks unselected options.
- **Offline Fallback Test:** Verify deterministic missing-slot templates still generate valid P1/P3 EVPI-ranked Email/WhatsApp questions with zero API keys.

### 8. Expected Judging Advantage (Exact Rubric Points Unlocked)
- **Round 1:** Problem Understanding (+10/25), Proposed Solution (+10/25), Originality (+4/15).
- **Round 2:** End-to-End Workflow (+12/30), Three Named Improvements (+5/15), Usability (+6/10).
- **Round 3:** Three Improvements Delivered (+7/20), Usability & Real-World Fit (+14/20), Product Completeness (+10/25).

### 9. Development Risk & Mitigations
- *Risk 1 (Auto-Excluding Something the Client Wanted):* Automatically locking `Option B` as Out-of-Scope might over-exclude if the client wanted a hybrid. *Mitigation:* Cross-check against `Confirmed` items, allow 1-click toggle/edit on every Exclusion pill, and support custom text replies (`"Client Answer: Email/Password + Google OAuth only"`).
- *Risk 2 (UI Clutter from Too Many Cards):* Rendering A/B options for every minor ambiguity clutters the screen. *Mitigation:* Render "Two Possible Builds" only for `High-Risk Unclear` deliverables (max 3–4 per brief) inside a clean collapsible card.

### 10. Estimated Implementation Effort & Milestones
- **Total Effort:** **9–11 hours** (2.5h EVPI ranker + missing-slot fallback templates + 2.5h Email/WhatsApp composer & copy button + 3–4h "Two Possible Builds" + HITL answer-to-Confirmed & auto-Exclusion state machine + 2h export & state tests).
- **Milestones:** Round 1: HITL state-transition diagram & EVPI formula spec. Round 2 (72h): Live A/B disambiguation, EVPI ranking, WhatsApp/Email copy, and live Readiness Score update. Round 3 (72h): Auto-Exclusion Shield polish, Undo/Audit Trail badges, and clean Markdown/JSON export.

---

## Total Implementation Effort & Code of Duty Timeline Fit

| Workstream | Estimated Effort | Target Round |
| :--- | :---: | :--- |
| **Improvement #1:** Verifiable Evidence Traceability & Anti-Hallucination Grounding Gate | 10–12 hrs | Round 2 Core → Round 3 Polish |
| **Improvement #2:** Hybrid Dual-Quote Contradiction & Scope-Clash Detector | 7–8 hrs | Round 2 Core → Round 3 Polish |
| **Improvement #3:** Interactive Scope Resolution, EVPI Composer & Out-of-Scope Shield | 9–11 hrs | Round 2 Core → Round 3 Polish |
| **Baseline Enablers:** Core UI, 10-Slot Gate (`IC-10`), Readiness Score (`IC-11`), Offline Fallback (`IC-13`), 3 Prefills (`IC-18`), Sabotage Test Suite (`IC-14`) | 12–15 hrs | Round 2 Core → Round 3 Polish |
| **Total Realistic Build Effort** | **38–46 hrs** | **Fits comfortably inside 72h Round 2 + 72h Round 3** |
