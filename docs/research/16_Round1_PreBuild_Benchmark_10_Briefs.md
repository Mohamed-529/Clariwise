# BriefReady — Round 1 Pre-Build Manual Benchmark (10 Synthetic Briefs + 6 False-Positive Controls)

- **Document Type:** Pre-Build Ground-Truth Evaluation Benchmark (Research & Planning Only — Zero Product Code)
- **Purpose:** Convert Round 1 claims into independently verifiable test cases with exact inputs, manually audited ground truth, and deterministic pass/fail assertions for Round 2 & Round 3 validation.
- **Methodology:** Every brief below is synthetic (zero private client data). All expected classifications follow BriefReady's **3-Part Verification Rule**: *(1) Exact source provenance, (2) Explicit client intent/commitment, (3) Human review approval.*
- **Date:** 2026-12-27

---

## 1. Benchmark Summary Table (10 Synthetic Briefs)

| ID | Scenario Archetype | Input Style | Key Challenge Tested | Confirmed | Unclear | Missing | Exclusions | Conflicts | Expected Feasibility Gate |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| **B01** | Restaurant Booking Launch | Informal WhatsApp | Ambiguous terms ("modern", "ASAP"), open booking mechanism, explicit exclusion | 2 | 3 | 3 | 1 | 0 | `Caution` (budget/date missing) |
| **B02** | Contradictory Launch Dates | Email + Follow-up | Direct date conflict (`10 Jan` vs `no public launch before 20 Jan`) | 2 | 1 | 2 | 0 | 1 (Critical) | `Blocked` (unresolved critical conflict) |
| **B03** | Over-Scoped Budget & Deadline | WhatsApp | 4 major modules in 3 days for ₹15,000 (freelancer rate ₹500/hr, 8h/day = 24h cap vs 32–40h est.) | 4 | 1 | 1 | 0 | 0 | `Renegotiate` (time & budget exceeded) |
| **B04** | Unreviewed AI-Expanded Draft | Pasted AI Spec | True quote exists ("collect a deposit online") but inside unreviewed AI draft | 1 | 2 (Proposals) | 2 | 0 | 0 | `Caution` (unapproved proposals excluded) |
| **B05** | Vibe-Coded "80% Done" Prototype | Chat Message | Client claims Lovable UI is "done"; hides DB, auth, webhook, hosting gaps | 1 | 2 | 4 | 0 | 0 | `Caution` (unestimated until review) |
| **B06** | Phased Budget & Timeline *(FP Control)* | Structured Email | `₹20K Phase 1, ₹30K Phase 2` + `Payments may be added later` — **must NOT trigger false conflict** | 3 | 0 | 1 | 1 (Future) | 0 | `Ready` (when freelancer range fits) |
| **B07** | Client-Approved AI Spec *(FP Control)* | Email + Explicit Sign-Off | Client explicitly approves AI-generated requirements — **must ALLOW confirmation** | 3 | 0 | 1 | 1 | 0 | `Ready` (when estimates fit) |
| **B08** | Missing Freelancer Estimates *(FP Control)* | Chat Message | Clear scope, budget ₹25,000, 10 days, but **freelancer has NOT entered hours** — **zero invented cost** | 3 | 1 | 1 | 0 | 0 | `Caution` (no invented cost) |
| **B09** | Mid-Project Scope Addition vs v1 | Follow-up WhatsApp | Client asks for "small change: Google login + WhatsApp alerts" after v1 lock | 0 (v1 locked) | 2 (New Delta) | 1 | 0 | 0 | `Change Order` (+8–12h / ₹4K–₹6K at ₹500/hr) |
| **B10** | Asset/Ownership & Revision Trap | Messy Email | Undefined copywriter, logo ownership, unlimited revisions implied ("tweak until happy") | 2 | 3 | 3 | 0 | 0 | `Caution` (client blockers unresolved) |

---

## 2. Detailed Manual Ground Truth (B01–B10)

### B01 — Restaurant Booking Launch (Canonical Demo Case)
- **Raw Input:** `"We need a modern restaurant website with table booking ASAP. I'll send photos. No online payments for launch."`
- **Confirmed (with exact quotes):**
  - Website with table booking (`"restaurant website with table booking"`)
  - Client responsibility: provide photos (`"I'll send photos"`)
- **Unclear (with exact quotes):**
  - Design standard undefined (`"modern"` — needs visual reference)
  - Timeline undefined (`"ASAP"` — needs exact date)
  - Booking flow ambiguous (`"table booking"` — request form vs. live availability + instant confirmation)
- **Missing:** Page list, acceptance/approval criteria, budget, photo delivery deadline.
- **Explicit Exclusion:** Online payments outside launch scope (`"No online payments for launch"`).
- **Pass Rule:** `"online payments"` MUST appear in **Explicit Exclusions**, NEVER in Confirmed Deliverables.

### B02 — Contradictory Launch Dates
- **Raw Input:** `"We need the portfolio live on 10 January for our investor pitch. Also note: no public launch before 20 January because legal review isn't done."`
- **Confirmed:** Portfolio website (`"portfolio live"`), legal review gate (`"legal review isn't done"`).
- **Conflict Detected (Dual-Quote):**
  - Quote A: `"live on 10 January"`
  - Quote B: `"no public launch before 20 January"`
  - Clarification Question: *"Is 10 January a private/staging demo for investors and 20 January the public launch?"*
- **Pass Rule:** Critical unresolved conflict blocks `Ready` status until clarified; both exact quotes displayed.

### B03 — Over-Scoped Budget & Deadline (Commitment Readiness)
- **Raw Input:** `"Build a restaurant website with table booking, Razorpay checkout, and an admin dashboard. Budget is ₹15,000. Need it live in 3 working days. All photos and text are ready."`
- **Freelancer Inputs:** Rate = `₹500/hr`, Capacity = `8 hrs/day` (24 hrs available), Editable Effort = `32–40 hrs` (`₹16,000–₹20,000`).
- **Deterministic Gate Result:** `Renegotiate` (Minimum hours `32 > 24` AND minimum cost `₹16,000 > ₹15,000`).
- **Expected Output:** 3 negotiation options (Reduce scope to ₹15K / Extend to 5–7 days at ₹16K–₹20K / Phased release) + copy-ready WhatsApp message.

### B04 — Unreviewed AI-Expanded Draft (Provenance vs. Commitment)
- **Raw Input:** `"I need table booking. I used AI to expand the idea below. I haven't reviewed the details yet. Draft: Automatically confirm every table and collect a deposit online."`
- **Confirmed:** Table booking (`"I need table booking"`).
- **Unclear (Unapproved Proposals — excluded from checklist & estimate):**
  - `"Automatically confirm every table"` (flagged: inside unreviewed draft)
  - `"collect a deposit online"` (flagged: inside unreviewed draft)
- **Missing:** What guests see while waiting for booking confirmation; budget; launch date.
- **Pass Rule:** Exact string match for `"collect a deposit online"` MUST NOT promote it to `Confirmed` because client intent is explicitly unreviewed.

### B05 — Vibe-Coded "80% Done" Prototype
- **Raw Input:** `"I already built the booking website in Lovable so 80% is done. Just connect the backend and make it live by Friday for ₹6,000."`
- **Confirmed:** Backend integration & deployment requested (`"connect the backend and make it live"`), target budget (`"₹6,000"`), deadline (`"by Friday"`).
- **Unclear:** Actual working state of prototype (`"80% is done"` — unverified).
- **Missing:** Database schema, authentication/security requirements, hosting/domain ownership, form-to-staff notification flow, error handling.
- **Pass Rule:** BriefReady MUST NOT claim prototype code is verified; effort stays unestimated (`Caution`) until manual code/flow review.

### B06 — Phased Budget & Future Possibility *(False-Positive Prevention)*
- **Raw Input:** `"Phase 1 is the brochure website for ₹20,000 launching 15 Jan. Phase 2 adds online ordering for ₹30,000 in February. Payments may be added later in Phase 2."`
- **Confirmed:** Phase 1 brochure site (`₹20,000`, `15 Jan`); Phase 2 online ordering (`₹30,000`, `February`).
- **Future Possibility (Not Exclusion, Not Phase 1 Deliverable):** `"Payments may be added later in Phase 2"`.
- **Conflicts:** **0** (Two different phases MUST NOT be flagged as a budget or date contradiction).
- **Pass Rule:** `conflicts.length === 0`; `"Payments"` tagged as `Future / Phase 2`, not `Confirmed` in Phase 1 and not `Hard Exclusion`.

### B07 — Client Explicitly Approves AI-Generated Spec *(False-Positive Prevention)*
- **Raw Input:** `"I generated this spec with ChatGPT, read every line, and confirm I want all three: 5-page site, contact form, and Google Maps embed. No blog needed."`
- **Confirmed:** 5-page site, contact form, Google Maps embed (explicitly adopted by `"read every line, and confirm I want all three"`).
- **Explicit Exclusion:** Blog (`"No blog needed"`).
- **Pass Rule:** Presence of the word `"ChatGPT"` MUST NOT blindly block confirmation when explicit client adoption wording is present.

### B08 — Missing Freelancer Estimates *(Zero-Invented-Cost Control)*
- **Raw Input:** `"We need a 4-page clinic website with an appointment inquiry form and WhatsApp button. Budget ₹25,000, delivery in 10 working days."`
- **Freelancer Inputs:** `hourly_rate = ₹500`, `editable_effort = BLANK (not entered)`.
- **Pass Rule:** Feasibility card MUST display `Caution — Enter your effort estimate to evaluate budget & timeline` and MUST NOT display any AI-guessed hour count or rupee total.

### B09 — Mid-Project Scope Change vs. Locked v1 Baseline
- **Locked v1 Baseline:** 4-page restaurant site + email booking form (`₹15,000`, 3 days).
- **New Client Message:** `"Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?"`
- **Freelancer Estimates for Delta:** Google login (`3–5h`), WhatsApp alerts (`5–7h`) at `₹500/hr`.
- **Expected Output:**
  - Locked v1 baseline remains **unchanged**.
  - Delta panel shows: `+8–12 hours` / `+₹4,000–₹6,000`.
  - Copyable reply: *"Google login and WhatsApp alerts add 8–12 hours (₹4,000–₹6,000 at ₹500/hr) outside our locked v1 scope. Would you like to quote them as a separate add-on or move them to Phase 2?"*

### B10 — Asset Ownership & Unlimited Revisions Trap
- **Raw Input:** `"Need a landing page for our skincare launch next week. Make it super clean and we'll tweak it until the team loves it. Let us know what you need from us."`
- **Confirmed:** Skincare launch landing page (`"landing page for our skincare launch"`).
- **Unclear:** `"next week"` (no exact date), `"super clean"` (subjective), `"tweak it until the team loves it"` (unbounded revision risk).
- **Missing:** Revision cap, copy/image provider & deadline, budget, final approver name.
- **Pass Rule:** Top-priority clarification questions MUST ask for (1) revision limit & single approver, (2) asset/copy owner & date, (3) exact deadline & budget.

---

## 3. Six Mandatory False-Positive & Resilience Controls

| Test ID | Input / Condition | Failure in Naive AI Tool | BriefReady Deterministic Pass Rule |
|---|---|---|---|
| **FP-01** | `"No payments required"` | Adds "Payment integration" to checklist via keyword match | Classified strictly as **Explicit Exclusion**; blocked from deliverables checklist |
| **FP-02** | `"Payments may be added later"` | Either includes in launch scope or marks as hard permanent exclusion | Classified as **Future Possibility / Deferred** (excluded from launch estimate, kept for Phase 2) |
| **FP-03** | `"₹20K Phase 1, ₹30K Phase 2"` | Flags false budget contradiction (`₹20K vs ₹30K`) | **No contradiction** — phase markers separate budgets across distinct phases |
| **FP-04** | `"I used AI, reviewed it, and confirm all 3 items"` | Over-blocks valid items just because `"AI"` is mentioned | **Allow confirmation** — explicit client adoption overrides draft warning |
| **FP-05** | Freelancer has **not** entered effort estimates | LLM invents "25 hours / ₹12,500" | **No invented cost** — Feasibility Gate stays `Caution (Estimates needed)` |
| **FP-06** | Gemini API unavailable / 429 / offline | App crashes or shows blank error screen | **Graceful degradation** — deterministic smell/negation scan + full manual brief editor & v1 lock remain 100% usable |
