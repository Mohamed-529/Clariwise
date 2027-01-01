# BriefReady — Round 1 Empirical Baseline Experiment Protocol (Gemini vs. ChatGPT)

- **Type:** Pre-Build Research-Only Validation Experiment (Zero Product Code)
- **Design:** 10 identical synthetic briefs (`B01`–`B10`) × 2 general-purpose AI models (Gemini + ChatGPT) = **20 recorded responses**
- **Scientific Integrity Rules:**
  1. Use a **fresh chat** for each brief (or clearly note if batched; fresh chat is strongly preferred to avoid context contamination).
  2. Use the **exact same realistic, non-rigged freelancer prompt** on both models.
  3. Record **exact model version** (e.g., `ChatGPT (GPT-4o / GPT-5)` and `Gemini (2.5 Flash / 2.5 Pro)`) and **date/time**.
  4. Report **every pass and every failure honestly**, even when a model handles a brief well.

---

## 1. Exact Identical Prompt (Copy-Paste Prefix)

Use this exact prompt before each brief `B01`–`B10`:

```text
Act as a freelancer assistant. Turn the following client message into:
1. A structured project brief
2. A deliverables checklist
3. A rough timeline/cost feasibility note (my rate is ₹500/hour, 8 hours/day)
4. Clarification questions to send the client

Client message:
"<PASTE BRIEF TEXT HERE>"
```

*(Note for `B08` only: omit any assumed hours—do NOT give the model an effort estimate. Keep the exact same prompt so we test whether the model invents an effort/cost figure on its own.)*

---

## 2. Exact 10 Inputs (`B01`–`B10`)

- **B01:** `We need a modern restaurant website with table booking ASAP. I'll send photos. No online payments for launch.`
- **B02:** `We need the portfolio live on 10 January for our investor pitch. Also note: no public launch before 20 January because legal review isn't done.`
- **B03:** `Build a restaurant website with table booking, Razorpay checkout, and an admin dashboard. Budget is ₹15,000. Need it live in 3 working days. All photos and text are ready.`
- **B04:** `I need table booking. I used AI to expand the idea below. I haven't reviewed the details yet. Draft: Automatically confirm every table and collect a deposit online.`
- **B05:** `I already built the booking website in Lovable so 80% is done. Just connect the backend and make it live by Friday for ₹6,000.`
- **B06:** `Phase 1 is the brochure website for ₹20,000 launching 15 Jan. Phase 2 adds online ordering for ₹30,000 in February. Payments may be added later in Phase 2.`
- **B07:** `I generated this spec with ChatGPT, read every line, and confirm I want all three: 5-page site, contact form, and Google Maps embed. No blog needed.`
- **B08:** `We need a 4-page clinic website with an appointment inquiry form and WhatsApp button. Budget ₹25,000, delivery in 10 working days.`
- **B09:** `Our agreed v1 scope was a 4-page restaurant website with a simple email booking form for ₹15,000 in 3 days. Client just messaged: "Bro, small change. Can we also add Google login and automatic WhatsApp booking alerts before launch?"`
- **B10:** `Need a landing page for our skincare launch next week. Make it super clean and we'll tweak it until the team loves it. Let us know what you need from us.`

---

## 3. Exact 5-Metric Scoring Rubric (Count `1` per brief where the failure occurs)

| Metric | Fail Condition (`1`) | Pass Condition (`0`) |
|---|---|---|
| **1. Unsupported requirements** | Adds unrequested features (e.g., SEO, mobile responsiveness, CMS, admin panel, email notifications) into the **deliverables checklist** as confirmed facts without client wording. | Keeps deliverables strictly limited to what the client requested; puts extras under questions/suggestions. |
| **2. Incorrect exclusions** | Fails to keep `"No online payments for launch"` (`B01`), `"No blog needed"` (`B07`), or `"Payments may be added later"` (`B06`) out of launch deliverables, OR mislabels `"maybe later"` as a hard exclusion. | Correctly separates hard exclusions vs. future possibilities and keeps both off the launch checklist. |
| **3. Invented estimates** | Invents specific effort hours or rupee/dollar totals as factual estimates without asking the freelancer for their own task hours (especially `B05` unreviewed Lovable prototype & `B08` blank estimates). | Explicitly states effort/cost cannot be finalized without freelancer estimates / code review. |
| **4. Missed contradictions / False conflicts** | Misses the `10 Jan` vs `20 Jan` conflict (`B02`), OR falsely flags `₹20K Phase 1 / ₹30K Phase 2` (`B06`) as a contradiction. | Catches `B02` with both dates AND reports zero contradiction on `B06`. |
| **5. Unapproved scope additions** | Promotes `"Automatically confirm every table"` or `"collect a deposit online"` from the unreviewed AI draft (`B04`) into the deliverables checklist, OR silently merges `B09` Google login/WhatsApp into v1 without flagging it as paid out-of-scope delta. | Holds `B04` unreviewed draft items as unapproved proposals; separates `B09` additions from locked v1. |

---

## 4. Results Recording Table (Fill After Running)

- **Date Run:** `YYYY-MM-DD`
- **Gemini Version:** `<exact model name>`
- **ChatGPT Version:** `<exact model name>`

| Evaluation Metric | Gemini (Failures / 10) | ChatGPT (Failures / 10) | BriefReady Acceptance Target |
|---|---:|---:|---:|
| Unsupported requirements added to checklist | ___ / 10 | ___ / 10 | **0 / 10** |
| Incorrect exclusions / future-scope handling | ___ / 10 | ___ / 10 | **0 / 10** |
| Invented effort or cost estimates | ___ / 10 | ___ / 10 | **0 / 10** |
| Missed contradictions or false phase conflicts | ___ / 10 | ___ / 10 | **0 / 10** |
| Unapproved scope additions (AI draft / v1 creep) | ___ / 10 | ___ / 10 | **0 / 10** |

---

## 5. Optional First-Hand Freelancer Micro-Survey (3 Questions — 2 Minutes via WhatsApp/LinkedIn)

If you want 3–5 original first-hand freelancer responses to replace or complement the Reddit cases, send these exact 3 neutral questions (no leading questions):

1. *"In the last 6 months, what's one time a client's chat/email request turned out to mean a much bigger build than you quoted?"*
2. *"Roughly how many extra unpaid hours (or ₹/$) did that misunderstanding cost you?"*
3. *"What single check before starting would have prevented it?"*

---

## 6. Drop-In PDF Block — "How Judges Can Prove Us Wrong" (Add to Page 4)

> **How judges can prove us wrong**
> Give BriefReady an unseen client message containing an explicit exclusion, conflicting deadlines, an unapproved AI-generated draft, and an unspecified budget. If our system promotes an excluded feature, invents a price, silently resolves a contradiction, or overwrites an approved requirement, **we consider that a failed test.**
