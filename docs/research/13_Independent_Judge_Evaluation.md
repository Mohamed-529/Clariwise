# Phase 10: Independent Hackathon Judge Evaluation — BriefReady (Project Brief Review)

**Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
**Evaluation Date:** 2026-12-27  
**Evaluator Persona:** Skeptical Senior Code of Duty Hackathon Judge (Systems Architecture, Applied AI Reliability, & Product Viability)  
**Scope:** Unbiased rubric evaluation of all **22 innovation candidates** from `11_Top_20_Innovations.md`, independent Keep / Upgrade / Replace audit of Proposed Improvements A, B, and C, and a 10-point **Critical Judge Simulation** of how BriefReady could lose in Rounds 1, 2, or 3.

> **Judge's Opening Premise:** I have already seen **6 public GitHub repositories** (`vishalvivek14332-source/Brief-Ready`, `aditipareekCodes/BriefReady`, `Pranavms09/BriefReady`, `priince-69/briefready`, `Junaid2-7777/BriefReady`, `Aman-2311/briefready-cybertron`), two live sites (`briefready.site`, `briefready.xyz`), and dozens of single-prompt Gemini/OpenAI PRD wrappers. A team that submits "paste email → call LLM → display 3 colored buckets" will score **55/100 in Round 1 and get eliminated in Round 2**. To win Code of Duty, BriefReady must prove **deterministic engineering rigor, verifiable anti-hallucination guarantees, zero-crash live demo resilience, and unmistakable differentiation** over both baseline BriefReady clones and verified winners (`ScopeAI`, `TuyDui`, `SoloTrace`).

---

## 1. Official Code of Duty Hackathon Judging Rubric (Reference Standard)

All 22 innovation candidates and architectural decisions are evaluated strictly against the official 3-round, 300-point Code of Duty rubric:

| Round | Criterion | Max Points | What Skeptical Judges Actually Test |
| :--- | :--- | :---: | :--- |
| **ROUND 1 (100 pts)** | Problem understanding | **25** | Grounding in real freelancer pain (not generic platitudes); recognition of upstream ambiguity & AI-bloated briefs. |
| *Proposal & Plan* | Proposed solution | **25** | Clear end-to-end workflow satisfying all 11 BriefReady core requirements without magical hand-waving. |
| | Technical plan | **20** | Explicit separation of deterministic code vs. probabilistic LLM calls; strict schemas, fallbacks, and test strategy. |
| | Originality | **15** | Measurable technical differentiation beyond the 6 existing CodeOfDuty `BriefReady` repos and `ChatPRD`/`ScopeAI`. |
| | Feasibility and scope | **15** | Realistic 72h Round 2 + 72h Round 3 build plan; disciplined exclusion of CRM/invoicing/Web3 bloat. |
| **ROUND 2 (100 pts)** | End-to-end workflow | **30** | Paste messy text → review grounded output → resolve ambiguity → copy/export brief, checklist, and client email with zero broken steps. |
| *Core Working Build* | Technical depth and reliability | **25** | Zero fabricated quotes, zero JSON parse crashes, deterministic offline fallback, automated tests. |
| | Progress against plan | **20** | Delivered what Round 1 promised, not a pivoted half-finished UI. |
| | **Three named improvements** | **15** | Three clearly architected, live-working differentiators demonstrably superior to baseline extraction. |
| | Usability | **10** | Zero-login friction, instant prefill showcase, clean split-screen ergonomics. |
| **ROUND 3 (100 pts)** | Product completeness | **25** | All 11 core requirements polished, edge-case hardened, and export-ready. |
| *Polish & Final Pitch* | **Three improvements delivered** | **20** | All 3 named improvements working seamlessly together as one closed-loop workflow under live adversarial input. |
| | Reliability | **20** | Survives live judge stress-tests (messy WhatsApp text, contradictory budgets, API throttling, sabotage checks). |
| | Usability and real-world fit | **20** | Copy-ready Email/WhatsApp output and Out-of-Scope protections a real freelancer would send today. |
| | Documentation and roadmap | **15** | Clear architecture docs, reproducible test commands, honest limitations, and crisp post-hackathon roadmap. |

---

## 2. Independent Evaluation of All 22 Innovation Candidates Against the Rubric

Each candidate from `11_Top_20_Innovations.md` is scored on its **direct rubric leverage** across Round 1 (/10), Round 2 (/10), and Round 3 (/10), weighted by **Judge Impact** (30 max) alongside **Live-Demo Reliability Risk** (`Low` / `Medium` / `High`) and a transparent **Judge Verdict**.

| ID | Innovation Candidate | Origin | Phase 9 Comp. | R1 Impact (/10) | R2 Impact (/10) | R3 Impact (/10) | Rubric Leverage (/30) | Demo Risk | Judge Verdict |
| :-: | :--- | :---: | :---: | :-: | :-: | :-: | :-: | :---: | :--- |
| **IC-01** | Verbatim Substring Highlight Verifier with Exact Character Offsets | Proposed A | 89.8 | 9.0 | 9.5 | 9.5 | **28.0** | Low | **SELECTED (Upgraded → Slot 1)** — Fuse with `IC-05` + `IC-04`/`IC-20` into full Grounding Engine. |
| **IC-05** | Evidence-Gated Abstention & Anti-Hallucination State Machine | Research | 89.0 | 9.5 | 9.5 | 9.5 | **28.5** | Low | **MERGED → Slot 1** — Non-negotiable enforcement brain for `IC-01`. |
| **IC-04** | Deterministic ISO 29148 Smell Pre-Scanner (Word-Boundary Regex) | Research | 88.8 | 9.0 | 9.0 | 8.5 | **26.5** | Low | **MERGED → Slot 1** — Deterministic pre-scanner powering instant offline smell flags & downgrades. |
| **IC-09** | EVPI-Ranked Clarification Composer + Copy-Ready Email/WhatsApp | Research | 86.8 | 8.5 | 9.0 | 9.5 | **27.0** | Low | **MERGED → Slot 3** — Turns internal disambiguation into real-world client communication. |
| **IC-03** | Interactive Scope Resolution: "Two Possible Builds" + HITL Loop | Proposed C | 84.5 | 9.0 | 9.0 | 9.5 | **27.5** | Med | **SELECTED (Upgraded → Slot 3)** — Fuse with `IC-09` (EVPI Composer) + `IC-06` (Out-of-Scope Shield). |
| **IC-02** | Cross-Clause Contradiction Detector with Paired Verbatim Quotes | Proposed B | 83.5 | 9.0 | 9.0 | 9.0 | **27.0** | Med | **SELECTED (Upgraded → Slot 2)** — Harden with ALICE deterministic comparators + dual-quote gate. |
| **IC-06** | Explicit Out-of-Scope & Exclusion Generator ("Not Included" Shield) | Research | 85.5 | 8.5 | 8.5 | 9.5 | **26.5** | Low | **MERGED → Slot 3** — Unselected "Build B" auto-locks as an Explicit Exclusion! |
| **IC-13** | Code-Bounded Multi-Pass Hybrid Pipeline + Zero-Key Offline Fallback | Research | 83.0 | 9.0 | 9.5 | 9.0 | **27.5** | Low | **BASELINE ENABLER** — Core system reliability architecture (protects 25 R2 + 20 R3 pts). |
| **IC-18** | 1-Click Realistic Messy-Brief Prefill Showcase (3 Archetypes) | Research | 85.3 | 7.0 | 9.5 | 9.0 | **25.5** | Low | **BASELINE ENABLER** — Mandatory 5-second judge onboarding UX (proven by winner `ScopeAI`). |
| **IC-10** | Canonical 10-Slot Brief Completeness Radar & Deterministic Floor Gate | Research | 84.5 | 8.5 | 8.5 | 8.5 | **25.5** | Low | **BASELINE ENABLER** — Guarantees 100% recall on `R7` missing decisions offline. |
| **IC-11** | Deterministic Scope Risk Score & Quote-Readiness Decision Gate | Research | 84.5 | 8.0 | 8.5 | 8.5 | **25.0** | Low | **BASELINE ENABLER** — Visualizes live score climb during Slot 3 HITL resolution. |
| **IC-14** | Regression-Tested Golden Benchmark Suite & Sabotage Self-Test | Research | 79.3 | 8.5 | 8.5 | 9.0 | **26.0** | Low | **BASELINE ENABLER** — Directly proves Reliability (25 R2 + 20 R3 pts) & Documentation (15 R3 pts). |
| **IC-20** | Deterministic Novelty & Fabrication Scanner (Unseen Numbers/Tools) | Research | 79.3 | 8.0 | 8.0 | 8.0 | **24.0** | Low | **MERGED → Slot 1** — Lightweight 60-LOC guardrail inside the Grounding Engine. |
| **IC-12** | Side-by-Side Immutable Original vs. Editable Brief Diff & Audit Trail | Research | 82.3 | 7.5 | 8.0 | 8.5 | **24.0** | Low | **BASELINE ENABLER** — Required to fulfill `R1` & `R9` cleanly without overwriting raw text. |
| **IC-15** | Atomic Deliverable Decomposition & Measurable "Definition of Done" | Research | 80.0 | 8.0 | 7.5 | 8.5 | **24.0** | Low | **BASELINE ENABLER** — Core structure for `R10` Deliverables Checklist. |
| **IC-08** | AI-Slop / AI-Bloated Brief Detector (Buzzword-to-Fact Ratio) | Research | 82.5 | 9.0 | 7.5 | 8.0 | **24.5** | Med | **ROUND 3 STRETCH / PREFILL** — Include as Prefill #3 + deterministic Bloat Risk badge inside Slot 2/Completeness without overclaiming "AI authorship." |
| **IC-07** | Client-vs-Freelancer Responsibility & Asset Ownership Matrix | Research | 79.3 | 7.5 | 7.0 | 8.0 | **22.5** | Low | **ROUND 3 POLISH** — Clean compact table inside Editable Brief (`R2`/`R7`). |
| **IC-16** | Revision Policy & Feedback-Consolidation Guardrail Generator | Research | 78.0 | 7.0 | 6.5 | 7.5 | **21.0** | Low | **ROUND 3 POLISH** — Lightweight deterministic slot check inside `IC-10` (2–3h). |
| **IC-22** | Local-First Privacy Architecture + Secret Redaction + Open Export | Research | 75.3 | 7.0 | 7.0 | 8.0 | **22.0** | Low | **ROUND 3 POLISH** — Easy trust win (regex secret redactor + `.md`/`.json` export). |
| **IC-17** | Timeline Feasibility & Dependency-Gated Milestone Checker | Research | 73.5 | 7.0 | 6.5 | 7.0 | **20.5** | Med | **DEFER (Partial in Slot 2)** — Keep deterministic date extraction & conflict checks inside Slot 2; defer full dependency Gantt logic. |
| **IC-21** | Two-Stage Specialized Pipeline (Extractor + Skeptical Critic LLM) | Research | 73.3 | 8.0 | 6.5 | 6.5 | **21.0** | High | **REJECT FOR CORE / OPTIONAL TOGGLE** — Doubles latency and token failure surface during live demo; deterministic grounding (`Slot 1`) achieves stronger, faster guarantees. |
| **IC-19** | Neutral Change-Request & Scope-Guard Comparison Framing (Post-Kickoff) | Research | 72.8 | 7.5 | 5.5 | 7.0 | **20.0** | High | **DEFER TO POST-HACKATHON ROADMAP** — 8–10h effort outside pre-project brief review scope; risks diluting Round 2 core polish. Great Round 3 Roadmap item! |

---

## 3. Independent Audit of Existing Proposed Improvements (A, B, C) vs. Best Alternatives

To eliminate confirmation bias, each of the three originally proposed improvements (`IC-01`, `IC-02`, `IC-03`) was audited against the strongest research-backed challengers.

### Slot 1 Audit: Proposed A (`IC-01` Evidence Traceability) vs. `IC-05` (Abstention State Machine) & `IC-04` (ISO 29148 Smells)
- **Raw Proposed A Weakness:** If implemented *only* as "display a quote pill and highlight it on click," Proposed A is merely a **cosmetic UI feature**. As proven by **ALCE** (Gao et al., EMNLP 2023 — ~50% incomplete citation support) and `epifaneia/reqif-extractor` (167/170 fabricated IDs in unguarded runs), LLMs frequently paraphrase or invent quotes. Without deterministic enforcement, Proposed A can silently display a hallucinated quote or allow an ungrounded claim to remain `Confirmed`.
- **Challenger Comparison:** `IC-05` (Evidence-Gated Abstention State Machine, **89.0**) and `IC-04` (Deterministic ISO 29148 Smell Pre-Scanner, **88.8**) are the two highest-reliability research innovations, but neither is as visually electrifying in a 10-second demo as clicking a claim and watching the exact original client phrase illuminate (`IC-01`, **89.8**).
- **Independent Judge Decision:** **UPGRADE (Keep Proposed A + Fuse `IC-05`, `IC-04`, and `IC-20`)** → **Improvement 1: Verifiable Evidence Traceability & Anti-Hallucination Grounding Gate.**
  - *Why this wins:* It unites the #1, #2, and #3 ranked innovations into one coherent engineering subsystem: deterministic 3-tier substring offset verification (`IC-01`) + hard automatic downgrade of unverified `Confirmed` claims (`IC-05`) + offline word-boundary ISO 29148 smell scanning (`IC-04`) + unseen number/tool novelty alerting (`IC-20`), surfaced via a live **"Guardrail Activity"** pill.

### Slot 2 Audit: Proposed B (`IC-02` Conflict Detection) vs. `IC-06` (Out-of-Scope Shield) & `IC-08` (AI-Bloated Brief Detector)
- **Raw Proposed B Weakness:** Pure LLM contradiction detection is notoriously prone to **false positives** (flagging normal complementary features as "conflicts") and **hallucinated explanations**. This is why `IC-02` scored only **8.0/10** on Reliability and ranked #10 (83.5) in the unweighted Phase 9 table.
- **Challenger Comparison:** `IC-06` (Out-of-Scope Shield, **85.5**) and `IC-08` (AI-Bloated Brief Detector, **82.5**) are strong alternatives. However:
  1. `07_Repository_Source_Audit.md` proved **0 / 9 (0%)** audited LLM GitHub repos perform cross-clause semantic contradiction detection, and `05_Competitor_Feature_Matrix.md` proved only **2 / 31 (6%)** commercial products (enterprise quote-only `Visure Vivia` and `QVscribe`) do it reliably.
  2. Contradiction detection is an explicit BriefReady core requirement (**R6**). Dropping it from the flagship three would surrender BriefReady's single widest technical moat over `ScopeAI`, `ChatPRD`, and all 6 CodeOfDuty clones.
  3. Meanwhile, `IC-06` fits even *more* naturally as the direct output of Slot 3's disambiguation loop!
- **Independent Judge Decision:** **UPGRADE (Keep Proposed B + Harden via ALICE Hybrid Comparators & Dual-Quote Grounding Gate)** → **Improvement 2: Hybrid Dual-Quote Contradiction & Scope-Clash Detector.**
  - *Why this wins:* By combining deterministic date/currency/numeric comparators with a **dual-quote-gated NLI pass** (modeled on **ALICE**, Gärtner & Göhlich 2024 — ~99% accuracy) where *both* `Quote A` and `Quote B` must pass Improvement 1's verbatim substring verifier, false positives collapse, zero-conflict briefs cleanly return `0 conflicts`, and clicking a red Side-by-Side Conflict Card highlights *both* clashing phrases simultaneously in the raw text.

### Slot 3 Audit: Proposed C (`IC-03` Interactive Scope Resolution) vs. `IC-09` (EVPI Clarification Composer) & `IC-06` (Explicit Out-of-Scope Shield)
- **Raw Proposed C Weakness:** As a standalone UI, "click Option A or Option B to resolve ambiguity" repeats verified winner `ScopeAI`'s exact flaw (`02_Hackathon_Winners.md`): **it assumes the freelancer already knows the answer**, when in real life the *client* must answer over WhatsApp or Email (`P25`, `P29`, `P39`). Furthermore, clicking Option A without explicitly locking Option B as *excluded* leaves the door wide open to `C9` ("I thought X was included" — 31.1% of real user disputes).
- **Challenger Comparison:** `IC-09` (EVPI-Ranked Clarification Composer, **86.8**, #4) and `IC-06` (Explicit Out-of-Scope Shield, **85.5**, #5) both outscored raw `IC-03` (**84.5**, #7) on real-world utility and reliability—yet neither alone has `IC-03`'s live interactive "click → state flips from Amber to Green → Readiness Score jumps" demo magic.
- **Independent Judge Decision:** **UPGRADE & MERGE (Proposed C `IC-03` + `IC-09` EVPI Composer + `IC-06` Out-of-Scope Shield)** → **Improvement 3: Interactive Scope Resolution Loop with EVPI Client Composer & Out-of-Scope Shield.**
  - *Why this wins:* It closes the complete real-world human-in-the-loop cycle:
    1. Surfaces **"Two Possible Builds"** (`Option A: Lean` vs. `Option B: Expanded`) for high-risk `Unclear` items.
    2. Deterministically ranks all blockers by **EVPI** (`P0 Contradiction → P1 Missing Blocker → P2 Unclear → P3 Operational`) and generates a **1-click Copy-Ready Email / WhatsApp Message** (capped at Top 5 blockers) with those exact A/B options so the client can reply in 30 seconds (`IC-09`).
    3. When the freelancer logs the client's reply (1-click select or custom text), the chosen build promotes live to **`Confirmed (Client/Human Verified)`**, the **unchosen build automatically locks into the `"Explicitly Out-of-Scope / Not Included"` shield** (`IC-06`), and the deterministic Readiness Score (`IC-11`) recalculates live!

---

## 4. Critical Judge Simulation: Top 10 Concrete Reasons BriefReady Could LOSE (Rounds 1–3)

Below is a brutal adversarial simulation of the **10 most likely failure modes** that would cause a senior Code of Duty judge to penalize or eliminate BriefReady, paired with mandatory pre-emptive mitigations.

| # | Failure Mode / Why BriefReady Could Lose | Target Round & Rubric Damage | Exact Judge Thought Process | Pre-Emptive Mitigation (Mandatory Before Demo) |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **"This is just a ChatGPT/Gemini wrapper with nice CSS"** | Round 1 (-15 Orig, -15 Tech Plan); Round 2 (-20 Tech Depth) | *"They sent the pasted text to Gemini with a big prompt and rendered the JSON in Tailwind cards. Where is the actual engineering?"* | Lead with the **Deterministic-First Hybrid Architecture**: show the `<5 ms` offline ISO 29148 smell scanner, 3-tier substring offset verifier, automatic hallucination downgrade counter ("Guardrail Activity"), deterministic EVPI ranker, and transparent Readiness Score math. Expose a compact **Pipeline Inspector** (`Pre-Scan: 3ms \| AI: 1.6s \| Grounding Gate: 2ms`). |
| **2** | **"Looks identical to the 6 existing CodeOfDuty / HackWithPune BriefReady repos"** | Round 1 (-15 Orig); Round 3 (-15 Improvements) | *"I already judged 4 BriefReady clones with Readiness Score + 3 colored buckets + PDF export. Why is this one special?"* | Explicitly differentiate via the **3 Upgraded Improvements**: (1) Click-to-highlight `[start, end]` spans with proven auto-downgrade of fabricated quotes, (2) ALICE-style dual-quote side-by-side Conflict Cards highlighting *both* clashing spans simultaneously, and (3) Interactive "Two Possible Builds" where picking Option A auto-locks Option B into the **Explicit Out-of-Scope Shield** + EVPI WhatsApp/Email composer. |
| **3** | **LLM hallucinates or slightly alters a quote during the live demo** | Round 2 (-25 Tech Depth & Reliability); Round 3 (-20 Reliability) | *"Wait—their 'Confirmed' item quotes 'mobile app included', which isn't even in the email I just pasted! Their core promise is broken."* | Enforce **Improvement 1's hard deterministic invariant**: run 3-tier matching (`exact` → `normalized` → `fuzzy ≥0.88`) against the immutable raw text. Any `Confirmed` claim failing verification is **100% deterministically downgraded** to `Unclear (Unverified Quote)` before rendering. Prove it with a unit-tested sabotage mock. |
| **4** | **JSON parse failure, API 429 rate limit, or timeout crashes the live demo** | Round 2 (-30 Workflow, -25 Reliability); Round 3 (-20 Reliability) | *"I pasted a messy WhatsApp dump and got a blank screen / infinite spinner / 500 error. Next team."* | Enforce strict Zod/Pydantic validation + **1 bounded schema-repair retry** + **Zero-Key Offline Deterministic Fallback (`IC-13`)**: if the LLM times out (>12s) or rate-limits, seamlessly render the deterministic smell scan, extracted dates/budgets, 10-slot missing checklist, and template questions with a non-blocking `Offline Deterministic Mode` banner. |
| **5** | **Contradiction detector triggers embarrassing false positives (or misses obvious clashes)** | Round 2 (-15 Improvements); Round 3 (-20 Improvements & Reliability) | *"It flagged 'need a website' and 'need a logo' as a contradiction! Clearly prompt hallucination."* | Implement **Improvement 2's dual-gate**: (a) deterministic date/currency/numeric comparators for exact clashes, (b) strict 4-category conflict taxonomy (`Timeline vs. Scope`, `Budget vs. Scope`, `Logical Exclusion`, `Conflicting Metric`), (c) mandatory **two distinct verified verbatim quotes**, and (d) explicit test assertion verifying a clean brief returns **0** conflicts. |
| **6** | **Alert fatigue from naive regex smell matching (the `NALABS` bug)** | Round 2 (-10 Usability, -10 Tech Depth) | *"Why did it highlight 'order' as an ambiguous 'or' conjunction and flag 'please' as a defect? This is noisy junk."* | Use strict **word-boundary regexes (`\b...\b`)** + exclude polite conversational filler (`please`, `thanks`, `hope you're well`) + tier smells into `High Risk` vs. `Advisory`. Verify with unit tests (`"order"` ≠ `"or"`, `"cancel"` ≠ `"can"`). |
| **7** | **Scope bloat / half-finished extra tabs (the `scoper` anti-pattern)** | Round 1 (-10 Feasibility); Round 2 (-20 Progress); Round 3 (-15 Completeness) | *"They added invoicing, Slack OAuth, audio upload, and a node graph, and half the buttons throw 404s or do nothing."* | Enforce strict **Deliberate Exclusions** (`10_Competitive_Gaps.md` Section 8): zero payments, zero e-signatures, zero OAuth, zero faked image/PDF uploads, zero node canvases. Nail the **single-screen paste → audit → resolve → copy/export** loop at 100% polish. |
| **8** | **Weak differentiation from verified winners `ScopeAI` and `TuyDui`** | Round 1 (-10 Orig); Round 3 (-15 Real-World Fit) | *"How is this better than ScopeAI's SOW chat or ChatPRD?"* | Explicitly contrast in pitch & README: `ScopeAI`/`ChatPRD` *invent* assumptions and assume the freelancer already knows the answers; BriefReady **preserves immutable original wording, blocks ungrounded facts mathematically, detects paired-quote contradictions, and generates a 1-click WhatsApp/Email message to get answers from the client**. |
| **9** | **Friction-heavy demo forcing judges to type a messy brief from scratch or log in** | Round 2 (-10 Usability); Round 3 (-15 Usability) | *"It asked me to create an account and then gave me an empty text box. I typed 'build app' and got a boring result."* | Ship **Zero-Login Instant Guest Mode** + **3 One-Click Realistic Messy-Brief Prefill Cards (`IC-18`)**: (1) Rambling WhatsApp Voice-Note Transcript, (2) Contradictory Founder Email (Budget/Date Clash), (3) AI-Bloated "Fake-Complete" Brief—while keeping the box 100% editable for custom judge inputs. |
| **10** | **Zero automated tests and weak Round 3 documentation/roadmap** | Round 2 (-10 Reliability); Round 3 (-15 Docs & Roadmap, -10 Reliability) | *"4 out of 10 GitHub repos in this space have zero tests. How do I know their guardrails actually work beyond the happy path?"* | Ship a **Golden Benchmark & Sabotage Test Suite (`IC-14`)** runnable offline in `<3 seconds` (`npm test` / `pytest`) with ≥25 passing assertions proving: 0% substring false positives, 100% auto-downgrade of fabricated quotes, 2/2 planted contradictions caught, 0 false positives on clean briefs, and offline fallback HTTP 200. Pair with a concise architecture diagram and honest post-hackathon roadmap (`IC-19` change-order diffing, MCP server, client magic-link portal). |

---

## 5. Projected Score Impact Summary (Baseline Clone vs. Upgraded BriefReady)

| Rubric Round | Typical CodeOfDuty BriefReady Clone | BriefReady with Final 3 Upgraded Improvements + Baseline Enablers | Primary Point Drivers |
| :--- | :---: | :---: | :--- |
| **Round 1 (100 pts)** | ~66 / 100 | **92–96 / 100** | Real pain stats (`N=45`), explicit deterministic vs. LLM plan, clear differentiation vs. 6 clones, disciplined exclusions. |
| **Round 2 (100 pts)** | ~60 / 100 | **90–95 / 100** | Zero-crash offline fallback, verified 3 named improvements live, 5-second prefill demo, automated tests. |
| **Round 3 (100 pts)** | ~64 / 100 | **92–97 / 100** | Closed-loop HITL resolution + Out-of-Scope Shield + Copy-ready WhatsApp/Email + sabotage-tested reliability + crisp docs. |
