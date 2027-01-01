# 07 — Repository Source Audit: Commit-Pinned Code Evidence & Architectural Takeaways

> **Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
> **Phase:** Phase 6 — Deep Source Code Audit  
> **Audit Workspace:** `C:\Users\ADMIN\.gemini\antigravity\brain\7b4742f1-c4a0-4469-9b1e-3e67aa46fdfe\scratch\github_audit\repos\`  
> **Methodology:** Every repository below was shallow-cloned (`git clone --depth 1 --single-branch`) and inspected read-only. Zero repository code or package installations were executed. All commit SHAs, file paths, and line ranges were verified directly from local cloned files.

---

## 1. Per-Repository Commit-Pinned Source Audit

---

### 1.1 `epifaneia/reqif-extractor`
- **Audited Commit SHA:** `5eb2759581aa0aae56500929956893288cb843c9` (2026-10-31)
- **Dependency Manifest:** [`requirements.txt#L1-L16`](https://github.com/epifaneia/reqif-extractor/blob/5eb2759581aa0aae56500929956893288cb843c9/requirements.txt#L1-L16) pins `docling==2.85.0`, `gmft==0.4.4`, `transformers==4.57.6` (explicitly pinned `<5` to avoid TATR `dilation=None` regression), and `pypdfium2==5.14.0`.
- **Schema-Constrained Extraction & Multi-Round Sentinel:** [`pipeline/s3_requirements.py#L40-L83`](https://github.com/epifaneia/reqif-extractor/blob/5eb2759581aa0aae56500929956893288cb843c9/pipeline/s3_requirements.py#L40-L83) loads externalized system prompts (`prompts/requirements_extraction.txt`) and enforces two Gemini `responseSchema` definitions (`REQS_SCHEMA` at L51–L73 and `AUDIT_SCHEMA` at L74–L83) with strict enum `type ∈ ["requirement", "information"]`. Comments at L9–L15 document that dense specs are extracted in iterative batches excluding already-seen `req_id`s, and invalid types are never silently coerced—they are tagged `type_coerced`.
- **Empirical Anti-Hallucination ID Policy:** [`utils/id_policy.py#L1-L36`](https://github.com/epifaneia/reqif-extractor/blob/5eb2759581aa0aae56500929956893288cb843c9/utils/id_policy.py#L1-L36) documents a real-world failure mode measured on 170 table rows: **167 of 170 items received fabricated LLM IDs**, 19 collided with real OEM IDs, and 49 of 214 items changed IDs across runs. The code fixes this deterministically (zero API calls) with a 4-tier policy: `VERBATIM` (literal in source) → `DERIVED` (`table_id.row`) → `PAGE-ANCHORED` (`TBL-P31.4`) → `REJECTED` (reported, never silent).
- **Deterministic Physical PDF Positional Audit:** [`pipeline/s5b_positions.py#L1-L50`](https://github.com/epifaneia/reqif-extractor/blob/5eb2759581aa0aae56500929956893288cb843c9/pipeline/s5b_positions.py#L1-L50) verifies monotonic order and parent hierarchy against the physical PDF (`audit_one(m.stem, fix=True)` at L39) and surfaces unlocatable `"ghosts"` (L45–L48) without deleting them.
- **Deterministic Source-Marker Reconciliation:** [`pipeline/s5c_infoguard.py#L40-L90`](https://github.com/epifaneia/reqif-extractor/blob/5eb2759581aa0aae56500929956893288cb843c9/pipeline/s5c_infoguard.py#L40-L90) scans a 120-character window (`_WINDOW = 120`, L41) after each requirement ID in unescaped Docling markdown for `\binformation\s+only\b` (L40), overriding LLM misclassifications back to `information` while writing a `.pre_infoguard.bak` backup (L87–L90).
- **Cryptographic Custody Ledger:** [`custodia/ledger.py#L33-L70`](https://github.com/epifaneia/reqif-extractor/blob/5eb2759581aa0aae56500929956893288cb843c9/custodia/ledger.py#L33-L70) records every model invocation in append-only JSONL (`logs/custody.jsonl`) with `actor`, `step`, `engine`, `leaves_machine`, `input_chars`, and truncated `input_sha256_16` (`hashlib.sha256(...).hexdigest()[:16]` at L50–L51)—never plaintext—for SIEM compliance.
- **Tests:** 4 deterministic test files verified in `tests/` (`test_custodia.py`, `test_id_policy.py`, `test_salida.py`, `todas.py`).

---

### 1.2 `NASA-SW-VnV/fret`
- **Audited Commit SHA:** `cf0f913cc15c41705e803593297e89cd6056b839` (2026-04-10)
- **Dependency & Build Manifest:** [`fret-electron/package.json#L1-L40`](https://github.com/NASA-SW-VnV/fret/blob/cf0f913cc15c41705e803593297e89cd6056b839/fret-electron/package.json#L1-L40) defines Electron/Webpack/Babel/Flow/ESLint scripts and a multi-stage test pipeline (`test-all` at L33: `lint && flow && build && test sem && test e2e`).
- **Restricted-English Parser & Static Semantic Checks:** [`fret-electron/app/parser/FretSemantics.js#L6-L80`](https://github.com/NASA-SW-VnV/fret/blob/cf0f913cc15c41705e803593297e89cd6056b839/fret-electron/app/parser/FretSemantics.js#L6-L80) wires ANTLR4 (`RequirementLexer`, `RequirementParser`, `AnnotatingErrorListener`) to `SemanticsAnalyzer`. `checkReqt()` (L54–L69) deterministically catches NuSMV/R2U2 reserved words (L29–L41), trailing unparsed text (L60–L61), and illegal probabilities outside `[0, 1]` (L62–L67).
- **Formal Realizability & Conflict Diagnosis:**
  - [`fret-electron/analysis/realizabilityCheck.js#L21-L80`](https://github.com/NASA-SW-VnV/fret/blob/cf0f913cc15c41705e803593297e89cd6056b839/fret-electron/analysis/realizabilityCheck.js#L21-L80) spawns external formal solvers (`jrealizability` at L22, `kind2 --lus_main` at L66) and parses exit codes (`0` realizable, `40` unrealizable, `30` unknown at L75–L79) plus JSON counterexample traces (L40–L44).
  - [`fret-electron/analysis/DiagnosisEngine.js#L19-L70`](https://github.com/NASA-SW-VnV/fret/blob/cf0f913cc15c41705e803593297e89cd6056b839/fret-electron/analysis/DiagnosisEngine.js#L19-L70) implements hitting-set tree (`HSNode`, L33) partitioning (`getPartition`, L47–L68) to isolate `minConflicts` (L36) and `counterExamples` (L38) among contradictory requirements.
- **Tests:** 74 test/spec artifacts including Playwright E2E config (`fret-electron/playwright.config.js`) and semantic test runners.

---

### 1.3 `calderbuild/VibeDoc`
- **Audited Commit SHA:** `33cd52af372da4c8412d2bce46bed3cf351fa42b` (2026-12-21)
- **Dependency Manifest:** [`requirements.txt#L1-L19`](https://github.com/calderbuild/VibeDoc/blob/33cd52af372da4c8412d2bce46bed3cf351fa42b/requirements.txt#L1-L19) is lean and clean (`fastapi>=0.115.2`, `pydantic>=2.0.0`, `requests`, `python-docx`, `reportlab`, `pytest>=8.0.0`).
- **Typed Domain Contracts & Provenance Constants:** [`vibedoc/models.py#L15-L66`](https://github.com/calderbuild/VibeDoc/blob/33cd52af372da4c8412d2bce46bed3cf351fa42b/vibedoc/models.py#L15-L66) defines canonical severity weights (`SEVERITY_ORDER`), audit categories, and explicit provenance tags (`MODE_DETERMINISTIC`, `MODE_AI_ENHANCED`, `SOURCE_STATIC`, `SOURCE_LLM` at L55–L58).
- **Deterministic 7-Rule Gap Auditor:** [`vibedoc/gap_auditor.py#L58-L95`](https://github.com/calderbuild/VibeDoc/blob/33cd52af372da4c8412d2bce46bed3cf351fa42b/vibedoc/gap_auditor.py#L58-L95) defines 7 deterministic static rules (`AUTH-001`, `VAL-001`, `ERR-001`, `SEC-001..003`, `REL-001`), severity deductions (`SEVERITY_PENALTY` at L68–L73: critical=-20, high=-12, medium=-6, low=-2), and a public-route allowlist (`PUBLIC_ROUTE_SEGMENTS`, L76–L95) to avoid false-positive auth warnings.
- **SpecPack Generator with Offline Fallback:** [`vibedoc/spec_generator.py#L31-L95`](https://github.com/calderbuild/VibeDoc/blob/33cd52af372da4c8412d2bce46bed3cf351fa42b/vibedoc/spec_generator.py#L31-L95) enforces input/output bounds (`MIN_IDEA_LENGTH=8`, `MAX_IDEA_LENGTH=8_000`, `MAX_AGENTS_MD_LINES=145`, `4..6` vertical slices) and integrates `validate_mermaid_syntax` (L19) + `redact_secrets` (L28).
- **Multi-Provider HTTP Client:** [`vibedoc/llm_client.py#L23-L90`](https://github.com/calderbuild/VibeDoc/blob/33cd52af372da4c8412d2bce46bed3cf351fa42b/vibedoc/llm_client.py#L23-L90) supports DeepSeek, Gemini, SiliconFlow, Ollama, custom OpenAI-compatible endpoints, and `offline` mode with secret redaction (`REDACTED_MARKER = "[REDACTED]"`, L83) and 90s timeouts.
- **Tests:** [`tests/test_spec_and_export.py#L40-L64`](https://github.com/calderbuild/VibeDoc/blob/33cd52af372da4c8412d2bce46bed3cf351fa42b/tests/test_spec_and_export.py#L40-L64) runs a `@pytest.mark.parametrize` matrix across all 5 stack presets × 3 languages verifying offline deterministic mode, slice bounds, line limits, and Mermaid v11 syntax validity (alongside 5 other test files).

---

### 1.4 `erayendes/kortext`
- **Audited Commit SHA:** `f252450e91a00fb96e1dbadfe4747feba62402f7` (2026-12-15)
- **Dependency Manifest:** [`package.json#L30-L68`](https://github.com/erayendes/kortext/blob/f252450e91a00fb96e1dbadfe4747feba62402f7/package.json#L30-L68) uses minimal runtime dependencies (`better-sqlite3`, `express` v5) and native Node/tsx testing (`tsx --test test/*.test.ts` at L36).
- **Deterministic Brief Readiness Gate:** [`server/readiness.ts#L14-L104`](https://github.com/erayendes/kortext/blob/f252450e91a00fb96e1dbadfe4747feba62402f7/server/readiness.ts#L14-L104) implements `assessBrief(content)`: strips YAML frontmatter (L51–L55), filters out headings, blockquotes, and bracket template placeholders (`/^[-*]?\s*\[[^\]]*\]$/`, L60–L63), requires `MIN_BODY_CHARS = 240` (L49, L79), and checks 5 required brief dimensions (`BRIEF_SECTIONS`, L31–L46: Vision/Goals, Audience/Personas, Interface Language/Locale, KPIs, Future/Out-of-Scope). Readiness verdicts are cached by `briefHash` in `.kortext/.readiness.json` (L23–L27, L152–L164).
- **Document Governance & Conflict State Machine:** [`server/docs.ts#L16-L76`](https://github.com/erayendes/kortext/blob/f252450e91a00fb96e1dbadfe4747feba62402f7/server/docs.ts#L16-L76) models every project document (`DocInfo`) with `blocked` (unapproved upstream inputs), `dependentOn`, `openQuestions`, `revisionRequests` (`from`, `reason`, `pending`), `denied`, `outgoing` (must be decided before approval), `warnings`, and `conflicts`.
- **Job Runner & Failure Taxonomy:** [`server/runner.ts#L51-L86`](https://github.com/erayendes/kortext/blob/f252450e91a00fb96e1dbadfe4747feba62402f7/server/runner.ts#L51-L86) enforces explicit `JobKind` (`write | revise | recheck | review | plan`) and privacy-preserving `FailReason` (`timeout | exit_code | no_output | stopped | restart`) telemetry that never leaks prompts or project paths.
- **Tests:** 15 TypeScript test files in `test/` (`daemon.test.ts`, `docs.test.ts`, `engines.test.ts`, `order.test.ts`, `projects.test.ts`, etc.).

---

### 1.5 `Ta1al/automated-SRS-generator`
- **Audited Commit SHA:** `64737c19e34be2403db5c8aac27a8fb6a4bf327d` (2026-05-20)
- **Dependency Manifest:** [`requirements.txt#L1-L31`](https://github.com/Ta1al/automated-SRS-generator/blob/64737c19e34be2403db5c8aac27a8fb6a4bf327d/requirements.txt#L1-L31) pins FastAPI, `sse-starlette`, `langgraph==1.0.10rc1`, `langgraph-checkpoint-postgres==2.0.10`, `chromadb==0.6.3`, `pydantic==2.10.6`, `python-docx`, and `pytest==9.0.3`.
- **LangGraph State Schema & Reducers:** [`app/graph/state.py#L27-L95`](https://github.com/Ta1al/automated-SRS-generator/blob/64737c19e34be2403db5c8aac27a8fb6a4bf327d/app/graph/state.py#L27-L95) defines custom reducers (`merge_sections`, `merge_dicts`, `merge_lists`) for parallel section drafting, plus `IngestionSummary` (14 structured intake fields, L72–L88) and `ClarificationQuestion` (category, group 0–3, priority, question, L90–L95).
- **5-Phase Conditional Graph Topology:** [`app/graph/graph.py#L47-L94`](https://github.com/Ta1al/automated-SRS-generator/blob/64737c19e34be2403db5c8aac27a8fb6a4bf327d/app/graph/graph.py#L47-L94) routes between ingestion, 4-group sequential Q&A elicitation (`group_index < 3` at L88), parallel drafting, diagram generation, and revision mode (`revision_mode` at L49).
- **HITL Interrupts & Deterministic Diagram Fallback:** [`app/graph/nodes.py#L25-L33`](https://github.com/Ta1al/automated-SRS-generator/blob/64737c19e34be2403db5c8aac27a8fb6a4bf327d/app/graph/nodes.py#L25-L33) imports `langgraph.types.interrupt`, Pydantic `model_validator`, ChromaDB `retrieve`, and `validate_mermaid_syntax`; L57–L110 deterministically synthesizes PlantUML use-case diagrams directly from `IngestionSummary` actors and flows.
- **Structured Elicitation Prompts:** [`app/graph/prompts.py#L11-L95`](https://github.com/Ta1al/automated-SRS-generator/blob/64737c19e34be2403db5c8aac27a8fb6a4bf327d/app/graph/prompts.py#L11-L95) requires every clarification question to return `suggested_options` and a `rationale` explaining why the answer is needed (L66–L74).
- **Tests:** [`app/tests/test_main.py#L21-L70`](https://github.com/Ta1al/automated-SRS-generator/blob/64737c19e34be2403db5c8aac27a8fb6a4bf327d/app/tests/test_main.py#L21-L70) replaces PostgreSQL checkpointer with LangGraph `MemorySaver` and mocks ChromaDB to test FastAPI endpoints asynchronously via `httpx.AsyncClient`.

---

### 1.6 `OlgaKalinina101/requirements_extractor`
- **Audited Commit SHA:** `c4f0d24fa96732f88f9c6be548e9e9271c0be01b` (2026-11-03)
- **Dependency Manifest:** [`requirements.txt#L1-L49`](https://github.com/OlgaKalinina101/requirements_extractor/blob/c4f0d24fa96732f88f9c6be548e9e9271c0be01b/requirements.txt#L1-L49) combines `pymupdf`, `pymupdf4llm`, `pytesseract`, `opencv-python-headless`, `tenacity>=8.5.0` (exponential backoff retries), FastAPI, SQLAlchemy 2, Alembic, `python-docx`, `openpyxl`, and `pytest`/`pytest-cov`.
- **Database-Level Source Quote Traceability:** [`alembic/versions/017_add_source_quote.py#L17-L22`](https://github.com/OlgaKalinina101/requirements_extractor/blob/c4f0d24fa96732f88f9c6be548e9e9271c0be01b/alembic/versions/017_add_source_quote.py#L17-L22) adds a dedicated `source_quote` text column to `requirements`, complementing `008_add_requirement_history.py` (AI-vs-human edit audit) and `016_add_document_pages.py` (page storage).
- **Multi-Strategy Source Page Locator:** [`src/page_finder.py#L1-L70`](https://github.com/OlgaKalinina101/requirements_extractor/blob/c4f0d24fa96732f88f9c6be548e9e9271c0be01b/src/page_finder.py#L1-L70) maps extracted requirements back to PDF pages via 3 fallback strategies (100-char exact → 50-char short → stop-word-filtered token overlap using combined `RUSSIAN_STOP_WORDS | ENGLISH_STOP_WORDS` at L46).
- **Parallel Batch Extraction:** [`src/requirements_extractor.py#L58-L85`](https://github.com/OlgaKalinina101/requirements_extractor/blob/c4f0d24fa96732f88f9c6be548e9e9271c0be01b/src/requirements_extractor.py#L58-L85) validates provider API keys explicitly and extracts requirements in parallel batches (`batch_size: int = 7`, L76) with WebSocket progress callbacks.
- **Tests:** [`tests/test_extractor.py#L20-L85`](https://github.com/OlgaKalinina101/requirements_extractor/blob/c4f0d24fa96732f88f9c6be548e9e9271c0be01b/tests/test_extractor.py#L20-L85) unit-tests config initialization, `Requirement` model serialization, TOC entries, and section page ranges (alongside 3 additional test modules).

---

### 1.7 `parallelromb/scoper`
- **Audited Commit SHA:** `078e3708f1b9e8479a81ea527a50af3b3a1f1b46` (2026-04-28)
- **Dependency Manifests:** [`requirements.txt#L1-L9`](https://github.com/parallelromb/scoper/blob/078e3708f1b9e8479a81ea527a50af3b3a1f1b46/requirements.txt#L1-L9) (FastAPI, `aiosqlite`, `httpx`, `pyyaml`) and [`frontend/package.json#L12-L24`](https://github.com/parallelromb/scoper/blob/078e3708f1b9e8479a81ea527a50af3b3a1f1b46/frontend/package.json#L12-L24) (React 19, `@xyflow/react` v12, Zustand, Recharts, Tailwind 4).
- **YAML Skill Schemas (Prompt-Only, Unenforced):** [`backend/agents/skills/requirement_extractor.yaml#L14-L43`](https://github.com/parallelromb/scoper/blob/078e3708f1b9e8479a81ea527a50af3b3a1f1b46/backend/agents/skills/requirement_extractor.yaml#L14-L43) and [`backend/agents/skills/risk_scorer.yaml#L16-L48`](https://github.com/parallelromb/scoper/blob/078e3708f1b9e8479a81ea527a50af3b3a1f1b46/backend/agents/skills/risk_scorer.yaml#L16-L48) define clean `output_schema` blocks (`functional`, `non_functional`, `constraints`, `assumptions`, and `likelihood * impact` risk scoring), but rely solely on `"Respond with ONLY valid JSON matching the output schema."`
- **Fragile JSON Extraction Without Schema Validation or Retry:** [`backend/orchestrator/executor.py#L52-L81`](https://github.com/parallelromb/scoper/blob/078e3708f1b9e8479a81ea527a50af3b3a1f1b46/backend/orchestrator/executor.py#L52-L81) implements `_extract_json()` via 3 heuristic fallbacks (`json.loads` → regex fence → `{...}` slice) and on failure silently returns `{"raw_response": text, "_parse_error": True}` (L80) with zero schema check or retry.
- **Robust Frontend DAG Validator:** [`frontend/src/lib/graph-validator.ts#L10-L80`](https://github.com/parallelromb/scoper/blob/078e3708f1b9e8479a81ea527a50af3b3a1f1b46/frontend/src/lib/graph-validator.ts#L10-L80) validates input/output node presence, incoming edge connectivity, and 3-color DFS cycle detection (`WHITE/GRAY/BLACK` at L68–L80).
- **Tests:** 0 automated test files verified.

---

### 1.8 `eduardenoiu/NALABS`
- **Audited Commit SHA:** `feaa2a4121034190ac14143a4675b0ee36a75503` (2025-06-18)
- **Dependency Manifest:** [`NALABSpy/requirements.txt#L1-L40`](https://github.com/eduardenoiu/NALABS/blob/feaa2a4121034190ac14143a4675b0ee36a75503/NALABSpy/requirements.txt#L1-L40) pins `spacy==3.5.2`, `textblob==0.17.1`, `textstat==0.7.3`, `nltk==3.8.1`, `pandas==2.0.1`, `openpyxl==3.1.2`.
- **Deterministic Smell Lexicons & Thresholds:** [`NALABSpy/func_core/nalabs_rules.py#L15-L110`](https://github.com/eduardenoiu/NALABS/blob/feaa2a4121034190ac14143a4675b0ee36a75503/NALABSpy/func_core/nalabs_rules.py#L15-L110) defines 10 curated word sets (`ambiguous_words`, `requirement_keywords`, `security_keywords`, `optionality_keywords`, `conjunction_keywords`, `continuances_keywords`, `imperatives_keywords`, `vagueness_keywords`, `references_keywords`, `subjectivity_keywords`, `weakness_keywords`), readability floor `DEFAULT_MINIMUM_REQUIRED_READING_SCORE = 30` (L77), and subjectivity ceiling `DEFAULT_MAXIMUM_ALLOWED_SUBJECTIVITY_SCORE = 0.5` (L78). **Audit defect:** `contains_any_keywords` (L105–L106) uses `keyword in requirement.lower()` without `\b` word boundaries, producing false positives on short conjunctions/modals (`"or"`, `"if"`, `"can"`).
- **Batch CLI Runner:** [`NALABSpy/NALABS.py#L50-L90`](https://github.com/eduardenoiu/NALABS/blob/feaa2a4121034190ac14143a4675b0ee36a75503/NALABSpy/NALABS.py#L50-L90) iterates requirements with a non-string guard (L54–L60) and optional non-issue suppression (`hide_non_issues=True`).
- **C# Parallel Metric Engine:** [`RCM/Requirement.cs#L58-L85`](https://github.com/eduardenoiu/NALABS/blob/feaa2a4121034190ac14143a4675b0ee36a75503/RCM/Requirement.cs#L58-L85) evaluates 7 smell metric classes in parallel (`Parallel.ForEach`, L60).
- **Tests:** Sample data fixtures in `test/` only; 0 automated unit tests.

---

### 1.9 `weedu230/reqbot`
- **Audited Commit SHA:** `41690f12e485e3ebe14e3041dbc873de1581e834` (2026-02-21)
- **Dependency Manifest:** [`package.json#L15-L61`](https://github.com/weedu230/reqbot/blob/41690f12e485e3ebe14e3041dbc873de1581e834/package.json#L15-L61) wires Next.js 15.3.6, `@genkit-ai/googleai` ^1.14.1, `genkit` ^1.14.1, `zod` ^3.24.2, `mermaid` ^10.9.1, and Radix/ShadCN UI.
- **AI Configuration:** [`src/ai/genkit.ts#L1-L7`](https://github.com/weedu230/reqbot/blob/41690f12e485e3ebe14e3041dbc873de1581e834/src/ai/genkit.ts#L1-L7) hardcodes `model: 'googleai/gemini-2.5-flash'`.
- **Zod-Constrained Extraction Flow:** [`src/ai/flows/extract-requirements-and-generate-json.ts#L21-L70`](https://github.com/weedu230/reqbot/blob/41690f12e485e3ebe14e3041dbc873de1581e834/src/ai/flows/extract-requirements-and-generate-json.ts#L21-L70) enforces `RequirementSchema` (`id`, `type: z.enum(["Functional", "NonFunctional", "Domain", "Inverse"])`, `description`, `priority`, `confidence_score`). **Audit findings:** (1) `confidence_score` is ungrounded LLM self-rating with no source quote or turn reference; (2) `return output!;` (L68) uses an unsafe non-null assertion with no error recovery.
- **Conversational Elicitation & Raw HTML Risk:** [`src/ai/flows/generate-chat-response.ts#L36-L62`](https://github.com/weedu230/reqbot/blob/41690f12e485e3ebe14e3041dbc873de1581e834/src/ai/flows/generate-chat-response.ts#L36-L62) uses an open-ended BA prompt without structured coverage tracking; [`src/ai/flows/generate-cost-estimation.ts#L32-L63`](https://github.com/weedu230/reqbot/blob/41690f12e485e3ebe14e3041dbc873de1581e834/src/ai/flows/generate-cost-estimation.ts#L32-L63) asks the LLM to emit a raw HTML `<table>` string directly, creating a UI fragility/XSS surface if rendered unsanitized.
- **Tests:** 0 automated test files.

---

### 1.10 `AungMyoKyaw/prd-creator`
- **Audited Commit SHA:** `9612f8e17275bdcc6a161f5b288aa6f5610da0a6` (2026-08-19)
- **Dependency Manifest:** [`package.json#L13-L24`](https://github.com/AungMyoKyaw/prd-creator/blob/9612f8e17275bdcc6a161f5b288aa6f5610da0a6/package.json#L13-L24) uses `@google/genai` ^1.21.0, `next` 15.5.4, `react` 19.1.1, `idb` ^8.0.3, `react-markdown`, `remark-gfm`.
- **Schema-Constrained Prefill & Discovered Multimodal Bug:** [`src/app/api/prefill/route.ts#L38-L85`](https://github.com/AungMyoKyaw/prd-creator/blob/9612f8e17275bdcc6a161f5b288aa6f5610da0a6/src/app/api/prefill/route.ts#L38-L85) properly uses Gemini `responseMimeType: 'application/json'` and `responseSchema` (L62–L85) for 11 required PRD fields. **Critical source-audit bug:** L39–L48 accepts base64 `images` from the client but **never passes image inlineData to Gemini**—it only appends the literal string `"[Note: This is a base64 encoded image that provides visual context...]"` into the text prompt!
- **Generation & Section Refinement:** [`src/app/api/generate/route.ts#L6-L86`](https://github.com/AungMyoKyaw/prd-creator/blob/9612f8e17275bdcc6a161f5b288aa6f5610da0a6/src/app/api/generate/route.ts#L6-L86) and [`src/app/api/refine/route.ts#L54-L85`](https://github.com/AungMyoKyaw/prd-creator/blob/9612f8e17275bdcc6a161f5b288aa6f5610da0a6/src/app/api/refine/route.ts#L54-L85) implement manual runtime type guards (`validateInputs`, `isPrdInput`) and surgical section refinement via `SECTION_FIELD_MAPPING`, but perform zero ambiguity/gap/contradiction detection and pass BYOK API keys per request.
- **Tests:** 0 automated test files.

---

## 2. Cross-Repo Architectural Takeaways for BriefReady

### 2.1 Proven Patterns Worth Adopting (Conceptually)
1. **Code-Bounded AI Architecture (`epifaneia/reqif-extractor`, `calderbuild/VibeDoc`, `erayendes/kortext`):**
   - Treat the LLM as a bounded extractor/synthesizer inside deterministic code gates—never as the sole arbiter of IDs, completeness, or pass/fail status.
   - Always separate and visibly tag **`static/deterministic` findings** vs **`llm` findings** (`vibedoc/models.py` L57–L58) and **never silently coerce** invalid outputs (`s3_requirements.py` L14–L15).
2. **Verbatim Quote & Span Traceability (`epifaneia/reqif-extractor`, `OlgaKalinina101/requirements_extractor`):**
   - Every extracted requirement, risk, ambiguity, or contradiction MUST store a verbatim `source_quote` (`017_add_source_quote.py`) verified against the original input text (`id_policy.py` / `page_finder.py`). Anything not grounded in source text must be explicitly marked as `INFERRED` or `MISSING`.
3. **Two-Stage Readiness Gate (`erayendes/kortext`):**
   - Run an instant, zero-cost deterministic floor check (prose length, placeholder stripping, mandatory brief dimensions) before spending LLM tokens, and cache verdicts by content hash (`briefHash`).
4. **Structured Clarification with Options & Rationales (`Ta1al/automated-SRS-generator`):**
   - Don't just output a vague list of questions—group clarification questions by dimension (Scope, Users/Roles, NFRs, Constraints/Edge Cases) and include **why it matters (`rationale`)** plus **concrete `suggested_options`** clients can click to answer fast.
5. **Deterministic Offline Fallback + Parametrized Test Matrix (`calderbuild/VibeDoc`, `epifaneia/reqif-extractor`):**
   - Keep core deterministic checks (smell detection, missing-section floor, schema validation, export) runnable offline with zero API keys so CI tests and hackathon demos never fail on rate limits.

### 2.2 Common Failure Modes Across Audited Repos (Pitfalls BriefReady Must Avoid)
| Failure Mode | Observed In | How BriefReady Solves It |
|---|---|---|
| **Silent Assumption Invention** (filling missing client info with plausible fiction instead of flagging gaps) | `AungMyoKyaw/prd-creator`, `weedu230/reqbot`, `parallelromb/scoper` | Explicitly classify every brief field as `EXPLICIT (cited)`, `AMBIGUOUS (flagged)`, `CONTRADICTORY (flagged)`, or `MISSING (question generated)`. |
| **Zero Contradiction Detection** (9 of 10 LLM/NLP repos—only NASA FRET does formal conflict detection!) | All LLM repos (`VibeDoc`, `automated-SRS-generator`, `requirements_extractor`, `scoper`, `reqbot`, `prd-creator`, `NALABS`) | Implement a dedicated cross-requirement contradiction pass comparing extracted constraints, timelines, budgets, and scope rules with paired verbatim quotes. |
| **Ungrounded LLM Confidence Scores** | `weedu230/reqbot` (`confidence_score` 0–1 with no evidence) | Replace opaque LLM self-scores with deterministic rubric scores grounded in quote coverage, smell count, missing required fields, and unresolved contradictions. |
| **Unenforced Prompt-Only JSON Schemas & Fragile Parsing** | `parallelromb/scoper` (`_parse_error: True`), `weedu230/reqbot` (`output!`) | Enforce strict structured outputs (Pydantic / Zod + provider JSON schema) with bounded validation-repair retries and deterministic fallback. |
| **Naive Substring Smell Matching** | `eduardenoiu/NALABS` (`keyword in req.lower()`) | Use word-boundary regexes (`\b...\b`) + exact character offsets so smells highlight precisely in the original brief without false positives. |
| **Missing Automated Tests** (4 of 10 repos have 0 tests) | `scoper`, `NALABS`, `reqbot`, `prd-creator` | Ship unit tests for every deterministic detector, schema validator, and exporter, plus mocked LLM pipeline integration tests. |

### 2.3 The White-Space Opportunity for BriefReady
No single audited open-source repository combines all five capabilities required for real-world **Project Brief Review**:
1. **Messy free-form client brief ingestion** (emails, RFPs, notes, PDFs) — *missing from NASA FRET*.
2. **Deterministic linguistic smell + missing-field floor checks** — *present in NALABS/Kortext, missing from all LLM PRD/SRS generators*.
3. **Cross-statement semantic contradiction detection with paired verbatim quotes** — *missing from 100% of audited LLM repos*.
4. **Verbatim evidence grounding & human-in-the-loop auditability** — *only present in `reqif-extractor` and `requirements_extractor`*.
5. **Actionable, option-backed client clarification questions + readiness score** — *partially in `automated-SRS-generator` and `kortext`, never unified with smell/contradiction auditing*.

BriefReady directly fills this exact intersection.
