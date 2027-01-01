# 06 — Top 10 GitHub Repositories: Deep Discovery & Rubric Ranking

> **Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
> **Phase:** Phase 6 — GitHub Deep Repository Discovery & Source Audit  
> **Audit Date:** 2026-12-27  
> **Security Compliance:** Read-only inspection via GitHub REST API, raw README retrieval, and `git clone --depth 1` into an isolated audit workspace. Zero untrusted scripts or dependencies were installed or executed.

---

## 1. Search Funnel & Mandatory Relevance Filtering

### 1.1 Discovery Queries Executed
Candidates were discovered via two complementary channels:
1. **GitHub REST Search API** (`https://api.github.com/search/repositories`, `per_page=25`, sorted by stars) across 11 targeted queries:
   - Batch 1 (broad): `requirements smell OR ambiguity detection requirements`, `PRD generator AI OR LLM`, `requirements analysis OR requirements elicitation LLM`, `project brief generator OR client brief AI`, `scope of work OR SOW generator AI`, `requirements extraction NLP OR LLM` → **123 unique repos**
   - Batch 2 (`in:name,description`): `requirements smell`, `requirements ambiguity`, `PRD generator`, `requirements elicitation`, `project brief` → **124 unique repos**
   - Deduplicated GitHub API pool: **219 unique repositories**.
2. **Targeted Web Search** (`site:github.com`) across 5 domain-specific queries (requirements smell/ambiguity/SRS analyzers, PRD generators, project/client brief & SOW generators, requirements elicitation/extraction/acceptance criteria agents, contradiction/inconsistency detectors) → **24 additional unique repositories** not surfaced in the top API pages.

**Total Unique Candidate Repositories Screened:** **243 repositories** (exceeding the ≥50 minimum by 4.8×).

### 1.2 Funnel Breakdown & Exclusion Reasons

| Funnel Stage | Count | Action / Exclusion Criteria |
|---|---:|---|
| **Total Unique Candidates Screened** | **243** | Deduplicated across 11 GitHub API queries (219) + 5 web search queries (24) |
| Excluded — Off-Topic / Incidental Keyword Match | -159 | Matched generic words (`brief`, `detection`, `requirements`) in unrelated domains (e.g., `beeware/briefcase`, `molyswu/hand_detection`, `chrisneagu/FTC-Skystone-Dark-Angels-Romania-2020`, `btholt/project-fox-game-site`, `shreyasharma04/HealthChatbot`) |
| Excluded — Prompt-Only Skills / Markdown Templates / Awesome Lists / Benchmarks | -52 | No substantive application code (0–1 script files), Claude/Codex skill markdown packs, curated lists, or evaluation-only datasets (e.g., `nick-vels/skills`, `bydtesla1609/intent-debugger` [1 code file], `fivetaku/show-me-the-prd` [1 code file], `dredozubov/prd-generator`, `jdm4pku/Awesome-RE`, `jdm4pku/ReqElicitBench`) |
| Excluded — Empty Default Branch / Unreachable / Thin Prototype (<10 files) | -8 | `OpenReqEU/prs-improving-requirements-quality` (0 files on default branch), `IntellectDaksh/lockinn` (HTTP 404 / private or deleted), `nouman-071/req-analyzer-ai` (3 files total, 1 code file), `josematosworks/ClarifyLoop` (10 KB minimal prototype) |
| Excluded — Same-Hackathon / Duplicate BriefReady Repos | -2 | `Utkarshbyte/BriefReady`, `orewaxshashwat/BriefReady` (excluded to preserve independent prior-art audit integrity) |
| **Deep-Screened Code-Backed Qualifying Pool** | **22** | Verified README H1/primary purpose + multi-file source code |
| **Cloned (`--depth 1`) & Source-Audited Candidates** | **12** | Cloned into isolated audit workspace; top 10 selected for full rubric ranking |
| **Final Shortlist (Top 10 Qualifying Repositories)** | **10** | Ranked below out of 100 using the 7-criterion rubric |

### 1.3 Notable Qualifying Runners-Up (Cloned & Verified, Outside Top 10)
- **`marcosmodly/client-brief-generator`** (0★, MIT, TypeScript, 11 code files, SHA `e69a7424b9809a009be40c7dc796fdccb4bc4ab8`): Next.js + Anthropic forced tool-use client brief generator with `.docx` export and explicit client follow-up gap questions; excluded from Top 10 solely due to smaller scope (2 commits, 0 tests) compared to the 10 deeper codebases below.
- **`AhmadSubadri/llm-requirement-analyzer`** (0★, No License, Python/Streamlit, 18 code files, SHA `0a92d2c20584840d52a73795f973a00273d8b0c5`): Streamlit + Groq/LLaMA 3 IEEE 830/ISO 29148 requirements analyzer with risk/ambiguity/trade-off dashboard; 0 tests and no license.
- **`paraschopra/logical-inconsistency-detector`** (7★, No License, Python, 3 code files, SHA `4177fd5ce1b34beae9102292ca3e5d23ad5f076b`): Adjacent research prototype pairing Sentence-BERT + K-Means clustering with LLM-as-Judge contradiction detection; valuable algorithmic reference for BriefReady's contradiction detector, though general-text rather than requirements-specific.

---

## 2. Executive Ranking Summary (Out of 100)

**Rubric:** Problem Relevance (30) + Core Implementation Quality (20) + Technical Depth (15) + Reliability & Testing (15) + Originality (10) + Maintainability (5) + Documentation (5) = **100**.

| Rank | Repository | Stars / Forks | License | Primary Stack | Commit SHA (Short) | Rel (30) | Impl (20) | Depth (15) | Test (15) | Orig (10) | Maint (5) | Docs (5) | **Total** |
|---:|---|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **1** | [`epifaneia/reqif-extractor`](https://github.com/epifaneia/reqif-extractor) | 0 / 0 | Apache-2.0 | Python, Docling, GMFT, Gemini/VLM | `5eb2759` | 27 | 18 | 15 | 13 | 10 | 4 | 5 | **92** |
| **2** | [`NASA-SW-VnV/fret`](https://github.com/NASA-SW-VnV/fret) | 527 / 76 | Apache-2.0* | JS, Electron, React, ANTLR4, Kind2 | `cf0f913` | 25 | 19 | 15 | 14 | 9 | 4 | 5 | **91** |
| **3** | [`calderbuild/VibeDoc`](https://github.com/calderbuild/VibeDoc) | 378 / 46 | MIT | Python, FastAPI, Pydantic, MCP | `33cd52a` | 26 | 18 | 13 | 14 | 9 | 5 | 5 | **90** |
| **4** | [`erayendes/kortext`](https://github.com/erayendes/kortext) | 10 / 0 | MIT | TypeScript, Express 5, SQLite, React | `f252450` | 27 | 18 | 13 | 13 | 9 | 5 | 4 | **89** |
| **5** | [`Ta1al/automated-SRS-generator`](https://github.com/Ta1al/automated-SRS-generator) | 2 / 1 | None | Python, FastAPI, LangGraph, Next.js | `64737c1` | 28 | 17 | 13 | 11 | 8 | 4 | 5 | **86** |
| **6** | [`OlgaKalinina101/requirements_extractor`](https://github.com/OlgaKalinina101/requirements_extractor) | 0 / 0 | None | Python, FastAPI, Vue 3, PostgreSQL | `c4f0d24` | 26 | 17 | 12 | 10 | 7 | 4 | 4 | **80** |
| **7** | [`parallelromb/scoper`](https://github.com/parallelromb/scoper) | 0 / 0 | MIT | TS/React Flow, Python/FastAPI, Ollama | `078e370` | 26 | 15 | 11 | 5 | 8 | 4 | 4 | **73** |
| **8** | [`eduardenoiu/NALABS`](https://github.com/eduardenoiu/NALABS) | 1 / 4 | MIT | C# (WPF) + Python (spaCy, TextBlob) | `feaa2a4` | 24 | 14 | 11 | 8 | 8 | 3 | 4 | **72** |
| **9** | [`weedu230/reqbot`](https://github.com/weedu230/reqbot) | 2 / 0 | GPL-3.0 | TypeScript, Next.js 15, Genkit, Zod | `41690f1` | 25 | 14 | 9 | 5 | 6 | 4 | 4 | **67** |
| **10** | [`AungMyoKyaw/prd-creator`](https://github.com/AungMyoKyaw/prd-creator) | 36 / 11 | None | TypeScript, Next.js 15, Gemini, IDB | `9612f8e` | 23 | 15 | 9 | 5 | 6 | 4 | 4 | **66** |

*\*`NASA-SW-VnV/fret` reports `NOASSERTION` in the GitHub API because `LICENSE.pdf` is a PDF, but both `README.md` and source file headers explicitly specify Apache License, Version 2.0.*

---

## 3. Detailed Top 10 Repository Profiles

---

### Rank #1 — `epifaneia/reqif-extractor` (Score: 92 / 100)
- **Direct URL:** https://github.com/epifaneia/reqif-extractor
- **Exact README H1 Title:** `# reqif-extractor · PDF → ReqIF for Polarion`
- **Primary Project Objective:** Convert unstructured specification PDFs into import-ready Polarion ReqIF files using a 5-step "code-bounded AI" pipeline where only 1 step invokes an LLM and 4 steps are offline deterministic code.
- **Owner:** `epifaneia`
- **Stars & Forks:** 0 stars / 0 forks
- **Commit Count & Latest Activity:** 10 commits | Latest commit: `2026-10-31 00:10:26 +0100`
- **License & Reuse Restrictions:** Apache-2.0 (permissive commercial reuse, attribution & notice required).
- **Current Commit SHA:** `5eb2759581aa0aae56500929956893288cb843c9`
- **Live Demo:** None (CLI pipeline with public AUTOSAR/ISO spec demo instructions).
- **Actual Implemented Features:** 6-stage extraction pipeline (`s1_docling` → `s2_headers` → `s3_requirements` → `s4_vision`/`s4_legacy_fullpage` → `s5_merge`/`s5b_positions`/`s5c_infoguard` → `s6_build_reqif`), multi-round dense extraction, verbatim/derived/page-anchored ID policy, PDF positional & hierarchy auditing, `(information only)` reconciliation, and append-only SHA-256 SIEM custody ledger.
- **Tech Stack:** Python, `docling==2.85.0`, `gmft==0.4.4`, `transformers==4.57.6`, `pypdfium2==5.14.0`, Gemini API / local VLM.
- **Architecture:** Modular 5-step pipeline (`Cleaning → Context → Input Guardrail → Process → Output Guardrail`) with strict separation between probabilistic model calls and deterministic code gates.
- **Directory Structure:** `pipeline/`, `clients/`, `custodia/`, `prompts/`, `utils/`, `tools/`, `tests/`, `templates/`, `docs/`, `config.py`, `run.py`.
- **Core Algorithms:** Deterministic header tree parsing (`s2_headers`), multi-round exclusion-list batching (`s3_requirements`), regex-verified verbatim/derived/page-anchored ID classification (`utils/id_policy.py`), monotonic PDF coordinate ordering (`s5b_positions`), 120-char proximity regex reconciliation (`s5c_infoguard`).
- **Prompt Engineering Approach:** Externalized prompt templates (`prompts/requirements_extraction.txt`, `prompts/rescue_audit.txt`) paired with strict prohibition against inventing IDs ("an empty string is the correct answer").
- **AI Provider & Model:** Google Gemini (`clients/gemini.py`) or local VLM (`clients/vlm_local.py`) behind a shared contract.
- **Structured Output Schemas:** Explicit Gemini `responseSchema` JSON schemas (`REQS_SCHEMA`, `AUDIT_SCHEMA`) enforcing enum `type ∈ {requirement, information}` and required fields.
- **Validation Mechanisms:** Post-call anchor membership validation, `id_policy` verbatim verification, `s5b_positions` physical PDF verification, `s5c_infoguard` source marker reconciliation; invalid types are flagged (`type_coerced`) rather than silently fixed.
- **Evidence Traceability:** **Best-in-class.** Verbatim ID verification against Docling markdown/tables, physical PDF page/bounding-box verification, ghost-ID reporting, and SHA-256 hashed JSONL custody ledger (`logs/custody.jsonl`).
- **Ambiguity Detection Logic:** Not designed for linguistic ambiguity scoring; focuses on structural/classification ambiguity (`requirement` vs `information only`).
- **Contradiction Detection Logic:** Detects structural/ordering conflicts between LLM output and physical PDF layout (`order_viol`, `parent_viol`, `ghosts`), but not semantic requirement-vs-requirement contradictions.
- **Missing Field Detection:** Orphan-ID check catches ID-shaped strings in PDF text missed by layout extraction and triggers full-page rescue fallback.
- **Error Recovery:** Non-JSON retry fallback (without schema on 2nd/3rd attempts), whole-page fallback (`s4_legacy_fullpage`), pre-infoguard `.bak` backups, and non-destructive flagging/degradation.
- **Test Coverage Evidence:** 4 dedicated pytest/Python test modules (`tests/test_custodia.py`, `tests/test_id_policy.py`, `tests/test_salida.py`, `tests/todas.py`).
- **Performance Considerations:** Cost-optimized region routing (text markdown + vector GMFT tables + cropped figures only): measured at \$0.43 across 9 docs (~600 pages) with 98.4% recall vs full-page vision.
- **UI/UX Patterns:** CLI-only (`run.py`, `custodia/cli.py`); outputs Polarion-ready `.reqif` and diagnostic reports.
- **Known Limitations:** Tailored to formal engineering PDFs (e.g., AUTOSAR/OEM specs) rather than conversational client briefs; no interactive web UI or linguistic ambiguity/contradiction analysis; requires heavy local ML deps (`docling`, `torch`).

---

### Rank #2 — `NASA-SW-VnV/fret` (Score: 91 / 100)
- **Direct URL:** https://github.com/NASA-SW-VnV/fret
- **Exact README H1 Title:** `FRET: Formal Requirements Elicitation Tool` (Setext H1 `===`)
- **Primary Project Objective:** Elicit, specify, formalize, and formally analyze unambiguous system requirements using restricted English (FRETISH), mathematical temporal logics, visual diagrams, consistency/realizability checking, and requirement-based test generation.
- **Owner:** `NASA-SW-VnV` (NASA Ames Research Center)
- **Stars & Forks:** 527 stars / 76 forks
- **Commit Count & Latest Activity:** 1,399 commits | Latest commit: `2026-04-10 11:04:01 -0400`
- **License & Reuse Restrictions:** Apache-2.0 (declared in `README.md` badge and source file headers; `LICENSE.pdf` causes GitHub API `NOASSERTION`). Permissive reuse with attribution; NASA CLA applies to contributions.
- **Current Commit SHA:** `cf0f913cc15c41705e803593297e89cd6056b839`
- **Live Demo:** None (desktop Electron app + CLI).
- **Actual Implemented Features:** FRETISH restricted-English editor with real-time syntax/semantic feedback, translation to Past/Future-Time LTL and CoCoSpec/Lustre/NuSMV/R2U2, hierarchical requirement decomposition, realizability & consistency conflict diagnosis (`DiagnosisEngine`), interactive LTL simulator (`LTLSIM`), and requirement-based test case generation.
- **Tech Stack:** JavaScript (Electron, React, Redux, Webpack, Babel, Flow), ANTLR4 (`RequirementLexer`/`RequirementParser`), PouchDB/LevelDB, external SMT/model checkers (Kind2, JKind, NuSMV).
- **Architecture:** Electron desktop + CLI (`fret-electron/`) with ANTLR4 parser (`app/parser/`), formal analysis & conflict diagnosis engine (`analysis/`), formalization templates (`support/`), and external simulator (`tools/LTLSIM/`).
- **Directory Structure:** `fret-electron/{app,analysis,support,docs,internals,test}/`, `tools/LTLSIM/`, `caseStudies/`.
- **Core Algorithms:** ANTLR4 grammar parsing into 5 structured fields (`scope`, `condition`, `component`, `timing`, `response`), formal semantics translation, hitting-set / minimal-conflict diagnosis (`DiagnosisEngine.js`, `HSNode.js`) invoking Kind2/JKind SMT solvers.
- **Prompt Engineering Approach:** N/A (100% deterministic formal methods — zero LLM dependency).
- **AI Provider & Model:** None.
- **Structured Output Schemas:** Formal FRETISH AST + collected semantics JSON + CoCoSpec/Lustre/NuSMV/R2U2 formal specifications.
- **Validation Mechanisms:** ANTLR4 lexer/parser error listeners, reserved-word checks (`smvReservedWords`, `r2u2ReservedWords`), trailing unparsed input detection, probability bounds validation (`[0, 1]`), and formal SMT realizability checks.
- **Evidence Traceability:** Hierarchical parent-child requirement IDs, rationale fields, component variable mappings, and counterexample traces from JKind/Kind2.
- **Ambiguity Detection Logic:** **Eliminates ambiguity by construction** via restricted-English grammar (FRETISH) + real-time natural-language glosses and visual timing diagrams so stakeholders verify intended semantics.
- **Contradiction Detection Logic:** **Gold-standard formal conflict detection.** `DiagnosisEngine.js` partitions requirement sets and invokes JKind/Kind2 (`realizabilityCheck.js`) to isolate minimal conflicting/unrealizable requirement subsets with counterexample traces.
- **Missing Field Detection:** Grammar enforces mandatory `component` and `response` fields; variable mapping view flags unbound/untyped variables before analysis.
- **Error Recovery:** Explicit parser error reporting (`{ parseErrors }`), subprocess exit-code handling (`0` realizable, `40` unrealizable, `30` unknown in Kind2), and graceful timeout/kill cleanup.
- **Test Coverage Evidence:** 74 test/spec files across semantic unit tests (`npm run test sem`), Playwright E2E tests (`playwright.config.js`), Flow type-checking, and ESLint.
- **Performance Considerations:** External SMT solver checks can be computationally expensive; `DiagnosisEngine` supports configurable timeouts and connected-component decomposition (`connected_components.js`).
- **UI/UX Patterns:** Multi-pane desktop dashboard with live grammar railroad diagrams, semantic gloss preview, diagnosis conflict tables, and LTLSIM waveform viewer.
- **Known Limitations:** Steep learning curve (requires authoring in FRETISH rather than pasting messy client emails/briefs); requires external SMT solver installation (Kind2/JKind); legacy Electron/Webpack build chain.

---

### Rank #3 — `calderbuild/VibeDoc` (Score: 90 / 100)
- **Direct URL:** https://github.com/calderbuild/VibeDoc
- **Exact README H1 Title:** `# VibeDoc v2.0: Bidirectional AI Architecture Studio`
- **Primary Project Objective:** Bidirectionally compile a rough product idea into an agent-ready specification pack (`SPEC.md`, `AGENTS.md`, `TASKS.md`, vertical slices, Mermaid diagrams) OR reverse-engineer existing backend code into architecture diagrams and deterministic gap audits.
- **Owner:** `calderbuild` (Lin Luo)
- **Stars & Forks:** 378 stars / 46 forks
- **Commit Count & Latest Activity:** 144 commits | Latest commit: `2026-12-21 11:45:01 +0800`
- **License & Reuse Restrictions:** MIT (permissive commercial & hackathon reuse).
- **Current Commit SHA:** `33cd52af372da4c8412d2bce46bed3cf351fa42b`
- **Live Demo:** https://vibedoc-seven.vercel.app
- **Actual Implemented Features:** Idea-to-SpecPack generator (with 5 stack presets and EN/ZH/bilingual output), 7-rule deterministic backend gap auditor (`AUTH-001`, `VAL-001`, `ERR-001`, `SEC-001`, `SEC-002`, `SEC-003`, `REL-001`), 0–100 health scoring, Mermaid v11 syntax sanitizer/validator, zero-key offline deterministic mode, FastAPI Web Studio, CLI CI gate, stdio JSON-RPC 2.0 MCP server, and ZIP/HTML/Markdown/DOCX/PDF export.
- **Tech Stack:** Python 3.11+, FastAPI, Uvicorn, Pydantic v2, `requests`, `python-docx`, `reportlab`, `markdown`, `pytest`.
- **Architecture:** Clean modular Python core (`vibedoc/`) shared across three thin adapters: FastAPI Web Studio (`app.py`), CLI (`vibedoc/cli.py`), and zero-dependency stdio MCP server (`vibedoc/mcp_server.py`).
- **Directory Structure:** `vibedoc/{models,code_analyzer,gap_auditor,spec_generator,llm_client,mermaid_renderer,bundle_exporter,cli,mcp_server,security,samples}.py`, `tests/`, `app.py`, `config.py`, `export_manager.py`.
- **Core Algorithms:** Python AST + regex static route/model extraction (`code_analyzer.py`), severity-weighted health score deduction (`critical: -20, high: -12, medium: -6, low: -2`), Mermaid v11 sanitization & validation, and deterministic offline template synthesis.
- **Prompt Engineering Approach:** Optional AI-enhanced semantic overlay (`MODE_AI_ENHANCED`) layered on top of deterministic baselines, with explicit `[SOURCE_LLM]` vs `[SOURCE_STATIC]` provenance tagging and secret redaction before any outbound LLM call.
- **AI Provider & Model:** Unified OpenAI-compatible HTTP client (`vibedoc/llm_client.py`) supporting DeepSeek (`deepseek-chat`), Gemini (`gemini-2.5-flash`), SiliconFlow (`Qwen/Qwen2.5-72B-Instruct`), Ollama (`qwen2.5-coder:7b`), custom endpoints, and `offline`.
- **Structured Output Schemas:** Immutable Python dataclasses (`ArchitectureReport`, `AuditFinding`, `SpecPack`, `SliceCard`, `RouteInfo`, `DataModelInfo`) in `vibedoc/models.py`.
- **Validation Mechanisms:** Input length bounds (`MIN_IDEA_LENGTH=8`, `MAX_IDEA_LENGTH=8000`), Mermaid syntax validator (`validate_mermaid_syntax`), `MAX_AGENTS_MD_LINES=145`, secret redaction (`redact_secrets`), and strict severity/category enums.
- **Evidence Traceability:** Explicit `source` tagging (`static` vs `llm`) on every finding and file/line references for static code audit findings; idea-to-spec side lacks source-span citations to raw client input.
- **Ambiguity Detection Logic:** No linguistic ambiguity detector on free-form client briefs; focuses on architectural/security gaps in code and structured vertical slicing for ideas.
- **Contradiction Detection Logic:** None for natural-language requirements.
- **Missing Field Detection:** Deterministic gap rules detect missing auth, missing input validation, missing error handling, and missing timeouts in backend specs/code; stack presets ensure required spec sections exist.
- **Error Recovery:** Automatic provider auto-detection priority with graceful fallback to `deterministic-offline` mode; redacted error snippets (`MAX_ERROR_SNIPPET_LEN=300`) and 90s request timeouts.
- **Test Coverage Evidence:** **Strong.** 6 comprehensive `pytest` test modules (`test_backend_lens.py`, `test_cli_and_mcp.py`, `test_config_and_llm.py`, `test_security.py`, `test_spec_and_export.py`, `test_web_api.py`) including parametrized matrix tests across all presets and languages.
- **Performance Considerations:** Sub-second (<1s) deterministic local static analysis and offline spec generation; zero frontend build step.
- **UI/UX Patterns:** Zero-build FastAPI Web Studio with dual-mode studio (Backend Lens + Spec Studio), health score gauge, Mermaid preview, and multi-format bundle export.
- **Known Limitations:** Idea-to-Spec side is single-shot rather than multi-turn client clarification; lacks NL ambiguity/contradiction detection and quote-level brief traceability.

---

### Rank #4 — `erayendes/kortext` (Score: 89 / 100)
- **Direct URL:** https://github.com/erayendes/kortext
- **Exact README H1 Title:** Banner image alt-text: `Kortext — the project brain for AI-driven development` (opening statement: *"Kortext is a product constitution you agree on with the AI before development starts."*).
- **Primary Project Objective:** Turn a project brief into a dependency-ordered set of human-approved analysis documents ("product constitution") with explicit readiness gating, open questions, change requests, and conflict resolution before coding agents execute.
- **Owner:** `erayendes` (Eray Endes)
- **Stars & Forks:** 10 stars / 0 forks
- **Commit Count & Latest Activity:** 882 commits | Latest commit: `2026-12-15 14:18:33 +0300`
- **License & Reuse Restrictions:** MIT (permissive commercial & hackathon reuse).
- **Current Commit SHA:** `f252450e91a00fb96e1dbadfe4747feba62402f7`
- **Live Demo:** Local-first CLI (`npx kortext`) + macOS app (`macos-app/`).
- **Actual Implemented Features:** 2-stage brief readiness gate (`server/readiness.ts`), DAG-ordered multi-role document workflow (`agents/`: PM, Architect, QA, Security, Compliance, DB Admin, DevOps, Designer, Copywriter, Growth), human approval handshake, cross-document `## Change Requests` and `## Conflicts` tracking, SQLite job queue/daemon, and local web UI.
- **Tech Stack:** TypeScript, Node.js ≥22, Express 5, `better-sqlite3`, React/Vite (`ui/`), `tsx --test`.
- **Architecture:** Local-first Express + SQLite daemon (`server/`) orchestrating external agent CLIs (Claude Code, Codex, Gemini CLI) over a `.kortext/` markdown document graph with frontmatter state management.
- **Directory Structure:** `server/`, `ui/`, `agents/`, `templates/`, `workflows/`, `bin/`, `test/`, `macos-app/`, `docs/`.
- **Core Algorithms:** Deterministic brief completeness floor (`assessBrief` strips frontmatter/headings/bracket placeholders, checks `MIN_BODY_CHARS=240` and 5 core brief sections), SHA-256 hash-cached readiness judgment, document state-machine classifier (`fileDoc`), and dependency-blocking propagation (`dependentOn`).
- **Prompt Engineering Approach:** Role-specialized markdown agent personas (`agents/*.md`) and structured workflow definitions (`workflows/`) enforcing explicit `## Open Questions` and `## Change Requests` sections.
- **AI Provider & Model:** Engine-agnostic CLI spawner (`server/engines.ts`, `server/cli-spawn.ts`) invoking user's local Claude Code, Codex, or Gemini CLI.
- **Structured Output Schemas:** TypeScript interfaces (`Readiness`, `DocInfo`, `DocStep`, `Job`) + YAML frontmatter status contracts + structured Markdown sections.
- **Validation Mechanisms:** Two-stage readiness gate (`floor` deterministic check + `judgment` LLM check cached by `briefHash`), unfilled placeholder detector (`unfilledPlaceholders`), and approval gate blocking downstream docs when upstream inputs or outgoing requests are unsettled.
- **Evidence Traceability:** Frontmatter versioning (`recordVersion`), `briefHash` cache invalidation, and cross-document `from`/`target`/`reason` provenance on every revision request and denial.
- **Ambiguity Detection Logic:** Surfaces unanswered brief questions (`Readiness.questions`) and per-document `openQuestions` flags before allowing approval.
- **Contradiction Detection Logic:** Tracks cross-document `revisionRequests`, `denied` decisions, and legacy `conflicts` (`from`, `reason`), forcing human resolution before downstream approval.
- **Missing Field Detection:** `assessBrief()` deterministically checks 5 mandatory brief dimensions (Vision/Goals, Audience/Personas, Interface Language/Locale, KPIs, Out-of-Scope) and strips template placeholder brackets (`- [...]`).
- **Error Recovery:** Explicit `FailReason` taxonomy (`timeout`, `exit_code`, `no_output`, `stopped`, `restart`), 15–30 min job timeouts, SQLite job history, and crash-safe state reconstruction.
- **Test Coverage Evidence:** **Strong.** 15 test files (`test/*.test.ts` covering daemon, docs, engines, order, projects, design-preview, markdown, highlight) run via `tsx --test` in GitHub Actions CI.
- **Performance Considerations:** Hash-keyed readiness caching prevents redundant LLM calls when `BRIEF.md` hasn't changed; short-circuiting source-file counter (`countSourceFiles`).
- **UI/UX Patterns:** 4-shelf Kanban/status panel (`needs` / `doing` / `todo` / `done`) with explicit action states (`approve`, `review`, `recheck`, `revision`, `request`).
- **Known Limitations:** Requires installed external CLI agents (Claude Code/Codex/Gemini) rather than direct API execution; no fine-grained sentence-level ambiguity scoring or quote-span highlighting.

---

### Rank #5 — `Ta1al/automated-SRS-generator` (Score: 86 / 100)
- **Direct URL:** https://github.com/Ta1al/automated-SRS-generator
- **Exact README H1 Title:** `# AI-Driven SRS Generator`
- **Primary Project Objective:** Transform a vague stakeholder idea into an IEEE 830-compliant Software Requirements Specification (SRS) via a 5-phase recursive multi-agent LangGraph elicitation workflow with human-in-the-loop interrupts.
- **Owner:** `Ta1al`
- **Stars & Forks:** 2 stars / 1 fork
- **Commit Count & Latest Activity:** 206 commits | Latest commit: `2026-05-20 23:50:58 +0500`
- **License & Reuse Restrictions:** **None** (all rights reserved by default; reference/study only, no reuse without permission).
- **Current Commit SHA:** `64737c19e34be2403db5c8aac27a8fb6a4bf327d`
- **Live Demo:** None (Docker Compose local stack).
- **Actual Implemented Features:** Phase 1 domain ingestion (`IngestionSummary`), Phase 2 recursive 4-group HITL Q&A elicitation (User Roles, Functional Boundaries, NFRs, Edge Cases) with suggested options & rationales, Phase 3 parallel IEEE 830 section drafting, Phase 4 Mermaid/PlantUML diagram generation & validation, Phase 5 document assembly & DOCX export, ChromaDB RAG, and SSE streaming.
- **Tech Stack:** Python (`fastapi==0.115.8`, `langgraph==1.0.10rc1`, `langchain-openai`, `langgraph-checkpoint-postgres`, `chromadb==0.6.3`, `pydantic==2.10.6`, `python-docx`, `sse-starlette`), PostgreSQL, Next.js frontend.
- **Architecture:** Stateful LangGraph `StateGraph` backed by PostgreSQL checkpointing (`langgraph-checkpoint-postgres`), FastAPI SSE backend, ChromaDB vector store, and Next.js client.
- **Directory Structure:** `app/{api,db,export,graph,rag,validation,tests}/`, `frontend/`, `documentation/`, `docker-compose.yml`, `requirements.txt`.
- **Core Algorithms:** Custom LangGraph state reducers (`merge_sections`, `merge_dicts`, `merge_lists`), conditional graph routing (`_route_from_start`, `_route_after_storing_answer`), LangGraph `interrupt()` HITL suspension/resume, deterministic PlantUML fallback generator, and Mermaid syntax validator.
- **Prompt Engineering Approach:** Centralized phase-specific system prompts (`app/graph/prompts.py`) enforcing structured JSON schemas, concise question generation, and 2–3 concrete example options with rationales per clarification question.
- **AI Provider & Model:** OpenRouter via `langchain-openai` (`ChatOpenAI`), configurable `MODEL_NAME` and separate `GUARDRAIL_MODEL_NAME` (defaults/tests use `openai/gpt-4o-mini`).
- **Structured Output Schemas:** TypedDict state schemas (`SRSState`, `IngestionSummary`, `CoreFlow`, `ClarificationQuestion`) + Pydantic `BaseModel` with `with_structured_output()` and `@model_validator`.
- **Validation Mechanisms:** Guardrail classifier model, Pydantic schema validation, Mermaid syntax validation (`app/validation/mermaid.py`), and control-command normalization.
- **Evidence Traceability:** Stores Q&A answers in LangGraph checkpoint state and ChromaDB, but generated SRS requirements do not carry verbatim character-offset citations back to stakeholder inputs.
- **Ambiguity Detection Logic:** Implicit via Phase 2 targeted clarification questions across 4 predefined elicitation buckets; no deterministic linguistic smell or ambiguity scoring.
- **Contradiction Detection Logic:** None explicitly implemented across stakeholder answers or drafted sections.
- **Missing Field Detection:** Structured 4-group elicitation plan ensures roles, functional boundaries, NFRs, and edge cases are explicitly probed before drafting; `_route_from_start` checks presence of all 6 core IEEE 830 sections (`s1`, `s2`, `s3_functional`, `s3_external`, `s3_nfr`, `s4`).
- **Error Recovery:** PostgreSQL state checkpointing allows resuming interrupted sessions; deterministic PlantUML builder acts as reliable diagram synthesis; SSE error handling.
- **Test Coverage Evidence:** `pytest` + `pytest-asyncio` suite (`app/tests/test_main.py`, `app/tests/test_finalize_state.py`) mocking Postgres with `MemorySaver` and testing FastAPI via `httpx.AsyncClient` + `ASGITransport`.
- **Performance Considerations:** Parallel section drafting in Phase 3 reduces end-to-end latency; SSE streaming keeps UI responsive; separate lightweight model for guardrail classification.
- **UI/UX Patterns:** Conversational Q&A interface with clickable `suggested_options`, section-level revision mode (`revision_mode`), and one-click DOCX download.
- **Known Limitations:** No open-source license; relies on prerelease `langgraph==1.0.10rc1`; no explicit contradiction detector or quote-level evidence binding.

---

### Rank #6 — `OlgaKalinina101/requirements_extractor` (Score: 80 / 100)
- **Direct URL:** https://github.com/OlgaKalinina101/requirements_extractor
- **Exact README H1 Title:** `# Requirements Management System`
- **Primary Project Objective:** Extract requirements from technical PDF documentation (text + embedded images) via multimodal LLMs, link every requirement to its source PDF page and verbatim quote, and manage human-in-the-loop accept/reject/edit review with full audit history.
- **Owner:** `OlgaKalinina101`
- **Stars & Forks:** 0 stars / 0 forks
- **Commit Count & Latest Activity:** 25 commits | Latest commit: `2026-11-03 02:07:09 +0400`
- **License & Reuse Restrictions:** **None** (all rights reserved; study/reference only).
- **Current Commit SHA:** `c4f0d24fa96732f88f9c6be548e9e9271c0be01b`
- **Live Demo:** None (Docker Compose + nginx deployment).
- **Actual Implemented Features:** Multimodal PDF+OCR ingestion (`PyMuPDF`, `pymupdf4llm`, `pytesseract`, `opencv-python-headless`), parallel batch page extraction (`batch_size=7`), multi-strategy source page locator, `source_quote` storage, engineer review workflow (accept/reject/edit/comments/assignments), AI-vs-human audit history, bilingual RU/EN prompts & dictionaries, Word/Excel export, and JWT auth.
- **Tech Stack:** Python (FastAPI, SQLAlchemy 2, Alembic, PostgreSQL, Pydantic v2, `tenacity`, `python-docx`, `openpyxl`), Vue 3 (`frontend-vue/`), Docker, nginx.
- **Architecture:** Production-style 3-tier web app (Vue 3 SPA → FastAPI REST/WebSocket API → PostgreSQL with 18 Alembic schema migrations) + async LLM extraction service.
- **Directory Structure:** `src/{api/routers,models,prompts,extraction_service,requirements_extractor,page_finder,pdf_processor,openrouter_client,deepseek_client,word_exporter}.py`, `alembic/versions/` (18 migrations), `frontend-vue/`, `tests/`.
- **Core Algorithms:** 3-tier source page locator (`src/page_finder.py`: 100-char exact match → 50-char short match → stop-word-filtered keyword overlap supporting mixed RU/EN alphabets); parallel async batch extraction.
- **Prompt Engineering Approach:** Externalized bilingual YAML prompts (`src/prompts.yaml`, `src/prompts.en.yaml`) plus database-backed customizable prompts (`alembic/versions/015_prompts_table.py`).
- **AI Provider & Model:** OpenRouter (multimodal) and DeepSeek (`deepseek-chat`) via pluggable client factory (`create_llm_client`).
- **Structured Output Schemas:** Pydantic/dataclass domain models (`Requirement`, `RequirementType`, `RequirementPriority`, `Section`, `TableOfContentsEntry`) + relational PostgreSQL schema (`requirements`, `requirement_history`, `requirement_links`, `document_pages`).
- **Validation Mechanisms:** Pydantic API validation, API-key startup guards, requirement lifecycle state tracking, and human-in-the-loop review sign-off.
- **Evidence Traceability:** **Strong.** Dedicated `source_quote` DB column (`017_add_source_quote.py`), PDF page-number linking (`page_finder.py`), `document_pages` table (`016_add_document_pages.py`), and `requirement_history` table (`008_add_requirement_history.py`) preserving original AI proposal vs human edits.
- **Ambiguity Detection Logic:** None automated; relies on human engineer review.
- **Contradiction Detection Logic:** Supports explicit `requirement_links` (`012_add_requirement_links.py`), but no automated semantic contradiction detector.
- **Missing Field Detection:** None automated for brief completeness.
- **Error Recovery:** `tenacity>=8.5.0` exponential backoff retries on LLM API calls; WebSocket progress callbacks during batch extraction.
- **Test Coverage Evidence:** 4 `pytest` suites (`tests/test_extractor.py`, `test_dictionaries_i18n.py`, `test_export_labels.py`, `test_prompt_language.py`) + `pytest-cov` and `pytest-mock` in manifest.
- **Performance Considerations:** Parallel async page batching (`batch_size=7`) bypasses slow TOC-first parsing; DB indexes added via migration `005_add_indexes.py`.
- **UI/UX Patterns:** Split-view Vue 3 engineer review workspace showing PDF page alongside extracted requirements, inline editing, comments, and dashboard analytics.
- **Known Limitations:** No open-source license; focuses on extracting existing requirements from finished technical PDFs rather than clarifying ambiguous client briefs; no automated ambiguity or contradiction scoring.

---

### Rank #7 — `parallelromb/scoper` (Score: 73 / 100)
- **Direct URL:** https://github.com/parallelromb/scoper
- **Exact README H1 Title:** `# Scoper`
- **Primary Project Objective:** Transform a confidential client RFP into a priced Statement of Work (phases, effort hours, rate-carded costs, schedule, risks) in ~2 minutes via a local-first, 9-agent drag-and-drop visual pipeline.
- **Owner:** `parallelromb`
- **Stars & Forks:** 0 stars / 0 forks
- **Commit Count & Latest Activity:** 13 commits | Latest commit: `2026-04-28 22:55:30 -0400`
- **License & Reuse Restrictions:** MIT (permissive commercial & hackathon reuse).
- **Current Commit SHA:** `078e3708f1b9e8479a81ea527a50af3b3a1f1b46`
- **Live Demo:** None (local Vite + FastAPI + Ollama).
- **Actual Implemented Features:** Visual React Flow pipeline builder (28 node types across 6 categories), 9 YAML-defined agent "souls" (`aria`, `atlas`, `chronos`, `forge`, `nexus`, `nova`, `oracle`, `prism`, `sentinel`) + 13 YAML "skills" (`requirement_extractor`, `risk_scorer`, `effort_calculator`, `cost_estimator`, `schedule_builder`, `security_scanner`, etc.), DAG cycle/connectivity validator, local memory store, and Recharts cost/schedule visualization.
- **Tech Stack:** Frontend: React 19, TypeScript, Vite 8, `@xyflow/react` v12, Zustand, Recharts, Tailwind CSS 4. Backend: Python, FastAPI, Uvicorn, `aiosqlite`, `httpx`, `pyyaml`, Ollama.
- **Architecture:** Visual DAG pipeline editor sending serialized graphs (`graph-serializer.ts`) to a FastAPI orchestrator (`backend/orchestrator/executor.py`, `pipeline.py`) executing YAML-configured agents against local Ollama.
- **Directory Structure:** `backend/{agents/{souls,skills},orchestrator}/`, `server/services/`, `frontend/src/{components/pipeline,lib,stores}/`, `data/`, `docs/`, `run.py`.
- **Core Algorithms:** 3-color DFS cycle detection + port connectivity validation (`frontend/src/lib/graph-validator.ts`), likelihood×impact risk scoring (`risk_scorer.yaml`), and 3-tier regex/substring JSON extraction (`_extract_json`).
- **Prompt Engineering Approach:** Declarative YAML `souls/*.yaml` (personas/expertise) + `skills/*.yaml` (`input_schema`, `output_schema`, `prompt_template`) ending with `"Respond with ONLY valid JSON matching the output schema."`
- **AI Provider & Model:** Local Ollama via `server/services/llm_client.py` (supports provider/model overrides per node).
- **Structured Output Schemas:** Declared in YAML `output_schema` blocks (e.g., `requirement_extractor.yaml`: `functional`, `non_functional`, `constraints`, `assumptions`; `risk_scorer.yaml`: `risks[]`, `overall_risk_score`), **but NOT enforced at runtime** by `jsonschema` or Pydantic.
- **Validation Mechanisms:** Strong frontend DAG validation (`validateGraph` checks empty graph, missing input/output nodes, disconnected non-input nodes, and cycles); weak LLM output validation (raw JSON parsing only).
- **Evidence Traceability:** None — extracted requirements and risks do not carry verbatim RFP quotes or page/section anchors.
- **Ambiguity Detection Logic:** No explicit ambiguity detector; `requirement_extractor.yaml` extracts an `assumptions` array passively.
- **Contradiction Detection Logic:** None.
- **Missing Field Detection:** None for client brief completeness; flags missing graph connections in the pipeline builder.
- **Error Recovery:** `_extract_json()` falls back through direct `json.loads` → markdown code fence regex → `{...}` slice → returns `{"raw_response": text, "_parse_error": True}` without retrying or repairing malformed JSON.
- **Test Coverage Evidence:** **0 automated tests** (no `pytest` or Vitest/Jest test suite found).
- **Performance Considerations:** Local Ollama keeps confidential client RFPs on-premise (zero data egress) but depends on local GPU/CPU capacity for 9 sequential/parallel agent calls.
- **UI/UX Patterns:** Drag-and-drop React Flow canvas with Node Palette, Properties Panel, Execution Overlay, and Recharts estimate dashboards.
- **Known Limitations:** Zero automated tests; YAML output schemas are prompt-only and unenforced in Python; no evidence traceability or contradiction detection.

---

### Rank #8 — `eduardenoiu/NALABS` (Score: 72 / 100)
- **Direct URL:** https://github.com/eduardenoiu/NALABS
- **Exact README H1 Title:** `# NALABS: NAtural LAnguage Bad Smells detector`
- **Primary Project Objective:** Peer-reviewed academic tool (Mälardalen University / MRTC, ArXiv:2202.05641) that deterministically detects natural-language "bad smells" in software requirements and test specifications to quantify clarity and ambiguity.
- **Owner:** `eduardenoiu` (Eduard Paul Enoiu & Kostadin Rajkovic)
- **Stars & Forks:** 1 star / 4 forks
- **Commit Count & Latest Activity:** 98 commits | Latest commit: `2025-06-18 15:27:41 +0200`
- **License & Reuse Restrictions:** MIT (permissive commercial & hackathon reuse).
- **Current Commit SHA:** `feaa2a4121034190ac14143a4675b0ee36a75503`
- **Live Demo:** None (C# WPF desktop app + Python CLI/web GUI).
- **Actual Implemented Features:** Deterministic detection of 8+ requirement smell categories (Ambiguous/Vague words, Optionality, Conjunctions, Continuances, Imperatives, References, Subjectivity, Weaknesses), Flesch Reading Ease readability scoring (threshold `30`), TextBlob subjectivity scoring (threshold `0.5`), security-keyword classification, Excel/JSON batch I/O, and WPF metrics/charting UI.
- **Tech Stack:** Dual implementation: (1) Python (`NALABSpy/`: `spacy==3.5.2`, `textblob==0.17.1`, `textstat==0.7.3`, `nltk==3.8.1`, `pandas`, `openpyxl`, `typer`); (2) C#/.NET WPF (`RCM/`).
- **Architecture:** Rule-based NLP pipeline (`NALABSpy/func_core/nalabs_rules.py`) + C# parallel metric manager (`RCM/Requirement.cs` dispatching `Parallel.ForEach` across 7 `Metric` subclasses).
- **Directory Structure:** `NALABSpy/{NALABS.py,web_gui.py,func_core/{nalabs_rules,data_file_handlers}.py}`, `RCM/{Requirement.cs,Metrics/,GUI/,Helpers/}`, `NALABS_Experiment_2022/`, `test/`.
- **Core Algorithms:** Lexicon substring matching across curated ISO/RE smell dictionaries, `flesch_reading_ease()` readability scoring, `TextBlob` polarity/subjectivity scoring, and parallel per-requirement metric aggregation.
- **Prompt Engineering Approach:** N/A (100% deterministic classical NLP — zero LLM dependency).
- **AI Provider & Model:** None (local `en_core_web_sm` spaCy model + TextBlob).
- **Structured Output Schemas:** Dict/JSON/Excel rows mapping `{ID, Requirement, <detected smell columns>}`.
- **Validation Mechanisms:** Type guard skipping non-string requirement entries (`NALABS.py` L54-L60); configurable thresholds (`DEFAULT_MINIMUM_REQUIRED_READING_SCORE = 30`, `DEFAULT_MAXIMUM_ALLOWED_SUBJECTIVITY_SCORE = 0.5`).
- **Evidence Traceability:** Preserves requirement `ID` and exact requirement text alongside matched smell counts; however, `contains_any_keywords` uses naive substring matching (`keyword in requirement.lower()`) without word-boundary regexes or character offsets (causing false positives like `"or"` inside `"order"`).
- **Ambiguity Detection Logic:** **Explicit & peer-reviewed.** Curated lexicons for vagueness (26 terms), optionality (`can`, `may`, `optionally`), subjectivity (`similar`, `better`, `good`, `smart`, `as possible`), weakness (`adequate`, `effective`, `timely`, `easy to`), and conjunctions (27 terms).
- **Contradiction Detection Logic:** None (evaluates each requirement in isolation).
- **Missing Field Detection:** Checks whether a requirement lacks mandatory modal/requirement keywords (`shall`, `must`, `should`, `will`, `requires`).
- **Error Recovery:** Basic type-check skipping in `detect_bad_smells()`; no structured error handling for malformed files.
- **Test Coverage Evidence:** Contains sample requirement fixture files (`test/simple_requirement_examples.json`, `.xlsx`, `dva229_l1_requirement.json`) and 2022 experimental data, but **0 automated unit tests**.
- **Performance Considerations:** Millisecond-level local execution; C# engine uses `Parallel.ForEach` for large requirement spreadsheets.
- **UI/UX Patterns:** Legacy Windows WPF desktop GUI with charts (`RCM/GUI/`) and basic Python web GUI (`NALABSpy/web_gui.py`).
- **Known Limitations:** Naive substring matching (`in`) causes false positives on short tokens (`"or"`, `"as a"`, `"can"`); no semantic context, no contradiction detection, no clarification question generation, and outdated 2023 pinned dependencies.

---

### Rank #9 — `weedu230/reqbot` (Score: 67 / 100)
- **Direct URL:** https://github.com/weedu230/reqbot
- **Exact README H1 Title:** `# ReqBot – AI-Powered Business Analyst`
- **Primary Project Objective:** Act as a conversational AI Business Analyst (with voice input/output) that elicits, refines, and extracts structured project requirements and generates printable reports with Mermaid activity diagrams and cost estimations.
- **Owner:** `weedu230`
- **Stars & Forks:** 2 stars / 0 forks
- **Commit Count & Latest Activity:** 48 commits | Latest commit: `2026-02-21 06:46:43 +0500`
- **License & Reuse Restrictions:** **GPL-3.0** (strong copyleft — derivative works must be released under GPL-3.0; study patterns only, do not copy code).
- **Current Commit SHA:** `41690f12e485e3ebe14e3041dbc873de1581e834`
- **Live Demo:** Firebase App Hosting config (`apphosting.yaml`), no public live URL verified.
- **Actual Implemented Features:** Multi-turn BA chat interface with Web Speech API voice support, one-click structured JSON requirement extraction (categorizing `Functional`, `NonFunctional`, `Domain`, and `Inverse` requirements with priority & confidence), Executive Summary generation, Mermaid activity diagram generation, speculative HTML-table cost/labor estimation, and conversation-history references export.
- **Tech Stack:** Next.js 15.3.6 (App Router), React 18, TypeScript, Firebase Genkit (`@genkit-ai/googleai` ^1.14.1), Zod (`^3.24.2`), ShadCN/UI (Radix), Tailwind CSS, Mermaid.js, Recharts.
- **Architecture:** Serverless Next.js Server Actions (`src/app/actions.ts`) calling 7 modular Firebase Genkit flows (`src/ai/flows/*.ts`).
- **Directory Structure:** `src/ai/flows/` (7 flows), `src/app/` (`page.tsx`, `report/page.tsx`, `actions.ts`), `src/components/{chat,common,ui}/`, `src/lib/`.
- **Core Algorithms:** Genkit prompt-and-flow orchestration with Handlebars templates (`{{#each history}}`) and Zod schema-constrained structured outputs.
- **Prompt Engineering Approach:** Role-based BA persona prompts embedded directly in `ai.definePrompt()` calls across 7 flows.
- **AI Provider & Model:** Google AI via Firebase Genkit (`googleai/gemini-2.5-flash` configured in `src/ai/genkit.ts`).
- **Structured Output Schemas:** Strict Zod schemas in every flow (e.g., `RequirementSchema`: `id`, `type: z.enum(["Functional", "NonFunctional", "Domain", "Inverse"])`, `description`, `priority`, `confidence_score: z.number().min(0).max(1)`).
- **Validation Mechanisms:** Genkit enforces Zod input/output schema validation at flow boundaries.
- **Evidence Traceability:** Appends raw conversation transcript as a "References" section at the end of the report, but individual requirements have **no** turn-ID or quote-span link back to the conversation; `confidence_score` is uncalibrated LLM self-reporting.
- **Ambiguity Detection Logic:** Conversational only (chat prompt instructs ReqBot to "ask clarifying questions"); no structured ambiguity taxonomy or scoring.
- **Contradiction Detection Logic:** None.
- **Missing Field Detection:** None structured (relies entirely on free-form LLM chat behavior); notable inclusion of `Inverse` requirements (what the system must NOT do).
- **Error Recovery:** Minimal — flows use non-null assertions (`return output!;`) with no retry, fallback, or partial-recovery logic.
- **Test Coverage Evidence:** **0 automated tests** (`package.json` has `lint` and `typecheck` only).
- **Performance Considerations:** Lightweight serverless calls to `gemini-2.5-flash`; report generation fans out across multiple flows.
- **UI/UX Patterns:** Clean ShadCN/UI chat workspace + live requirements sidebar + printable report page + Web Speech voice controls.
- **Known Limitations:** GPL-3.0 license; 0 tests; ungrounded self-reported confidence scores; speculative LLM-generated HTML cost tables (`generate-cost-estimation.ts`) risk XSS if unsanitized; no ambiguity/contradiction analysis.

---

### Rank #10 — `AungMyoKyaw/prd-creator` (Score: 66 / 100)
- **Direct URL:** https://github.com/AungMyoKyaw/prd-creator
- **Exact README H1 Title:** `# 📝 AI PRD Creator`
- **Primary Project Objective:** Guide users through a 3-step wizard (Input → Generate → Review) to transform a high-level product idea into a structured Markdown PRD using Google Gemini with AI quick-start auto-fill, section-level refinement, and offline draft management.
- **Owner:** `AungMyoKyaw`
- **Stars & Forks:** 36 stars / 11 forks
- **Commit Count & Latest Activity:** 46 commits | Latest commit: `2026-08-19 13:02:49 +0700`
- **License & Reuse Restrictions:** **None** (all rights reserved; study/reference only).
- **Current Commit SHA:** `9612f8e17275bdcc6a161f5b288aa6f5610da0a6`
- **Live Demo:** https://ai-prd-creator.vercel.app/
- **Actual Implemented Features:** 3-step wizard UI, AI Quick-Start prefill (`POST /api/prefill`) populating 11 structured PRD fields, full Markdown PRD generation (`POST /api/generate`), targeted section-level refinement (`POST /api/refine`), dynamic Gemini model selector (40+ models via `/api/models`), IndexedDB + localStorage draft manager (up to 12 drafts), PWA offline page, and Markdown export.
- **Tech Stack:** Next.js 15.5.4, React 19.1.1, TypeScript 5.9.2, `@google/genai` ^1.21.0, `idb` ^8.0.3, Tailwind CSS 4, Radix Dialog, `react-markdown` + `remark-gfm`, `@ducanh2912/next-pwa`.
- **Architecture:** Stateless Next.js App Router BYOK (Bring Your Own Key) API routes calling Google Gemini directly, paired with client-side IndexedDB persistence.
- **Directory Structure:** `src/app/api/{generate,models,prefill,refine,_lib}/`, `src/components/` (15+ UI components), `src/lib/prd.ts`, `specs/`.
- **Core Algorithms:** Structured JSON schema prefill + section-to-field mapping (`SECTION_FIELD_MAPPING`) enabling surgical section refinement without regenerating the entire document.
- **Prompt Engineering Approach:** Date/time-contextualized prompts (`getContextHeader()`) with persona framing ("product strategist" / "product management assistant") and full-document JSON context passed into section refinement.
- **AI Provider & Model:** Google Gemini via `@google/genai` (BYOK API key passed in request body; default `gemini-flash-latest`).
- **Structured Output Schemas:** Gemini `responseSchema` (`Type.OBJECT`) in `/api/prefill` enforcing 11 required string fields (`productName`, `targetAudience`, `problemStatement`, `proposedSolution`, `coreFeatures`, `keyFeatures`, `businessGoals`, `successMetrics`, `futureFeatures`, `techStack`, `constraints`).
- **Validation Mechanisms:** Manual TypeScript type-guard functions (`validateInputs`, `isPrdInput`) verifying string/array shapes and valid `sectionTitle` keys before invoking Gemini.
- **Evidence Traceability:** None — AI prefill expands a raw idea into plausible PRD fields without distinguishing user-stated facts from AI-invented assumptions.
- **Ambiguity Detection Logic:** None.
- **Contradiction Detection Logic:** None.
- **Missing Field Detection:** Form structure visually prompts users for 11 fields, but AI prefill fills missing fields with invented assumptions rather than flagging gaps for client clarification.
- **Error Recovery:** Standard HTTP 400/500 JSON error responses and empty-response check; no retry/backoff or schema-repair fallback.
- **Test Coverage Evidence:** **0 automated tests** (only ESLint + Prettier scripts in `package.json`).
- **Performance Considerations:** Client-side IndexedDB draft storage keeps server stateless; single-call generation latency bounded by chosen Gemini model.
- **UI/UX Patterns:** Compact Neo-Brutalism 3-step wizard, full-page Markdown PRD viewer, smart filename exports (`productname_prd_date.md`), and PWA offline resilience.
- **Known Limitations:** **Bug discovered in source audit:** `/api/prefill` accepts base64 `images` in the request body but never sends image bytes to Gemini—it only appends a text placeholder string (`[Note: This is a base64 encoded image...]`) to the prompt! Also has 0 tests, no license, and no ambiguity/contradiction/evidence analysis.
