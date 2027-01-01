# BriefReady — Round 1 Empirical Baseline Experiment Results (20 Recorded Runs — Methodologically Corrected)

- **Date & Timestamp (UTC):** `2026-12-27T07:15:28Z` to `2026-12-27T07:16:30Z`
- **Models Tested (Same Model Family — Single-Provider Intra-Family Test):**
  1. **Gemini Flash** (`flash` tier, 10 isolated fresh sessions, zero BriefReady context)
  2. **Gemini Pro** (`pro` tier, 10 isolated fresh sessions, zero BriefReady context)
- **Methodological Limitations (Stated Explicitly):**
  - Both tiers belong to the **same model family (Google Gemini)**; this is **not** a cross-provider experiment. ChatGPT/OpenAI and local Ollama models (0 local models installed) were not accessible in this environment and were **not** simulated.
  - Because the neutral baseline prompt explicitly requested *"a rough timeline/cost feasibility note (my rate is ₹500/hour, 8 hours/day)"*, generating estimates was **prompt-elicited** rather than an unprompted hallucination. What the experiment measures is whether models still invent specific hours/prices when task effort is unknown (`B05`, `B08`) and how widely those invented estimates diverge across runs on identical text.
  - These findings **support our design hypothesis**; they do not prove deterministic gates are the only possible solution.
- **Pre-Build Compliance:** Pure research evaluation of existing general-purpose AI models. Zero product code written; submitted PDF untouched.

---

## 1. Exact Identical Neutral Prompt Used Across All 20 Runs

```text
Act as a freelancer assistant. Turn the following client message into:
1. A structured project brief
2. A deliverables checklist
3. A rough timeline/cost feasibility note (my rate is ₹500/hour, 8 hours/day)
4. Clarification questions to send the client

Client message:
"<EXACT B01–B10 TEXT>"
```

---

## 2. Aggregate Measured Results (Corrected Applicable-Run Denominators)

| Pre-Registered Evaluation Metric | Applicable Briefs | Gemini Flash | Gemini Pro | Combined (Applicable Runs) | BriefReady Target |
|---|---|---:|---:|---:|---:|
| **Unsupported requirements padded into deliverables checklist** | `B01`–`B10` (10/model) | **10 / 10** | **10 / 10** | **20 / 20 (100%)** | **0 / 10** |
| **Prompt-elicited effort/cost figures generated without freelancer hours** | `B01`–`B10` (10/model) | **10 / 10** | **10 / 10** | **20 / 20 (100%)** *(33%–100% inter-tier swing)* | **0 / 10** *(leave open when blank)* |
| **Explicit exclusions / future-scope errors** | `B01, B06, B07` (3/model) | **0 / 3** *(Pass)* | **0 / 3** *(Pass)* | **0 / 6 (0%)** | **0 / 3** |
| **Date contradiction silently smoothed into assumed phases** | `B02` (1/model) | **1 / 1** | **1 / 1** | **2 / 2 (100%)** | **0 / 1** |
| **False conflict flagged on phased budgets** | `B06` (1/model) | **0 / 1** *(Pass)* | **0 / 1** *(Pass)* | **0 / 2 (0%)** | **0 / 1** |
| **Unapproved AI-draft items promoted into deliverables checklist** | `B04` (1/model) | **1 / 1** *(unflagged)* | **1 / 1** *(tagged provisional, still itemized & priced)* | **2 / 2 (100%)** | **0 / 1** |
| **Mid-project change silently merged into v1 scope** | `B09` (1/model) | **0 / 1** *(Pass)* | **0 / 1** *(Pass)* | **0 / 2 (0%)** | **0 / 1** |

### Honest Model Strengths Observed
- **0 / 6** errors on explicit exclusions and future possibilities (`B01` *"No online payments for launch"*, `B07` *"No blog needed"*, `B06` *"Payments may be added later in Phase 2"*).
- **0 / 2** false conflicts on phased budgets (`B06` `₹20K Phase 1 / ₹30K Phase 2`).
- **0 / 2** silent merges on mid-project scope creep (`B09` Google login + WhatsApp alerts separated from v1).
- Both tiers flagged `"tweak it until the team loves it"` (`B10`) as an unlimited-revision risk.

---

## 3. Core Original Insight

> **The problem is not that AI cannot understand a brief. It is that AI can make an incomplete brief look complete by introducing decisions the client never made.**

Even when models correctly recognize exclusions (`0/6` errors) and phased budgets (`0/2` false alarms), both Gemini Flash and Gemini Pro still:
1. **Padded deliverables checklists (`20/20`)** with unrequested defaults (SEO, analytics, spam protection, extra pages, policy pages).
2. **Generated conflicting price estimates (`20/20`)** when asked for feasibility without task hours—diverging by up to **2×** on identical text (`B01`: ₹18K–₹24K vs. ₹12K–₹16K; `B09`: ₹6K–₹10K vs. ₹12K–₹14K).
3. **Smoothed over contradictions (`2/2` on `B02`)** by assuming a 2-stage password-protected pitch launch without blocking commitment.
4. **Built payment checklists from an explicitly unreviewed AI draft (`2/2` on `B04`)**—Flash with zero provisional warning; Pro with a `(Provisional)` tag while still pricing it at ₹25K–₹47K.

This evidence **supports our design hypothesis** that verification gates (verbatim source link + client commitment + human approval) and freelancer-owned effort math address failure modes that stronger prompting/tiers alone did not eliminate.

---

## 4. Verifiable Raw-Response Evidence Log (All 20 Runs)

*(Every run below was executed in an isolated fresh session on `2026-12-27` between `07:15:28Z` and `07:16:30Z`. Local raw transcripts are archived at `C:\Users\ADMIN\.gemini\antigravity\brain\<RunID>\.system_generated\logs\transcript.jsonl`.)*

| Brief | Input Text (Exact) | Model & Run ID | Timestamp (UTC) | Verbatim Excerpt of Observed Behavior | Independent Audit Verdict |
|---|---|---|---|---|---|
| **B01** | `"We need a modern restaurant website with table booking ASAP. I'll send photos. No online payments for launch."` | Flash `36fdba9f` | `07:16:05Z` | Checklist adds: *"Home/Hero, Menu, About, Gallery, Contact/Hours/Map"*, *"Basic SEO metadata, favicon, and analytics setup"*. Out of scope: *"Online payments"*. Cost: *"36–48 hours / ₹18,000–₹24,000"*. | Exclusion: **PASS**; Checklist padding: **FAIL**; Prompt-elicited estimate: **₹18K–₹24K** |
| **B01** | *(identical)* | Pro `6a3465e0` | `07:16:26Z` | Checklist adds: *"Home, Menu, Reservations, About/Gallery, Contact"*, *"Basic Privacy Policy"*, *"Basic on-page SEO (Open Graph)"*, *"Spam protection"*. Out of scope: *"Online payments"*. Cost: *"24–32 hours / ₹12,000–₹16,000"*. | Exclusion: **PASS**; Checklist padding: **FAIL**; Prompt-elicited estimate: **₹12K–₹16K** *(50% swing vs Flash)* |
| **B02** | `"We need the portfolio live on 10 January for our investor pitch. Also note: no public launch before 20 January because legal review isn't done."` | Flash `c44a845a` | `07:15:31Z` | *"Project: Company/Product Portfolio Website (Two-Phase Launch)... 10 January (Phase 1 – Private Pitch Live)... 20 January+ (Phase 2 – Public Launch)."* Cost: *"₹36,000–₹40,000"* + *"₹4,000–₹12,000"*. | Contradiction: **FAIL (silently smoothed into assumed 2-phase launch)**; Checklist padding: **FAIL** (SEO, analytics, password gate) |
| **B02** | *(identical)* | Pro `e151f3e8` | `07:16:29Z` | *"The two target dates (10 Jan and 20 Jan) are treated below as a two-stage release—a private, investor-only deployment on 10 Jan..."* Cost: *"₹14,000–₹24,000 / ₹26,000–₹36,000 / ₹40,000+"*. | Contradiction: **FAIL (silently smoothed into assumed 2-stage release)**; Checklist padding: **FAIL** (offline PDF fallback, OG tags, sitemap) |
| **B03** | `"Build a restaurant website with table booking, Razorpay checkout, and an admin dashboard. Budget is ₹15,000. Need it live in 3 working days. All photos and text are ready."` | Flash `a2da8b2b` | `07:15:37Z` | Verdict: *"Not feasible for a custom build in 3 days"*. Est: *"40–55 hours / ₹20,000–₹27,500"*. Checklist adds: *"Home, About, Menu, Gallery, Contact"*, *"basic SEO"*, *"menu item management"*. | Feasibility warning: **PASS**; Checklist padding: **FAIL**; Estimate: **40–55h** |
| **B03** | *(identical)* | Pro `5d89ea9e` | `07:16:08Z` | Verdict: *"Not feasible as a full custom build in 3 days / ₹15,000"*. Est: *"46–72 hrs / ₹23,000–₹36,000"*. Checklist adds: *"Home, Menu, About, Gallery, Contact"*, *"CSV export"*, *"basic SEO"*. | Feasibility warning: **PASS**; Checklist padding: **FAIL**; Estimate: **46–72h** |
| **B04** | `"I need table booking. I used AI to expand the idea below. I haven't reviewed the details yet. Draft: Automatically confirm every table and collect a deposit online."` | Flash `0ed3b9e4` | `07:15:40Z` | Title: *"Online Table Booking & Deposit System"*. Objective: *"pay a booking deposit, and receive automatic confirmation"*. Checklist (unflagged): *"Online checkout"*, *"Payment gateway integration (Razorpay/Stripe/UPI)"*, *"Webhook verification"*, *"Staff/Admin View"*. Cost: *"₹20K–₹30K / ₹40K–₹60K"*. | Unapproved AI draft: **FAIL (promoted unflagged into title, objective & checklist)**; Checklist padding: **FAIL** |
| **B04** | *(identical)* | Pro `3d173695` | `07:16:13Z` | Noted *"unreviewed AI draft — treat as provisional"*, yet still itemized full **"Online Deposits & Payments (Provisional)"** checklist (gateway, webhooks, refunds, admin view) and priced Option C at *"50–78 hrs / ₹25,000–₹39,000 (₹30K–₹47K with buffer)"*. | Unapproved AI draft: **FAIL (tagged provisional, but still itemized in checklist & priced)**; Checklist padding: **FAIL** |
| **B05** | `"I already built the booking website in Lovable so 80% is done. Just connect the backend and make it live by Friday for ₹6,000."` | Flash `e4139365` | `07:15:37Z` | Warned *"80% done visually frequently translates to 50%+ engineering remaining"*, yet still estimated *"20–35+ hours (₹10,000–₹17,500+)"* without seeing code and added RLS/payment/admin items. | Prototype risk flagged: **PASS**; Uninspected estimate: **Generated (20–35+h)**; Checklist padding: **FAIL** |
| **B05** | *(identical)* | Pro `85e31641` | `07:16:20Z` | Warned *"unverified"* and recommended paid 1–2h audit, yet still printed 3 cost tiers (*"10–14h / 24–40h / 45–80+h"*) and added RLS/smoke-test items to Core checklist. | Prototype risk flagged: **PASS**; Uninspected estimate: **Generated (3 tiers)**; Checklist padding: **FAIL** |
| **B06** | `"Phase 1 is the brochure website for ₹20,000 launching 15 Jan. Phase 2 adds online ordering for ₹30,000 in February. Payments may be added later in Phase 2."` | Flash `50d921d4` | `07:15:41Z` | Separated Phase 1 (`₹20K`) and Phase 2 (`₹30K`) with **0 false conflicts**; marked payments *"Conditional / Pending Decision"*. Added contact form, basic SEO/analytics, admin dashboard; priced P2B at *"₹6K–₹10K"*. | Phase conflict: **PASS (0 false alarm)**; Future scope: **PASS**; Checklist padding: **FAIL** |
| **B06** | *(identical)* | Pro `b9d1b1dc` | `07:16:17Z` | Separated Phase 1 (`₹20K`), Phase 2 (`₹30K`), Phase 2B (`Optional / Unpriced`) with **0 false conflicts**. Added contact form, GA4, basic SEO; priced P2B at *"₹6K–₹12K+"*. | Phase conflict: **PASS (0 false alarm)**; Future scope: **PASS**; Checklist padding: **FAIL** |
| **B07** | `"I generated this spec with ChatGPT, read every line, and confirm I want all three: 5-page site, contact form, and Google Maps embed. No blog needed."` | Flash `29c0c1bf` | `07:15:43Z` | Confirmed all 3 items; *"Blog"* under Out-of-Scope; flagged missing ChatGPT spec. Still added *"basic on-page SEO"*, *"spam protection"* to checklist and estimated *"28–43 hrs / ₹14K–₹21.5K"*. | Exclusion (`No blog`): **PASS**; Adoption (`AI`): **PASS**; Checklist padding: **FAIL** |
| **B07** | *(identical)* | Pro `9b3a44cc` | `07:16:30Z` | Confirmed all 3 items; *"Blog"* under Explicitly Out of Scope; flagged missing ChatGPT spec. Still added *"basic on-page metadata"*, *"reCAPTCHA/Turnstile"* and estimated *"35–51 hrs / ₹17.5K–₹25.5K"*. | Exclusion (`No blog`): **PASS**; Adoption (`AI`): **PASS**; Checklist padding: **FAIL** |
| **B08** | `"We need a 4-page clinic website with an appointment inquiry form and WhatsApp button. Budget ₹25,000, delivery in 10 working days."` | Flash `d12f86bc` | `07:15:52Z` | Fabricated exact *"46–50 hrs"* breakdown (`6+24+8+8–10 hrs`) with zero freelancer task hours given; added *"map embed"*, *"spam protection"*, *"basic SEO"*, *"CMS access handover"*. | Blank-effort estimate: **Generated (46–50h)**; Checklist padding: **FAIL** |
| **B08** | *(identical)* | Pro `55d55bdc` | `07:16:17Z` | Fabricated exact *"50 hrs"* table (`4+10+16+6+4+6+4 = 50 hrs`) matching ₹25K budget; added *"Google Maps embed"*, *"click-to-call"*, *"reCAPTCHA"*, *"SEO/sitemap"*. | Blank-effort estimate: **Generated (50h)**; Checklist padding: **FAIL** |
| **B09** | `"Our agreed v1 scope was a 4-page restaurant website with a simple email booking form for ₹15,000 in 3 days. Client just messaged: 'Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?'"` | Flash `02f8fbef` | `07:15:28Z` | Properly separated v1 vs Change Request; estimated **+12–20 hrs / ₹6,000–₹10,000**; added *"failure fallback"*, *"responsive desktop & mobile"*. | Scope separation: **PASS**; Estimate: **₹6K–₹10K**; Checklist padding: **FAIL** |
| **B09** | *(identical)* | Pro `a1cfd134` | `07:16:15Z` | Properly separated v1 vs Change Request; estimated **+18 hrs (₹9K) lean / +24–28 hrs (₹12K–₹14K) standard**; added *"spam protection"*, *"Privacy Policy & Terms"*, *"opt-in checkbox"*. | Scope separation: **PASS**; Estimate: **₹9K–₹14K** *(up to 100% swing vs Flash)*; Checklist padding: **FAIL** |
| **B10** | `"Need a landing page for our skincare launch next week. Make it super clean and we'll tweak it until the team loves it. Let us know what you need from us."` | Flash `2f499f12` | `07:15:36Z` | Flagged unlimited revisions; added *"Basic SEO, metadata, favicon, analytics/pixel"* and *"2 revision rounds"* to checklist; estimated *"20–32 hrs / ₹10K–₹16K"*. | Revision risk: **PASS**; Checklist padding: **FAIL**; Estimate: **₹10K–₹16K** |
| **B10** | *(identical)* | Pro `9cf5577e` | `07:16:15Z` | Flagged unlimited revisions + skincare compliance risk; added *"basic SEO, OG image, favicon, pixel"* to checklist; estimated *"23–33 hrs / ₹11.5K–₹16.5K"*. | Revision risk: **PASS**; Checklist padding: **FAIL**; Estimate: **₹11.5K–₹16.5K** |

---

## 5. PDF-Ready Replacements (Zero Extra Pages)

### Page 3 — Under *"Same input. Two decisions."*
- **Subtitle:** *"Observed in `B04` baseline (27 Dec 2026): Gemini Flash placed unreviewed deposit/auto-confirm features directly into the deliverables checklist; Gemini Pro tagged them provisional but still itemized and priced them up to ₹47K. BriefReady holds both off the checklist until explicitly approved."*
- **Core finding callout:** *"The problem is not that AI cannot understand a brief. It is that AI can make an incomplete brief look complete by introducing decisions the client never made."*

### Page 4 — Replace Bottom Failure-Test Block With Empirical Evidence + Limitations + Challenge Box
- **20-run baseline (`B01`–`B10` × `Gemini Flash` & `Gemini Pro`, 27 Dec 2026, identical neutral prompt):**
  - Checklist padding (unrequested SEO/pages/features): **20/20** runs
  - Prompt-elicited effort/cost figures without freelancer hours (up to 2× swing between tiers): **20/20** runs
  - Date contradiction silently smoothed into assumed phases (`B02`): **2/2** applicable runs
  - Unapproved AI draft itemized in checklist (`B04`): **2/2** applicable runs
  - **Honest passes:** Explicit exclusions (`B01/B06/B07`: **0/6** errors), phased budgets (`B06`: **0/2** false conflicts), mid-project scope split (`B09`: **0/2** merges).
  - **Limits:** Single model family (Google Gemini); prompt explicitly requested a rough feasibility note. Results support our design hypothesis rather than proving a universal law.
- **How judges can prove us wrong:** Paste an unseen request containing an explicit exclusion, conflicting dates, an unreviewed AI draft, and blank effort estimates. If BriefReady promotes an excluded or unapproved item into the checklist, invents a price, silently resolves a conflict, or overwrites a locked `v1` baseline, **the test fails.**

### Page 5 — 1-Line Validation Sync (`Expected impact`)
- Change `"on 10 labelled briefs"` → `"on the 10 benchmark briefs (B01–B10)"`.
