# Phase 9: Top 22 Evidence-Backed Innovation Candidates — BriefReady

**Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
**Date:** 2026-12-27  
**Candidate Pool Size:** **22** evidence-backed innovation candidates (including the **3 existing proposed improvements** — `IC-01` Evidence Traceability, `IC-02` Conflict Detection, `IC-03` Interactive Scope Resolution — evaluated on the exact same 11-dimension rubric as **19** research-backed alternatives so Phase 10 can perform an unbiased final selection).

### Reference Key: BriefReady's 11 Core Problem Statement Requirements
- **R1:** Accept pasted informal natural-language client requests & preserve original wording verbatim
- **R2:** Extract explicit requirements, deliverables, features, constraints, dates, and responsibilities
- **R3:** Classify items into `Confirmed` / `Unclear` / `Missing`
- **R4:** Cite exact supporting original phrases from the client's message
- **R5:** Detect linguistic ambiguity & vague requirements
- **R6:** Detect contradictions & logical/scope/timeline/budget conflicts
- **R7:** Detect missing decisions & incomplete project slots
- **R8:** Prevent unsupported assumptions / AI hallucinations from becoming facts
- **R9:** Generate an editable, structured project brief
- **R10:** Generate an actionable deliverables checklist
- **R11:** Generate & prioritise client clarification questions (human-in-the-loop workflow)

---

## 1. Master Comparison Table (All 22 Innovation Candidates Ranked)

**Composite Score Formula (0–100, transparent & unweighted bias check):**  
`Composite = (UserValue × 2.5) + (Originality × 1.5) + (Reliability × 2.5) + (Demonstrability × 2.0) + (FeasibilityBonus × 1.5)`  
*(where `FeasibilityBonus` maps Effort/Complexity: ≤3h Low = 10, 3–5h Low-Med = 8.5, 5–8h Med = 7, 8–12h Med-High = 5.5, >12h High = 4).*

| Rank | ID | Innovation Candidate | Origin | User Value (/10) | Orig. (/10) | Tech Complexity | Reliability (/10) | Demo (/10) | Effort (Hrs) | Req. Alignment | **Composite (/100)** |
| :-: | :-: | :--- | :---: | :-: | :-: | :---: | :-: | :-: | :-: | :--- | :-: |
| **1** | **IC-01** | **Evidence Traceability: Verbatim Substring Highlight Verifier with Exact Character Offsets** *(Proposed A)* | Proposed A | 9.5 | 8.5 | Medium | 9.5 | 9.5 | 5–6h | R1, R4, R8 | **89.8** |
| **2** | **IC-05** | **Evidence-Gated Abstention & Anti-Hallucination State Machine (`Confirmed`/`Unclear`/`Missing`)** | Research | 9.5 | 9.0 | Low–Med | 9.5 | 9.0 | 4–5h | R3, R8 | **89.0** |
| **3** | **IC-04** | **Deterministic ISO 29148 Requirements Smell Pre-Scanner (Word-Boundary Regex + Offsets)** | Research | 8.5 | 8.0 | Low | 10.0 | 9.0 | 3–4h | R4, R5, R8 | **88.8** |
| **4** | **IC-09** | **EVPI-Ranked Clarification Question Composer with Copy-Ready Client Email/WhatsApp Message** | Research | 9.5 | 8.0 | Low–Med | 9.0 | 9.0 | 4–5h | R7, R11 | **86.8** |
| **5** | **IC-06** | **Explicit Out-of-Scope & Exclusion Generator ("Explicitly Not Included" Shield)** | Research | 9.5 | 8.5 | Low–Med | 8.0 | 9.0 | 3–4h | R5, R8, R9 | **85.5** |
| **6** | **IC-18** | **1-Click Realistic Messy-Brief Prefill Showcase (WhatsApp / Contradictory Email / AI-Bloated Brief)** | Research | 8.0 | 6.5 | Low | 10.0 | 10.0 | 2–3h | R1–R11 | **85.3** |
| **7** | **IC-03** | **Interactive Scope Resolution: "Two Possible Builds" Disambiguation & HITL Answer-to-Confirmed Loop** *(Proposed C)* | Proposed C | 9.0 | 9.5 | Medium | 8.5 | 9.5 | 6–8h | R3, R5, R9, R11 | **84.5** |
| **8** | **IC-10** | **Canonical 10-Slot Brief Completeness Radar & Deterministic Floor Gate** | Research | 8.5 | 7.5 | Low | 10.0 | 8.5 | 3–4h | R3, R7 | **84.5** |
| **9** | **IC-11** | **Deterministic Scope Risk Score & Quote-Readiness Decision Gate (`Proceed`/`Clarify`/`Reprice`/`Decline`)** | Research | 8.5 | 8.0 | Low | 9.5 | 9.0 | 3–4h | R3, R6, R7 | **84.5** |
| **10** | **IC-02** | **Cross-Clause Contradiction Detector with Paired Verbatim Quotes & Side-by-Side Conflict Card** *(Proposed B)* | Proposed B | 9.0 | 9.0 | Medium | 8.0 | 9.5 | 6–7h | R4, R6, R11 | **83.5** |
| **11** | **IC-13** | **Code-Bounded Multi-Pass Hybrid Pipeline with Zero-Key Offline Deterministic Fallback** | Research | 8.0 | 8.5 | Medium | 9.5 | 8.0 | 5–7h | R2, R5, R8 | **83.0** |
| **12** | **IC-08** | **AI-Slop / AI-Bloated Brief Detector (Auditing ChatGPT-Generated Client Requests)** | Research | 8.5 | 9.5 | Low–Med | 7.5 | 9.0 | 4–5h | R5, R7, R8 | **82.5** |
| **13** | **IC-12** | **Side-by-Side Immutable Original vs. Editable Brief Diff & Human-Edit Audit Trail** | Research | 8.5 | 7.5 | Low–Med | 9.5 | 8.0 | 4–5h | R1, R8, R9 | **82.3** |
| **14** | **IC-15** | **Atomic Deliverable Decomposition & Measurable "Definition of Done" Acceptance Criteria** | Research | 9.0 | 7.5 | Low–Med | 8.0 | 8.0 | 4–5h | R2, R7, R10 | **80.0** |
| **15** | **IC-07** | **Client-vs-Freelancer Responsibility & Asset Ownership Matrix** | Research | 8.5 | 7.5 | Low–Med | 8.0 | 8.0 | 3–4h | R2, R7, R9 | **79.3** |
| **16** | **IC-20** | **Deterministic Novelty & Fabrication Scanner (Unseen Numbers/Tools/Entities Alerter)** | Research | 8.0 | 8.5 | Low | 9.0 | 7.5 | 3–4h | R4, R8 | **79.3** |
| **17** | **IC-14** | **Regression-Tested Golden Benchmark Suite & Sabotage/Hallucination Self-Test Harness** | Research | 7.5 | 8.0 | Medium | 10.0 | 7.0 | 5–6h | R3, R4, R6, R8 | **79.3** |
| **18** | **IC-16** | **Revision Policy & Feedback-Consolidation Guardrail Generator** | Research | 8.5 | 7.0 | Low | 8.5 | 7.0 | 2–3h | R7, R9, R11 | **78.0** |
| **19** | **IC-22** | **Local-First Privacy Architecture with Ephemeral Processing, Secret Redaction & Open Export** | Research | 7.5 | 6.5 | Low | 9.5 | 6.5 | 3–4h | R1, R9, R10 | **75.3** |
| **20** | **IC-17** | **Timeline Feasibility & Dependency-Gated Milestone Checker (Client-Delay Protection)** | Research | 8.0 | 7.5 | Medium | 7.5 | 7.5 | 5–6h | R2, R6, R7 | **73.5** |
| **21** | **IC-21** | **Two-Stage Specialized Pipeline (Strict Extractor + Skeptical Critic Self-Audit)** | Research | 8.0 | 8.0 | Medium–High | 8.0 | 7.0 | 6–8h | R3, R6, R8 | **73.3** |
| **22** | **IC-19** | **Neutral Change-Request & Scope-Guard Comparison Framing (Post-Kickoff Baseline Diff)** | Research | 8.5 | 8.0 | Medium–High | 7.5 | 8.0 | 8–10h | R1, R6, R9 | **72.8** |

---

## 2. Detailed Evaluation of All 22 Innovation Candidates (11 Dimensions Each)

---

### IC-01 — Evidence Traceability: Verbatim Substring Highlight Verifier with Exact Character Offsets *(Existing Proposed Improvement A)*
1. **Real User Value:** **9.5/10** — Eliminates the #1 trust barrier in AI brief tools: freelancers can verify in 1 second that a "Confirmed" deliverable came directly from the client's mouth rather than AI fabrication.
2. **Originality:** **8.5/10** — Only 6/31 commercial tools (all enterprise/high-cost like Specky and QVscribe) and 2/10 GitHub repos (`reqif-extractor`, `requirements_extractor`) implement source-quote grounding; none deliver click-to-highlight character-span verification for pasted freelance chats.
3. **Technical Complexity:** **Medium** — Requires deterministic exact `indexOf` + whitespace/punctuation-normalized fuzzy fallback matching to compute `[start, end]` character offsets in the immutable raw text, plus synchronized split-screen UI highlighting.
4. **Reliability:** **9.5/10** — **90% deterministic / 10% probabilistic.** The LLM proposes `source_quotes[]`, but deterministic code verifies verbatim substring existence and computes offsets; unverified quotes are rejected/flagged rather than trusted.
5. **Demonstrability:** **9.5/10** — In 10 seconds, a judge clicks any extracted requirement or checklist item on the right and watches the exact supporting phrase illuminate and scroll into view inside the immutable original client message on the left.
6. **Development Effort:** **5–6 hours** (substring/offset matcher + fuzzy fallback + React split-pane highlight synchronization).
7. **Problem Statement Alignment:** Directly satisfies **R1** (preserve original wording), **R4** (cite exact supporting phrases), and **R8** (prevent unsupported assumptions).
8. **Competitive Differentiation:** Leapfrogs all 6 baseline CodeOfDuty `BriefReady` repos (which lack interactive character-span highlighting), beats `ChatPRD`/`WriteMyPRD`/`Notion AI` (0% exact-phrase citation), and brings `Specky`'s €99–€500/mo Product Graph to solo freelancers for free.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`SoloTrace` #3 Winner `file:line` proof, `BriefCheck`), `04_Company_Signature_Features.md` (`Specky`), `05_Competitor_Feature_Matrix.md` (only 19% cite exact phrases), `07_Repository_Source_Audit.md` (`epifaneia/reqif-extractor` `id_policy.py`, `OlgaKalinina101/requirements_extractor` `017_add_source_quote.py` & `page_finder.py`), `08_Research_Papers_and_Algorithms.md` (**ALCE**, Gao et al. EMNLP 2023; **FActScore**, Min et al. EMNLP 2023).
10. **Failure Scenarios & Mitigation:** *Failure:* LLM slightly alters punctuation/capitalization in `source_quote`, causing exact `indexOf` to miss. *Mitigation:* Implement a 3-tier matcher (1. exact match → 2. case/whitespace/punctuation-normalized match → 3. sliding-window Levenshtein ≥0.88 match) and visibly badge `Exact` vs. `Fuzzy` vs. `Unverified (Downgraded)`.
11. **Measurable Acceptance Criteria:**
    - `PASS` if 100% of items rendered with a verified citation badge map to valid `[start, end]` bounds within `0 <= start < end <= rawText.length`.
    - `PASS` if injecting a synthetic fabricated quote into the API response causes the verifier to reject it and automatically downgrade the item from `Confirmed` to `Unclear/Unverified`.

---

### IC-02 — Cross-Clause Contradiction Detector with Paired Verbatim Quotes & Side-by-Side Conflict Card *(Existing Proposed Improvement B)*
1. **Real User Value:** **9.0/10** — Catches fatal commercial/technical contradictions before quoting (e.g., *"tight \$1,500 budget"* vs. *"native iOS + Android + web admin in 2 weeks"*, or *"no login needed"* vs. *"users save favorites across devices"*), preventing guaranteed project failure.
2. **Originality:** **9.0/10** — **0% of audited LLM GitHub repos** (`07_Repository_Source_Audit.md`) and only **2/31 (6%)** enterprise commercial tools (`Visure Vivia`, `QVscribe`) detect contradictions; pairing deterministic numeric/date conflict checks with paired-quote conflict cards is rare and standout.
3. **Technical Complexity:** **Medium** — Combines deterministic comparators (conflicting dates, multiple currency budgets, incompatible counts) with a targeted NLI-style LLM pairwise audit pass requiring two verified quotes per conflict.
4. **Reliability:** **8.0/10** — **40% deterministic / 60% probabilistic.** Numeric/date conflicts are 100% deterministic; semantic conflicts use structured NLI prompting constrained by mandatory dual-quote verification (both `Quote A` and `Quote B` must pass `IC-01` substring check).
5. **Demonstrability:** **9.5/10** — Git-diff-style side-by-side red Conflict Card (`Statement A` vs. `Statement B` + clicking either highlights both conflicting spans simultaneously in the raw text) gives an instant "wow" moment in 15 seconds.
6. **Development Effort:** **6–7 hours** (date/currency comparator + structured NLI contradiction prompt + dual-quote verifier + side-by-side Conflict Card UI).
7. **Problem Statement Alignment:** Directly satisfies **R6** (contradiction detection), **R4** (exact citations), and **R11** (auto-spawns P0 critical clarification question).
8. **Competitive Differentiation:** Beats **100% of audited LLM GitHub repos** (`VibeDoc`, `kortext`, `automated-SRS-generator`, `scoper`, `reqbot`, `prd-creator`), beats `ScopeAI`/`ChatPRD`/`Briefly AI`, and delivers `Visure Vivia`/`NASA FRET`-level conflict awareness without enterprise ALM or formal SMT syntax.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`Tracksync` Winner side-by-side conflict UI, `HandOffIQ`), `05_Competitor_Feature_Matrix.md` (only 2/31 commercial tools), `07_Repository_Source_Audit.md` (`NASA-SW-VnV/fret` `DiagnosisEngine.js`, 0/9 LLM repos), `08_Research_Papers_and_Algorithms.md` (Fazelnia et al. 2024 NLI >80% F1; **ALICE**, Gärtner & Göhlich 2024 ~99% accuracy), `09_Real_User_Pain_Points.md` (`P17`, `P18`, `P22`).
10. **Failure Scenarios & Mitigation:** *Failure:* LLM flags complementary non-conflicting clauses as contradictions (false positives). *Mitigation:* Require explicit conflict category (`Timeline vs. Scope`, `Budget vs. Scope`, `Logical/Feature Exclusion`, `Conflicting Date/Metric`), require two distinct verified verbatim quotes, and enforce a strict "zero conflicts is a valid output" rule.
11. **Measurable Acceptance Criteria:**
    - `PASS` if a golden test brief containing 2 planted contradictions (1 date conflict, 1 scope-vs-budget conflict) surfaces both with verified dual `[start, end]` quotes.
    - `PASS` if a clean, self-consistent golden brief reports **0** false-positive contradictions.

---

### IC-03 — Interactive Scope Resolution: "Two Possible Builds" Disambiguation & HITL Answer-to-Confirmed Loop *(Existing Proposed Improvement C)*
1. **Real User Value:** **9.0/10** — Turns passive ambiguity warnings into an actionable resolution workflow: freelancers see *why* a vague phrase matters (e.g., *"login page"* → Build A: Email/Password 3h vs. Build B: OAuth + OTP + RBAC 25h), select or log the client's answer, and watch the item promote live to `Confirmed`.
2. **Originality:** **9.5/10** — Adapts `Ambiguity Compiler`'s competing behavioral contracts to non-technical freelance scoping and closes the loop with a live HITL state transition (`Unclear`/`Missing` → `Confirmed`).
3. **Technical Complexity:** **Medium** — Structured LLM generation of 2 concrete mutually exclusive interpretations (`Option A: Lean/Minimal` vs. `Option B: Expanded/Full`) + deterministic React state machine handling human choice/custom client reply, updating the brief, checklist, and readiness score live.
4. **Reliability:** **8.5/10** — **60% deterministic / 40% probabilistic.** State transitions, audit timestamps, and readiness score recalculation are 100% deterministic; the 2 proposed interpretations are LLM-generated and clearly badged as `Proposed Options (Not Confirmed)` until selected.
5. **Demonstrability:** **9.5/10** — Live interactive climax of the demo: judge clicks "Log Client Answer" or selects Option A on an `Unclear` item → badge flips from Amber (`Unclear`) to Green (`Confirmed — Client/Human Verified`), readiness score jumps from 54% → 72%, and the checklist updates in real time.
6. **Development Effort:** **6–8 hours** (option schema + interactive resolution drawer + live state propagation to brief, checklist, and readiness score).
7. **Problem Statement Alignment:** Directly satisfies **R3** (status transitions), **R5** (ambiguity resolution), **R9** (editable brief), and **R11** (HITL clarification workflow).
8. **Competitive Differentiation:** Beats `ScopeAI` (assumes freelancer answers during chat rather than logging client replies), beats static analyzers (`QVscribe`, `NALABS`) that stop at flagging problems, and operationalizes `Ambiguity Compiler` for non-technical freelancers.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`Ambiguity Compiler`, `ScopeAI`, CodeOfDuty "Two Possible Builds"), `04_Company_Signature_Features.md` (`Content Snare` per-field review loop), `07_Repository_Source_Audit.md` (`Ta1al/automated-SRS-generator` `suggested_options` + `rationale`), `08_Research_Papers_and_Algorithms.md` (Mosqueira-Rey et al. 2023 HITL survey), `09_Real_User_Pain_Points.md` (`P03` login page ambiguity, `P08`, `P25`).
10. **Failure Scenarios & Mitigation:** *Failure:* Unselected interpretations leak into the exported Confirmed Brief. *Mitigation:* Hard deterministic filter ensuring `Option A`/`Option B` remain strictly inside the `Unclear` resolution panel until explicitly locked by human click; locked items record `resolution_source: "human_verified"`.
11. **Measurable Acceptance Criteria:**
    - `PASS` if clicking an option or submitting a client reply deterministically transitions the item status to `Confirmed`, increments Readiness Score, and removes the resolved question from the pending client email.
    - `PASS` if unselected competing interpretations never appear in the `Confirmed Deliverables` export.

---

### IC-04 — Deterministic ISO 29148 Requirements Smell Pre-Scanner (Word-Boundary Lexicon + Passive Voice + Dangling Pronouns)
1. **Real User Value:** **8.5/10** — Instantly flags high-risk vague client phrases (*"ASAP"*, *"modern"*, *"fast"*, *"clean"*, *"simple"*, *"etc."*, *"maybe"*, *"make it pop"*, passive voice hiding ownership, and dangling *"it/this/they"*) before the freelancer underquotes.
2. **Originality:** **8.0/10** — Brings aerospace-grade ISO 29148 / `QVscribe` / `Smella` deterministic smell detection into a lightweight freelancer web app while fixing `NALABS`'s verified substring-matching bug.
3. **Technical Complexity:** **Low** — Pure TypeScript/Python regex engine (~150 LOC) with curated categorized word-boundary lexicons (`\b...\b`), passive-voice pattern checks, and exact `[start, end]` character offsets.
4. **Reliability:** **10.0/10** — **100% deterministic.** Zero latency (<5 ms), \$0 API cost, 100% reproducible on identical input, zero hallucinations.
5. **Demonstrability:** **9.0/10** — Even *before* clicking "Deep AI Review" (or while the LLM streams), smells highlight live in the paste box with instant tooltips explaining the ISO 29148 defect category (*Subjective Adjective*, *Loophole*, *Missing Actor / Passive Voice*, *Dangling Pronoun*).
6. **Development Effort:** **3–4 hours** (lexicon curation across 6 smell categories + word-boundary regex matcher + inline highlight chips + unit tests).
7. **Problem Statement Alignment:** Directly satisfies **R4** (exact phrase highlighting), **R5** (ambiguity detection), and **R8** (deterministic grounding).
8. **Competitive Differentiation:** Fixes `eduardenoiu/NALABS`'s verified substring defect (`nalabs_rules.py#L105-L106`), outperforms 100% of freelancer tools (0/9 have smell detection), and delivers `QVscribe`'s repeatability at \$0.
9. **Supporting Evidence:** `04_Company_Signature_Features.md` (`QVscribe` deterministic NLP, `IBM RQA`), `07_Repository_Source_Audit.md` (`eduardenoiu/NALABS` defect audit), `08_Research_Papers_and_Algorithms.md` (**Smella**, Femmer et al. JSS 2017 — 82% recall; Ezzini et al. ICSE 2022 — 100% anaphora recall), `09_Real_User_Pain_Points.md` (`P06`, `P08` *"make it pop"*, `P40` *"fast/user-friendly"*).
10. **Failure Scenarios & Mitigation:** *Failure:* High lexical false positives (~41% in Smella) causing alert fatigue. *Mitigation:* Use strict `\b` word boundaries, exclude polite conversational filler (*"please"*, *"hope you're well"*), group smells by severity (`High` vs. `Advisory`), and allow the LLM pass to mark contextually safe matches as `Dismissed`.
11. **Measurable Acceptance Criteria:**
    - `PASS` if word `"order"` does NOT trigger the `"or"` conjunction smell and `"cancel"` does NOT trigger `"can"` (0% substring false positives).
    - `PASS` if `"We need a fast, modern login page ASAP, etc."` returns exact character offsets for `fast`, `modern`, `ASAP`, and `etc.` in <10 ms offline.

---

### IC-05 — Evidence-Gated Abstention & Anti-Hallucination State Machine (`Confirmed` / `Unclear` / `Missing`)
1. **Real User Value:** **9.5/10** — Directly solves the single most dangerous AI failure mode in scoping: silently turning unstated guesses into client commitments. Freelancers know with mathematical certainty what is proven vs. assumed.
2. **Originality:** **9.0/10** — **0/31** live commercial products (`05_Competitor_Feature_Matrix.md`) enforce an evidence-gated 3-state epistemic state machine on pasted client briefs.
3. **Technical Complexity:** **Low–Medium** — Deterministic post-processing reducer sitting between the LLM JSON response and the UI that enforces hard transition invariants before rendering.
4. **Reliability:** **9.5/10** — **95% deterministic / 5% probabilistic.** The rules governing whether an item is *permitted* to hold `Confirmed` status are 100% deterministic code, overriding any overconfident LLM label.
5. **Demonstrability:** **9.0/10** — Display a visible **"Guardrail Activity" pill** (e.g., *"2 AI claims auto-downgraded from Confirmed → Unclear: missing verbatim quote or high-severity smell detected"*), proving the anti-hallucination engine is real code, not prompt fluff.
6. **Development Effort:** **4–5 hours** (state machine ruleset + automatic downgrade logger + provenance badges `static` vs. `llm`).
7. **Problem Statement Alignment:** Directly satisfies **R3** (3-state classification) and **R8** (prevent unsupported assumptions from becoming facts).
8. **Competitive Differentiation:** Solves the exact failure of `ChatPRD`, `WriteMyPRD`, `Notion AI`, `AungMyoKyaw/prd-creator`, and `weedu230/reqbot`; mirrors `epifaneia/reqif-extractor`'s non-silent flagging (`type_coerced`) and `Handful Is Not a Unit`'s refusal to invent precision.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`Handful Is Not a Unit` 1st Place), `05_Competitor_Feature_Matrix.md` (0/31 3-state classification), `07_Repository_Source_Audit.md` (`epifaneia/reqif-extractor` `s3_requirements.py`, `calderbuild/VibeDoc` `SOURCE_STATIC`/`SOURCE_LLM`), `08_Research_Papers_and_Algorithms.md` (Feng et al. ACL 2024; Wen et al. TACL 2025), `09_Real_User_Pain_Points.md` (`P37` HN "Specsmaxxing").
10. **Failure Scenarios & Mitigation:** *Failure:* Overly strict smell rule downgrades a legitimately clear item (e.g., *"Launch by May 15 with modern React stack"*). *Mitigation:* Only trigger automatic downgrade on **unverified quote** (hard rule) or **unbounded core deliverable smell** (soft rule with 1-click human override to `Confirmed`).
11. **Measurable Acceptance Criteria:**
    - `PASS` if an LLM output claiming `status: "Confirmed"` with `source_quote: ""` or a non-existent quote is 100% deterministically downgraded to `Unclear` with `downgrade_reason: "missing_verbatim_quote"`.
    - `PASS` if 0 ungrounded items ever appear in the `Confirmed` bucket across a 20-case fuzz test.

---

### IC-06 — Explicit Out-of-Scope & Exclusion Generator ("Explicitly Not Included" Shield)
1. **Real User Value:** **9.5/10** — Directly addresses the #1 and #2 real-world practitioner pain points (`C1` Scope Creep 44.4% and `C9` "I thought X was included" 31.1% in `09_Real_User_Pain_Points.md`). Auto-drafts concrete exclusions (e.g., copywriting, SSO/OTP, hosting/domain fees, derivative social cuts, post-launch maintenance) triggered by ambiguous items in the brief.
2. **Originality:** **8.5/10** — Only `ScopeAI` (verified winner) and `PolicyPal` emphasize out-of-scope boundaries; tying suggested exclusions directly to *specific ambiguous deliverables* in the client's message (while clearly badging them as `Suggested Exclusion — Confirm to Lock`) is highly distinctive.
3. **Technical Complexity:** **Low–Medium** — Rule-based exclusion catalog mapped to detected project categories (web, design, mobile, copywriting) + LLM contextual exclusion suggestions clearly separated from client-stated facts.
4. **Reliability:** **8.0/10** — **50% deterministic / 50% probabilistic.** Standard exclusions (copywriting, hosting, third-party API fees, unlimited revisions) come from a deterministic domain library; project-specific exclusions are LLM-proposed and require human toggle-on to avoid violating `R8`.
5. **Demonstrability:** **9.0/10** — Judge pastes a brief asking for a *"simple website with login"* and immediately sees a toggleable **"Recommended Out-of-Scope Shield"** (*Exclude: Google/Apple SSO, phone OTP, admin CMS, copywriting, domain/hosting purchase*) ready to include in the client alignment brief.
6. **Development Effort:** **3–4 hours** (domain exclusion library + LLM prompt field + toggleable UI section).
7. **Problem Statement Alignment:** Directly satisfies **R5** (exposing hidden sub-scope), **R8** (separating assumptions via explicit exclusions), and **R9** (structured editable brief).
8. **Competitive Differentiation:** Matches verified winner `ScopeAI`'s best feature while surpassing it by linking exclusions to exact vague phrases in the raw message; beats 90%+ of freelancer/proposal tools.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`ScopeAI` Verified Winner, `PolicyPal`), `07_Repository_Source_Audit.md` (`weedu230/reqbot` `Inverse` requirements, `erayendes/kortext` `Out-of-Scope` mandatory slot), `09_Real_User_Pain_Points.md` (`P01`, `P02`, `P03`, `P05`, `P27`, `P36`, `P39`).
10. **Failure Scenarios & Mitigation:** *Failure:* Auto-excluding something the client actually asked for. *Mitigation:* Cross-check suggested exclusions against `Confirmed` items and require 1-click freelancer confirmation (`Proposed Exclusion` → `Locked Exclusion`) before export.
11. **Measurable Acceptance Criteria:**
    - `PASS` if every brief missing explicit exclusions generates ≥3 relevant, toggleable `Proposed Exclusions` none of which contradict a `Confirmed` item.
    - `PASS` if unconfirmed exclusions are visually labeled `Suggested` and omitted from final export unless checked by the user.

---

### IC-07 — Client-vs-Freelancer Responsibility & Asset Ownership Matrix
1. **Real User Value:** **8.5/10** — Eliminates the #1 cause of stalled freelance web/design projects (`P19`, `P20`, `P21`): projects freezing for months because nobody agreed who provides copy, brand assets, photography, domain registration, hosting, or third-party licenses.
2. **Originality:** **7.5/10** — `MeetFlow` extracts assignees from meeting transcripts, but almost no brief-review tool auto-builds a **Client vs. Freelancer vs. Unassigned (Risk!)** ownership table from a pasted email.
3. **Technical Complexity:** **Low–Medium** — Structured extraction of ownership entities mapped against a 6-item default asset checklist (*Copy/Content, Brand Assets/Logos, Domain & Hosting, Third-Party Licenses/APIs, QA/UAT Sign-Off, Post-Launch Maintenance*).
4. **Reliability:** **8.0/10** — **60% deterministic / 40% probabilistic.** Checking which of the 6 standard ownership items have an explicit cited owner vs. `Unassigned` is deterministic; extracting client-stated ownership from prose uses the LLM.
5. **Demonstrability:** **8.0/10** — Clean 3-column table (`Item | Owner: Client / Freelancer / UNASSIGNED | Source Quote`) where red `UNASSIGNED` chips visually pop and auto-link to a clarification question.
6. **Development Effort:** **3–4 hours** (ownership schema + 6-item default check + compact table UI).
7. **Problem Statement Alignment:** Directly satisfies **R2** (extract responsibilities), **R7** (missing decisions), and **R9** (editable brief).
8. **Competitive Differentiation:** Beats `ChatPRD`, `ScopeAI`, and all 6 CodeOfDuty `BriefReady` clones which lump responsibilities into generic bullet lists without flagging unassigned client assets.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`MeetFlow`, `Amend` atomic obligations), `08_Research_Papers_and_Algorithms.md` (Canonical 10-Slot Checklist — Ownership), `09_Real_User_Pain_Points.md` (`P19`, `P20`, `P21`, `P27`, `P43`).
10. **Failure Scenarios & Mitigation:** *Failure:* Assigning an unmentioned asset to "Freelancer" by default. *Mitigation:* Hard rule: any ownership item lacking a verified quote defaults strictly to **`Unassigned — Confirm Owner`** (never silently assigned).
11. **Measurable Acceptance Criteria:**
    - `PASS` if a brief that never mentions copywriting or hosting flags both as `Unassigned` with zero fabricated quotes.
    - `PASS` if a brief stating *"we will provide all copy and logos"* marks `Copy & Brand Assets` as `Client` with the exact cited quote.

---

### IC-08 — AI-Slop / AI-Bloated Brief Detector (Auditing ChatGPT-Generated Client Requests)
1. **Real User Value:** **8.5/10** — Directly solves the fastest-emerging 2025–2026 freelancer crisis (`P22`, `P23`, `P38`): clients spending 2 minutes prompting ChatGPT to send 10-page "fake-complete" briefs packed with enterprise buzzwords (*"scalable microservices, 99.99% SLA, WCAG AAA, omnichannel synergy"*) while omitting actual budget, core MVP scope, or target launch date.
2. **Originality:** **9.5/10** — **0/31** live products and **0/25** hackathon projects explicitly audit incoming briefs for **AI-generated scope bloat / illusion of completeness**. Highly timely and memorable for 2026 hackathon judges.
3. **Technical Complexity:** **Low–Medium** — Deterministic "Buzzword-to-Concrete-Fact Ratio" heuristic (counting enterprise/AI-boilerplate phrases, generic section headers, and high word count vs. sparse concrete literals like dates, budgets, countable deliverables, and named users) + targeted LLM bloat-flagging.
4. **Reliability:** **7.5/10** — **60% deterministic / 40% probabilistic.** Never claims "100% written by ChatGPT" (avoids brittle AI-text detector falsehoods); instead reports an objective **"Illusion of Completeness / Bloat Risk"** metric (*High word count + high buzzword density + low concrete constraint density*).
5. **Demonstrability:** **9.0/10** — Include a 1-click **"AI-Bloated Client Brief"** prefill card; judges watch BriefReady cut through 600 words of polished corporate fluff to expose *"0 confirmed budgets, 0 concrete deliverables, 14 enterprise buzzwords — High Bloat Risk"* in 3 seconds.
6. **Development Effort:** **4–5 hours** (deterministic buzzword/concrete-fact density calculator + bloat warning banner + prefill sample).
7. **Problem Statement Alignment:** Directly satisfies **R5** (ambiguity/fluff detection), **R7** (missing concrete decisions), and **R8** (preventing AI-bloated assumptions from becoming commitments).
8. **Competitive Differentiation:** Completely uncontested across all 31 commercial products, 25 hackathon projects, and 10 GitHub repos; directly answers 2025–2026 Reddit/DEV/HN practitioner outcry.
9. **Supporting Evidence:** `09_Real_User_Pain_Points.md` (`P22` `r/freelanceuk` "AI-generated scope creep", `P23` `r/aisolobusinesses`, `P37` HN "Specsmaxxing", `P38` DEV.to *"Your Client's Brief Was Written With AI: What We Check Before We Quote"*).
10. **Failure Scenarios & Mitigation:** *Failure:* Falsely accusing a genuine enterprise client of using AI, offending the user. *Mitigation:* Frame strictly as **"High Buzzword / Low Concrete-Detail Ratio (Scope Bloat Risk)"** rather than an "AI authorship detector"—focusing objectively on missing concrete numbers, dates, and deliverables.
11. **Measurable Acceptance Criteria:**
    - `PASS` if a 400+ word buzzword-heavy brief with 0 dates/budgets/countable deliverables triggers `bloat_risk: "High"` deterministically.
    - `PASS` if a concise 150-word brief with explicit deliverables, dates, and budget triggers `bloat_risk: "Low"`.

---

### IC-09 — EVPI-Ranked Clarification Question Composer with Copy-Ready Client Email/WhatsApp Message
1. **Real User Value:** **9.5/10** — Freelancers cannot send clients a 20-question interrogation (`P04`, `P25`, `P39`). Ranking questions by decision-theoretic impact (EVPI) and packaging the top 3–6 blockers into a polite, warm, copy-pasteable Email/WhatsApp/Slack reply saves 30–60 minutes per lead and actually gets answered.
2. **Originality:** **8.0/10** — Only 3/31 commercial tools generate prioritised clarification questions; grounding priority in a transparent deterministic **EVPI formula** (`Contradiction = P0`, `Missing Blocker = P1`, `Unclear Deliverable = P2`, `Operational = P3`) with 1-click tone-appropriate Email/WhatsApp formatting is rare.
3. **Technical Complexity:** **Low–Medium** — Deterministic priority scorer & deduplicator by brief slot + LLM phrasing of polite client-ready questions referencing exact client quotes + 1-click clipboard formatter (`Email` vs. `WhatsApp/Slack` concise format).
4. **Reliability:** **9.0/10** — **70% deterministic / 30% probabilistic.** Priority tiering (`P0`–`P3`), deduplication, and template wrapper are 100% deterministic; question wording uses LLM with deterministic fallback templates for standard missing slots.
5. **Demonstrability:** **9.0/10** — Judge sees prioritized `P0 / P1 / P2` question badges with *"Why this matters"* rationales, toggles between `Email` and `WhatsApp`, and clicks **"Copy Client Message"** to get a human-sounding, ready-to-send reply.
6. **Development Effort:** **4–5 hours** (deterministic EVPI ranker + missing-slot fallback templates + Email/WhatsApp composer & copy button).
7. **Problem Statement Alignment:** Directly satisfies **R11** (prioritised clarification questions) and **R7** (missing decisions).
8. **Competitive Differentiation:** Beats `QVscribe`/`Visure`/`ScopeMaster` (0% client clarification emails), beats `ChatPRD` (unranked generic questions), and improves on `Ta1al/automated-SRS-generator` by formatting directly for real freelancer channels (WhatsApp/Email).
9. **Supporting Evidence:** `04_Company_Signature_Features.md` (`Content Snare`), `05_Competitor_Feature_Matrix.md` (only 3/31 commercial tools), `07_Repository_Source_Audit.md` (`Ta1al/automated-SRS-generator` `rationale` + `suggested_options`), `08_Research_Papers_and_Algorithms.md` (Rao & Daumé ACL 2018 **EVPI**; Zhang & Choi NAACL 2023 **INTENT-SIM**), `09_Real_User_Pain_Points.md` (`P25`, `P34`, `P39`).
10. **Failure Scenarios & Mitigation:** *Failure:* Question list becomes bloated (15+ questions) or sounds robotic/accusatory. *Mitigation:* Deterministically cap the default client message to the **Top 5 highest-EVPI blockers** (with expandable "Show remaining P2/P3 questions") and enforce polite collaborative phrasing.
11. **Measurable Acceptance Criteria:**
    - `PASS` if every `Contradiction` question is deterministically ranked above `Missing Core Blocker`, which ranks above `Unclear` and `Nice-to-Have`.
    - `PASS` if clicking "Copy for WhatsApp" copies valid plain text containing ≤5 prioritized questions with zero raw Markdown/JSON artifacts.

---

### IC-10 — Canonical 10-Slot Brief Completeness Radar & Deterministic Floor Gate
1. **Real User Value:** **8.5/10** — Guarantees zero blind spots: freelancers immediately see which of the 10 essential freelance project dimensions (*Objective, Audience, Deliverables, Out-of-Scope, Timeline, Budget, Tech/Format Constraints, Ownership, Revisions, Acceptance Criteria*) are populated vs. completely missing.
2. **Originality:** **7.5/10** — Combines `erayendes/kortext`'s 5-section deterministic floor check (`server/readiness.ts`) with Luitel et al.'s completeness assessment into a visual 10-slot checklist/radar tailored to freelancers.
3. **Technical Complexity:** **Low** — Deterministic slot mapper checking whether each of the 10 canonical slots has ≥1 verified item, plus an instant input floor check (rejecting empty/placeholder-only inputs before spending LLM tokens).
4. **Reliability:** **10.0/10** — **100% deterministic.** Every missing slot is guaranteed to be caught with 100% recall and zero stochastic drift.
5. **Demonstrability:** **8.5/10** — Clean 10-pill completeness bar (Green = Confirmed, Amber = Unclear, Red = Missing) lets judges grasp brief completeness in 2 seconds.
6. **Development Effort:** **3–4 hours** (10-slot schema + deterministic floor gate + compact visual completeness bar/radar).
7. **Problem Statement Alignment:** Directly satisfies **R3** (`Missing` classification) and **R7** (missing decision detection).
8. **Competitive Differentiation:** Fixes `AungMyoKyaw/prd-creator`'s trap of silently inventing missing fields, expands `kortext`'s 5-section check to full freelance commercial/delivery coverage, and outperforms `ScopeMaster`'s \$5,000/yr enterprise setup.
9. **Supporting Evidence:** `07_Repository_Source_Audit.md` (`erayendes/kortext` `server/readiness.ts#L14-L104`, `Ta1al/automated-SRS-generator` 6-section check), `08_Research_Papers_and_Algorithms.md` (Luitel et al. RE 2024; ISO/IEC/IEEE 29148), `09_Real_User_Pain_Points.md` (`P03`, `P06`, `P25`, `P35`, `P40`).
10. **Failure Scenarios & Mitigation:** *Failure:* Small micro-projects (e.g., a 1-hour logo tweak) get unfairly penalized for missing "Audience" or "Tech Stack." *Mitigation:* Allow users to click **"N/A for this project"** on any optional slot, recalculating completeness cleanly.
11. **Measurable Acceptance Criteria:**
    - `PASS` if an input with <25 non-placeholder characters triggers the instant deterministic floor warning without calling the LLM.
    - `PASS` if any of the 10 slots with 0 extracted items is deterministically labeled `Missing` and spawns a corresponding missing-decision entry.

---

### IC-11 — Deterministic Scope Risk Score & Quote-Readiness Decision Gate (`Proceed` / `Clarify` / `Reprice` / `Decline`)
1. **Real User Value:** **8.5/10** — Translates granular findings into an executive go/no-go decision (*"Not Ready to Quote — 2 Contradictions & 4 Missing Blockers"*), giving freelancers objective backing to pause before giving a fixed price.
2. **Originality:** **8.0/10** — Replaces opaque LLM scores with transparent, auditable math (following `PitchCraft` MLAT, `VibeDoc` severity penalties, and `Plan2Ship` decision readiness).
3. **Technical Complexity:** **Low** — Pure deterministic scoring formula (e.g., `Base 100 - 20×Contradictions - 10×MissingCoreSlots - 6×UnclearDeliverables - 2×HighSmells`, clamped `[0, 100]`) with expandable math breakdown and thresholded verdict (`≥80 Ready to Quote`, `50–79 Clarify First`, `<50 High Risk — Do Not Quote Fixed Price`).
4. **Reliability:** **9.5/10** — **100% deterministic math** over hybrid-extracted items. Identical state always yields the exact same score.
5. **Demonstrability:** **9.0/10** — Prominent Readiness Gauge + Verdict Badge at top of workspace with a clickable *"How is this calculated?"* tooltip showing exact point deductions—and watching the gauge climb live as items are resolved (`IC-03`).
6. **Development Effort:** **3–4 hours** (scoring formula + verdict thresholds + interactive breakdown popover + gauge UI).
7. **Problem Statement Alignment:** Directly satisfies **R3**, **R6**, and **R7** by synthesizing epistemic status, conflicts, and gaps into an actionable readiness decision.
8. **Competitive Differentiation:** Directly beats `weedu230/reqbot`'s ungrounded LLM `confidence_score` and baseline CodeOfDuty BriefReady clones that let Gemini hallucinate an arbitrary readiness percentage.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`PitchCraft` 1st Place MLAT, `Plan2Ship` 1st Place, `Scopecast`), `07_Repository_Source_Audit.md` (`calderbuild/VibeDoc` `gap_auditor.py#L68-L73` severity deductions), `09_Real_User_Pain_Points.md` (`P01`, `P13`, `P38`).
10. **Failure Scenarios & Mitigation:** *Failure:* Judges question whether the score is an arbitrary black-box number. *Mitigation:* Show the exact transparent formula and item-by-item point deductions on click/hover.
11. **Measurable Acceptance Criteria:**
    - `PASS` if resolving 1 contradiction deterministically increases the Readiness Score by exactly `+20` points (capped at 100).
    - `PASS` if running the scorer 100 times on the same JSON state produces byte-identical scores and verdicts.

---

### IC-12 — Side-by-Side Immutable Original vs. Editable Brief Diff & Human-Edit Audit Trail
1. **Real User Value:** **8.5/10** — Protects freelancers in disputes (`P11`, `P12`, `P31`, `P32`) by preserving a timestamped, read-only snapshot of the client's exact original words alongside the editable brief—and clearly tagging which edits were made by the human vs. extracted by AI.
2. **Originality:** **7.5/10** — Combines `Fairwork_AI`'s immutable snapshot ethos (without Web3 friction) with `OlgaKalinina101/requirements_extractor`'s `requirement_history` audit log.
3. **Technical Complexity:** **Low–Medium** — Store immutable `raw_request` + `created_at` + SHA-256 fingerprint (`custodia/ledger.py` pattern); track `original_ai_text` vs. `current_text` and `edited_by_human: boolean` on every editable field with a toggleable diff view.
4. **Reliability:** **9.5/10** — **100% deterministic** state management and browser persistence (`localStorage`/IndexedDB).
5. **Demonstrability:** **8.0/10** — Judge edits a brief item inline → sees an instant `Human Edited` badge + ability to click `View Original AI / Client Quote` or `Revert`, while the left-hand original client message remains permanently untouched.
6. **Development Effort:** **4–5 hours** (immutable state model + inline edit tracking + revert/diff popover + SHA-256 fingerprint).
7. **Problem Statement Alignment:** Directly satisfies **R1** (preserve original wording), **R8** (auditability), and **R9** (editable brief).
8. **Competitive Differentiation:** Fixes the major weakness of 45% of commercial tools (`05_Competitor_Feature_Matrix.md`) that overwrite original client wording; beats `ChatPRD` and `Notion AI` on provenance integrity.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`Fairwork_AI`, `SCOPELINE`), `05_Competitor_Feature_Matrix.md` (14/31 fail to preserve original wording), `07_Repository_Source_Audit.md` (`OlgaKalinina101/requirements_extractor` `008_add_requirement_history.py`, `epifaneia/reqif-extractor` `custodia/ledger.py`), `08_Research_Papers_and_Algorithms.md` (Mosqueira-Rey et al. 2023).
10. **Failure Scenarios & Mitigation:** *Failure:* Refreshing the browser wipes out human edits during a live demo. *Mitigation:* Auto-save every edit to `localStorage` keyed by brief SHA-256 hash with an explicit "Reset Demo" button.
11. **Measurable Acceptance Criteria:**
    - `PASS` if editing any brief field never mutates `raw_request` and sets `edited_by_human = true` while preserving `original_quote`.
    - `PASS` if reloading the page restores both the immutable original text and all human edits intact.

---

### IC-13 — Code-Bounded Multi-Pass Hybrid Pipeline with Zero-Key Offline Deterministic Fallback
1. **Real User Value:** **8.0/10** — Guarantees the product is fast, cost-efficient, schema-safe, and **never crashes** even if an LLM API is rate-limited, slow, or offline—still delivering deterministic smell detection, date/budget extraction, 10-slot completeness checks, and template clarification questions.
2. **Originality:** **8.5/10** — Synthesizes the #1 and #3 ranked GitHub architectures (`epifaneia/reqif-extractor`'s 4-deterministic-to-1-LLM pipeline + `calderbuild/VibeDoc`'s offline deterministic fallback).
3. **Technical Complexity:** **Medium** — Clean modular pipeline: `Stage 1 (Deterministic Pre-Scan: smells, dates, currencies, floor check)` → `Stage 2 (Schema-Constrained LLM Extraction via Zod/Pydantic + 1 bounded repair retry)` → `Stage 3 (Deterministic Grounding Gate: substring verifier, abstention state machine, EVPI ranker, readiness math)` + `Offline Fallback Mode` when no API key or on timeout.
4. **Reliability:** **9.5/10** — **80% deterministic infrastructure / 20% bounded LLM.** Eliminates `scoper`'s `_parse_error` silence and `reqbot`'s `output!` crashes.
5. **Demonstrability:** **8.0/10** — A sleek **"Pipeline Inspector"** badge showing `Mode: Hybrid (Deterministic + AI)` or `Mode: Deterministic Offline` plus per-stage latency (e.g., `Pre-Scan: 3ms | LLM: 1.8s | Grounding Gate: 2ms`) immediately impresses technical judges.
6. **Development Effort:** **5–7 hours** (strict Zod/Pydantic schemas + bounded JSON repair retry + deterministic offline extractor fallback + pipeline telemetry).
7. **Problem Statement Alignment:** Strengthens **R2**, **R5**, and **R8** across the entire application lifecycle.
8. **Competitive Differentiation:** Directly beats fragile single-prompt hackathon demos and 4/10 untested GitHub repos; matches `VibeDoc` and `ScopeLint`'s demo-proof resilience.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`ScopeLint` offline replay, `Nemotron Brief Studio` 2-stage pipeline, `BriefCheck`), `07_Repository_Source_Audit.md` (`epifaneia/reqif-extractor`, `calderbuild/VibeDoc` `MODE_DETERMINISTIC` / `MODE_AI_ENHANCED`, `parallelromb/scoper` failure), `08_Research_Papers_and_Algorithms.md` (Hybrid Architecture Table).
10. **Failure Scenarios & Mitigation:** *Failure:* LLM returns malformed JSON or hits 429 rate limit during live judging. *Mitigation:* Execute 1 bounded schema-repair retry; on second failure or timeout (>12s), seamlessly degrade to `Deterministic Offline Mode` with a clear non-blocking banner so the demo never dies.
11. **Measurable Acceptance Criteria:**
    - `PASS` if removing the LLM API key still completes end-to-end brief review (smells, dates/budgets, 10-slot gaps, readiness score, export) with HTTP 200 and 0 unhandled exceptions.
    - `PASS` if malformed LLM JSON triggers automatic retry/fallback and never crashes the UI.

---

### IC-14 — Regression-Tested Golden Benchmark Suite & Sabotage/Hallucination Self-Test Harness
1. **Real User Value:** **7.5/10** — Ensures real-world reliability across messy WhatsApp chats, contradictory emails, and AI-bloated briefs; catches prompt regressions before shipping.
2. **Originality:** **8.0/10** — Inspired by verified winner `SoloTrace` (#3 IBM Bob 2.0 Hackathon — deliberate fault/sabotage injection) and `calderbuild/VibeDoc`'s parametrized pytest matrix.
3. **Technical Complexity:** **Medium** — Automated Vitest/Pytest suite running 10–15 golden test fixtures (including deliberate "sabotage" mocks injecting fabricated quotes, subtle contradictions, and missing slots) verifying all deterministic gates pass 100%.
4. **Reliability:** **10.0/10** — **100% deterministic** CI/local test execution (zero external API keys required for core suite).
5. **Demonstrability:** **7.0/10** — Technical judges in Round 2/3 can run `npm test` / `pytest` in 3 seconds and see 30+ green assertions proving anti-hallucination downgrades, zero substring false positives, and contradiction detection work deterministically.
6. **Development Effort:** **5–6 hours** (10 golden brief fixtures + 30+ unit/integration assertions + sabotage mock tests).
7. **Problem Statement Alignment:** Verifies **R3**, **R4**, **R6**, and **R8** objectively.
8. **Competitive Differentiation:** Immediately separates BriefReady from the **4/10 audited GitHub repos with 0 tests** (`07_Repository_Source_Audit.md`) and typical untested hackathon submissions.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`SoloTrace` #3 Winner fault injection), `07_Repository_Source_Audit.md` (`calderbuild/VibeDoc` `test_spec_and_export.py`, `erayendes/kortext` 15 test files, `epifaneia/reqif-extractor` 4 test modules).
10. **Failure Scenarios & Mitigation:** *Failure:* Tests flake because they call live LLM APIs. *Mitigation:* Mock LLM responses in the default CI suite so tests run offline in <3 seconds with 100% repeatability; keep live-LLM evals in an optional separate script.
11. **Measurable Acceptance Criteria:**
    - `PASS` if `npm test` / `pytest` exits with code `0` offline in <5 seconds with ≥25 passing assertions covering smell matching, quote verification, abstention downgrades, contradiction checks, and EVPI ranking.

---

### IC-15 — Atomic Deliverable Decomposition & Measurable "Definition of Done" Acceptance Criteria
1. **Real User Value:** **9.0/10** — Directly solves `C4` (Missing/Undefined Deliverables — 24.4%) and `C5` (Upwork/Escrow Payment Disputes — 15.6% in `09_Real_User_Pain_Points.md`). Splits compound vague asks (*"build website and mobile app with payments"*) into single atomic checklist items (`ISO 29148 Singularity`) and explicitly flags whether each deliverable has a measurable **"Definition of Done"** (`Confirmed` vs. `Missing Acceptance Criteria`).
2. **Originality:** **7.5/10** — Adapts `FreelanceFlow`'s acceptance checks and `FActScore`'s atomic decomposition into a strict checklist that never invents acceptance criteria without client confirmation.
3. **Technical Complexity:** **Low–Medium** — Deterministic compound-conjunction check (`and`/`plus`/`as well as` inside a single deliverable) + LLM atomic splitting preserving parent `source_quote` + `acceptance_criteria` slot (`Confirmed` if stated, `Missing` if unstated).
4. **Reliability:** **8.0/10** — **50% deterministic / 50% probabilistic.** Parent-quote inheritance and missing-criteria flagging are deterministic; decomposition uses structured LLM output.
5. **Demonstrability:** **8.0/10** — Deliverables Checklist tab shows clean atomic checkable items with inline chips (`Owner`, `Due Date`, `DoD: Missing ⚠️`, `Quote Link`) and 1-click Markdown checklist export (`- [ ]`).
6. **Development Effort:** **4–5 hours** (atomic deliverable schema + DoD status badge + checkable checklist UI + Markdown export).
7. **Problem Statement Alignment:** Directly satisfies **R2** (deliverables extraction), **R7** (missing DoD), and **R10** (actionable deliverables checklist).
8. **Competitive Differentiation:** Beats generic proposal checklists (`Bonsai`, `Wethos`) by enforcing `Confirmed-only` deliverables and exposing missing acceptance criteria before fixed-price work begins.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`FreelanceFlow`, `CVP`), `08_Research_Papers_and_Algorithms.md` (**FActScore**, Min et al. 2023; ISO 29148 *Singularity* & *Verifiability*), `09_Real_User_Pain_Points.md` (`P03`, `P11`, `P12`, `P25`, `P40`, `P42`).
10. **Failure Scenarios & Mitigation:** *Failure:* LLM invents specific technical acceptance criteria (e.g., *"95+ Lighthouse score"*) that the client never requested. *Mitigation:* Separate `Client-Stated Acceptance Criteria` (requires verified quote) from `Missing DoD` (triggers a clarification question instead of fabricating a metric).
11. **Measurable Acceptance Criteria:**
    - `PASS` if a compound client phrase (*"Design logo and 5-page website"*) decomposes into 2 separate atomic checklist items both citing the exact parent span.
    - `PASS` if deliverables without stated completion metrics display `DoD: Missing` rather than invented thresholds.

---

### IC-16 — Revision Policy & Feedback-Consolidation Guardrail Generator
1. **Real User Value:** **8.5/10** — Directly addresses `C3` (Unpaid Revisions — 20.0% of threads in `09_Real_User_Pain_Points.md`), where uncapped revisions and drip-fed feedback destroy fixed-fee profitability (`P07`, `P08`, `P09`, `P10`, `P24`).
2. **Originality:** **7.0/10** — Automatically checks whether the pasted brief defines revision limits, consolidated feedback windows, or direction-reset triggers, and flags `Missing Revision Policy` with a 1-click standard guardrail clause to confirm with the client.
3. **Technical Complexity:** **Low** — Deterministic regex scan for revision terms (`revision`, `round`, `iteration`, `feedback`, `unlimited`) + structured missing-slot question + editable suggested guardrail snippet.
4. **Reliability:** **8.5/10** — **85% deterministic / 15% probabilistic.** Keyword/rule detection of missing or `"unlimited"` revision traps is deterministic; contextual confirmation uses the LLM.
5. **Demonstrability:** **7.0/10** — Pasting a brief mentioning *"unlimited revisions"* or omitting revisions triggers an instant amber/red **Revision Trap Alert** with a 1-click *"Add 2-Round Consolidated Feedback Clause to Clarifications"* button.
6. **Development Effort:** **2–3 hours** (deterministic detector + alert card + template insertion).
7. **Problem Statement Alignment:** Directly satisfies **R7** (missing operational decision), **R9** (editable brief), and **R11** (clarification question).
8. **Competitive Differentiation:** Absent from all AI PRD tools (`ChatPRD`, `Specky`, `Notion AI`) and enterprise RM tools (`QVscribe`, `Visure`), yet universally requested by real freelancers.
9. **Supporting Evidence:** `09_Real_User_Pain_Points.md` (`P07`, `P08`, `P09`, `P10`, `P24` "We killed unlimited revisions", `P35`, `P41`, `P42`, `P45`).
10. **Failure Scenarios & Mitigation:** *Failure:* Flagging revision limits on a pure backend API bug-fix where "revision rounds" aren't standard terminology. *Mitigation:* Frame flexibly as **"Revision / Acceptance Feedback Loop"** with 1-click `N/A` dismissal.
11. **Measurable Acceptance Criteria:**
    - `PASS` if a brief containing `"unlimited revisions"` deterministically flags a `High-Risk Revision Trap`.
    - `PASS` if a brief omitting any revision mention flags `Revision Policy: Missing` and includes a P3/P2 clarification option.

---

### IC-17 — Timeline Feasibility & Dependency-Gated Milestone Checker (Client-Delay Protection)
1. **Real User Value:** **8.0/10** — Directly addresses `C6` (Unrealistic Deadlines — 8.9%) and `C7` (Client Content Delays — 8.9% in `09_Real_User_Pain_Points.md`): extracts explicit and relative dates (`"next Friday"`, `"ASAP"`, `"by end of month"`), flags unrealistic scope-to-timeline compression, and warns when launch dates aren't tied to client asset-delivery deadlines.
2. **Originality:** **7.5/10** — Combines `Chronos Timeline Analyzer`'s date extraction with freelancer-specific client-dependency gating (e.g., *"Launch May 15 depends on Client supplying copy by May 1"*).
3. **Technical Complexity:** **Medium** — Deterministic date parser (`chrono-node` / Python `dateparser` + regex for relative urgency terms) + LLM feasibility cross-check against extracted deliverable count.
4. **Reliability:** **7.5/10** — **60% deterministic / 40% probabilistic.** Explicit/relative date extraction is deterministic; feasibility judgment is advisory LLM reasoning (never framed as exact hours).
5. **Demonstrability:** **7.5/10** — Compact Timeline strip showing extracted dates, red `Unanchored Relative Date ("ASAP")` chips, and a dependency warning if client assets have no due date.
6. **Development Effort:** **5–6 hours** (date parsing + relative-date smell tagging + dependency warning UI).
7. **Problem Statement Alignment:** Directly satisfies **R2** (dates extraction), **R6** (timeline vs. scope conflict), and **R7** (missing dependency dates).
8. **Competitive Differentiation:** Beats generic brief tools that treat dates as plain text strings without flagging unanchored relative deadlines or client-content dependencies.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`Chronos Timeline Analyzer`), `08_Research_Papers_and_Algorithms.md` (`chrono-node` deterministic extraction), `09_Real_User_Pain_Points.md` (`P17`, `P18`, `P19`, `P20`).
10. **Failure Scenarios & Mitigation:** *Failure:* Relative date parsing resolves `"next Friday"` differently depending on timezone. *Mitigation:* Always preserve the verbatim phrase (`"next Friday"`) and flag it as **`Unclear — Confirm Exact Calendar Date`** rather than guessing a date silently.
11. **Measurable Acceptance Criteria:**
    - `PASS` if `"ASAP"` or `"next Friday"` is extracted verbatim and classified as `Unclear` (requiring calendar date confirmation).
    - `PASS` if two different hard launch dates in the same message trigger a deterministic date-conflict flag.

---

### IC-18 — 1-Click Realistic Messy-Brief Prefill Showcase (WhatsApp Transcript / Contradictory Email / AI-Bloated Brief)
1. **Real User Value:** **8.0/10** — Lets first-time users and hackathon judges experience the complete power of BriefReady in **<10 seconds** without having to invent or type a realistic messy client email from scratch.
2. **Originality:** **6.5/10** — Proven winning UX pattern from verified winner `ScopeAI` (`02_Hackathon_Winners.md`), elevated by curating 3 ultra-realistic archetypes directly grounded in Phase 8 user research (`09_Real_User_Pain_Points.md`).
3. **Technical Complexity:** **Low** — 3 carefully authored static fixture strings (1. Rambling WhatsApp Voice-Note Transcript, 2. Contradictory Startup Founder Email with Budget/Timeline Clash, 3. Polished ChatGPT-Bloated "Fake-Complete" Agency Brief) wired to 1-click cards above the paste box.
4. **Reliability:** **10.0/10** — **100% deterministic** UI fixtures (optionally paired with pre-verified offline fallback snapshots for zero-latency demo resilience).
5. **Demonstrability:** **10.0/10** — Highest ROI demo feature in the entire hackathon: judge opens the URL, clicks 1 card, and sees every core innovation (`IC-01` through `IC-11`) fire cleanly within 5 seconds.
6. **Development Effort:** **2–3 hours** (crafting 3 realistic, nuanced client briefs + prefill card UI).
7. **Problem Statement Alignment:** Demonstrates **R1–R11** end-to-end with zero friction.
8. **Competitive Differentiation:** Replicates the exact judge-UX advantage of verified winner `ScopeAI` while showcasing BriefReady's unique contradiction and AI-bloat auditing strengths.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`ScopeAI` Verified Winner — prefill cards cited as key winning UX; `ScopeLint` canned fixtures), `09_Real_User_Pain_Points.md` (`P03`, `P22`, `P29`, `P38`).
10. **Failure Scenarios & Mitigation:** *Failure:* Judges suspect the app is hardcoded only for the 3 prefills. *Mitigation:* Make the paste box fully editable and invite judges to type/paste any custom messy text live right beside the prefill cards.
11. **Measurable Acceptance Criteria:**
    - `PASS` if clicking each of the 3 prefill cards populates the raw input, executes the full analysis pipeline, and surfaces distinct targeted findings (e.g., Card 2 triggers ≥2 contradictions; Card 3 triggers `High Bloat Risk`).

---

### IC-19 — Neutral Change-Request & Scope-Guard Comparison Framing (Post-Kickoff Baseline Diff)
1. **Real User Value:** **8.5/10** — Addresses `C8` (Changing Requirements Mid-Project — 15.6%) and `P34`/`P39` ("people-pleasing tax" when pushing back on casual *"can you just add..."* Slack messages) by letting freelancers paste a follow-up client message against a locked brief to generate an objective **In-Scope vs. Out-of-Scope Change Order Reply**.
2. **Originality:** **8.0/10** — Brings verified winner `TuyDui`'s "Scope Change Intelligence" and `ScopeLint`'s 3-state diff directly to freelancer chat threads.
3. **Technical Complexity:** **Medium–High** — Requires saving a locked baseline brief, ingesting a second message, running semantic diffing against Confirmed items + Exclusions, and drafting a polite neutral change-request response.
4. **Reliability:** **7.5/10** — **30% deterministic / 70% probabilistic.** Relies heavily on LLM semantic comparison between baseline and new message.
5. **Demonstrability:** **8.0/10** — Strong secondary tab ("Check Follow-Up Message Against Scope"), though adds an extra step to a short 2–3 minute pitch.
6. **Development Effort:** **8–10 hours** (baseline lock persistence + diff prompt + change-order UI + reply generator).
7. **Problem Statement Alignment:** Extends **R1**, **R6**, and **R9** into post-kickoff change control (slightly beyond initial pre-project brief review).
8. **Competitive Differentiation:** Directly competes with `TuyDui` (ImpactHack 2026 Winner) and `ScopeLint`; rare in freelancer tools.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`TuyDui` Verified Winner, `ScopeLint`, `FreelanceFlow`), `09_Real_User_Pain_Points.md` (`P04`, `P14`, `P16`, `P26`, `P34`, `P39`, `P44`).
10. **Failure Scenarios & Mitigation:** *Failure:* Dilutes core Round 2 build time or confuses judges about whether BriefReady is a pre-kickoff auditor or a post-kickoff PM tool. *Mitigation:* Treat strictly as a **Round 3 stretch upgrade** only after core pre-kickoff brief review is 100% airtight.
11. **Measurable Acceptance Criteria:**
    - `PASS` if pasting a follow-up request for an explicitly excluded feature flags `Out of Scope` citing the exact locked baseline clause and drafts a neutral change-order reply.

---

### IC-20 — Deterministic Novelty & Fabrication Scanner (Unseen Numbers/Tools/Entities Alerter)
1. **Real User Value:** **8.0/10** — Catches subtle "mixed hallucinations" (`FActScore` / `AlignScore` failure mode) where an LLM cites a real client quote (*"build a web app"*) but sneaks an unstated technology, number, or timeline into the summary (*"build a Next.js web app in 4 weeks"*).
2. **Originality:** **8.5/10** — Almost no LLM app runs a deterministic lexical-novelty check comparing extracted numbers, currencies, dates, and capitalized proper nouns/tech names in the AI output against the raw input text.
3. **Technical Complexity:** **Low** — ~60 lines of deterministic regex token extraction (`numbers`, `currencies`, `proper_nouns / tech_terms`) diffing generated brief claims against the raw pasted message.
4. **Reliability:** **9.0/10** — **100% deterministic.** Runs in <5 ms with zero API cost; flags any unseen numeric literal or tech-stack proper noun as `Assumption Risk`.
5. **Demonstrability:** **7.5/10** — Shows an inline yellow **`Unseen Term: "Next.js"`** or **`Unseen Number: "14 days"`** shield badge if the LLM tries to extrapolate beyond the client's words.
6. **Development Effort:** **3–4 hours** (token extractor + allowlist for UI/structural words + inline assumption-risk badge).
7. **Problem Statement Alignment:** Directly reinforces **R4** (source grounding) and **R8** (prevent unsupported assumptions from becoming facts).
8. **Competitive Differentiation:** Solves the subtle extrapolation blind spot that even `Specky` and `ChatPRD` miss; operationalizes `AlignScore` (`Zha et al., ACL 2023`) at 0 ms and \$0 cost.
9. **Supporting Evidence:** `08_Research_Papers_and_Algorithms.md` (**FActScore**, Min et al. 2023; **AlignScore**, Zha et al. 2023 — specifically recommending deterministic novelty checks for numbers/dates/tools), `07_Repository_Source_Audit.md` (`epifaneia/reqif-extractor` output guardrail).
10. **Failure Scenarios & Mitigation:** *Failure:* Normal English synonyms or structural words (*"Phase 1"*, *"TBD"*) trigger false novelty alerts. *Mitigation:* Restrict the scanner strictly to **concrete numeric literals, currency amounts, calendar dates, and a curated tech-stack/platform dictionary** (e.g., React, iOS, AWS, Stripe, WordPress).
11. **Measurable Acceptance Criteria:**
    - `PASS` if an extracted claim mentioning `"Stripe"` or `"$5,000"` when neither appears in `raw_request` is deterministically flagged with `assumption_risk: true`.
    - `PASS` if claims containing only numbers/tools present in `raw_request` trigger 0 false alerts.

---

### IC-21 — Two-Stage Specialized Pipeline (Strict Extractor + Skeptical Critic / Constraint-Preservation Self-Audit)
1. **Real User Value:** **8.0/10** — Catches subtle semantic extrapolations (e.g., turning *"client will write copy"* into *"freelancer will write copy"*) and dropped constraints that single-pass extraction and pure lexical checks cannot catch.
2. **Originality:** **8.0/10** — Adapts `HandOffIQ`'s constraint-preservation audit, `Nemotron Brief Studio`'s 2-stage pipeline, and Feng et al.'s `COMPETE` adversarial abstention (ACL 2024 — +19.3% abstention accuracy).
3. **Technical Complexity:** **Medium–High** — Runs Stage 1 (Strict Extractor) followed by a lightweight Stage 2 (Skeptical Critic LLM) that audits Stage 1's JSON against `raw_request` for dropped constraints, role inversions, or unsupported extrapolations.
4. **Reliability:** **8.0/10** — **20% deterministic / 80% probabilistic.** Improves semantic faithfulness over 1-pass prompting, but doubles LLM call count and adds latency.
5. **Demonstrability:** **7.0/10** — Visible in the Pipeline Inspector (`Stage 1: Extract → Stage 2: Skeptical Audit (1 role-inversion fixed)`), though less visually dramatic than highlight-on-click (`IC-01`).
6. **Development Effort:** **6–8 hours** (2nd-pass critic prompt + diff-merge logic + latency optimization/streaming).
7. **Problem Statement Alignment:** Strengthens **R3**, **R6**, and **R8**.
8. **Competitive Differentiation:** Surpasses all single-pass CodeOfDuty `BriefReady` clones and `ChatPRD` on semantic faithfulness.
9. **Supporting Evidence:** `02_Hackathon_Winners.md` (`Nemotron Brief Studio`, `HandOffIQ`), `08_Research_Papers_and_Algorithms.md` (Feng et al. ACL 2024 `COOPERATE`/`COMPETE` up to +19.3% abstention gain; **AlignScore** semantic distortion example).
10. **Failure Scenarios & Mitigation:** *Failure:* Doubles API latency (e.g., 4s → 9s) and token cost, making the live demo feel sluggish. *Mitigation:* Make Stage 2 an optional toggle (**"Deep Skeptical Audit"**) or run it asynchronously after rendering Stage 1 + deterministic checks, updating badges smoothly if issues are found.
11. **Measurable Acceptance Criteria:**
    - `PASS` if Stage 2 catches a planted owner inversion (*"we'll provide copy"* mis-extracted as `Freelancer`) and corrects it before final lock.
    - `PASS` if Stage 2 failure/timeout gracefully preserves Stage 1's verified output without breaking the UI.

---

### IC-22 — Local-First Privacy Architecture with Ephemeral Processing, Secret Redaction & Open Markdown/JSON Export
1. **Real User Value:** **7.5/10** — Freelancers often handle NDA-protected client emails containing emails, phone numbers, API keys, or confidential budgets (`P22`, `parallelromb/scoper`). Redacting secrets before outbound LLM calls, storing drafts locally (`localStorage`/IndexedDB), and exporting open Markdown/JSON builds immediate professional trust.
2. **Originality:** **6.5/10** — Adapts `ReqView`'s local-first open JSON philosophy and `calderbuild/VibeDoc`'s `redact_secrets()` + `epifaneia/reqif-extractor`'s SHA-256 custody logging.
3. **Technical Complexity:** **Low** — Regex secret/PII redactor (API keys, emails, phone numbers replaced with `[REDACTED_EMAIL_1]` and restored locally post-call) + zero-database local browser persistence + clean Markdown/JSON export.
4. **Reliability:** **9.5/10** — **100% deterministic.**
5. **Demonstrability:** **6.5/10** — Compact **"Privacy Shield: Local-Only Storage · Secrets Redacted Before AI"** indicator + instant `.md` / `.json` download buttons.
6. **Development Effort:** **3–4 hours** (regex redactor/restorer + `localStorage` draft history + Markdown/JSON exporters).
7. **Problem Statement Alignment:** Directly supports **R1**, **R9**, and **R10** with zero vendor lock-in.
8. **Competitive Differentiation:** Contrasts sharply with cloud-locked subscription tools (`Bonsai`, `HoneyBook`, `Briefly AI`, `PandaDoc`) and avoids `AungMyoKyaw/prd-creator`'s BYOK security pitfalls.
9. **Supporting Evidence:** `04_Company_Signature_Features.md` (`ReqView` Best Privacy Architecture), `07_Repository_Source_Audit.md` (`calderbuild/VibeDoc` `redact_secrets`, `epifaneia/reqif-extractor` `custodia/ledger.py`, `AungMyoKyaw/prd-creator` IndexedDB drafts).
10. **Failure Scenarios & Mitigation:** *Failure:* Over-aggressive redaction masks a client's domain name or budget needed for scoping. *Mitigation:* Redact strictly credentials/API tokens, credit cards, and optional PII (email/phone) via a user-visible toggle—never mask budgets, dates, or deliverables.
11. **Measurable Acceptance Criteria:**
    - `PASS` if pasting an email containing an OpenAI/AWS key (`sk-...`) redacts it to `[REDACTED_SECRET]` in the outbound LLM payload while preserving all project requirements.
    - `PASS` if exported `.md` and `.json` files contain all `Confirmed` deliverables, `Exclusions`, `Unclear/Missing` flags, and prioritized questions cleanly formatted.
