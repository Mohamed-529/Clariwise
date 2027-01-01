# BriefReady — Project Brief Review

Evidence-verified project brief reviewer for freelancers and small teams (CodeOfDuty Hackathon — Mohamed-529).

## What It Does
- **View 1 — Brief Review:** Paste one messy client message, preview PII redaction, inspect clickable verbatim source highlights, review `Confirmed / Unclear / Missing / Excluded / Future` items, resolve dual-quote conflicts, inspect deterministic guardrail overrides, log client replies manually, and lock a local `v1` baseline in IndexedDB.
- **View 2 — Feasibility & Changes:** Evaluate commitment readiness (`Blocked / Renegotiate / Caution / Ready`) using **freelancer-supplied inputs only** (zero invented costs), generate 3 negotiation options when infeasible, and compare mid-project client requests against the locked `v1` baseline.
- **Offline-First Resilience:** Works with optional server-side Gemini (`GEMINI_API_KEY`) or 100% locally in deterministic offline mode if the API is unavailable.

## Quick Start
```bash
npm install
cp .env.example .env.local   # Optional: add GEMINI_API_KEY
npm run dev
```

## Run Verification Suite (B01–B10 + FP01–FP06)
```bash
npm test
npm run build
```
