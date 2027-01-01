# 15 — Source, Provenance & License Compliance Register

**Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
**Audit & Access Date:** 2026-12-27  
**Scope:** Master deduplicated register of all primary sources, URLs, commit SHAs, open-source licenses, academic citations, anonymised user discussions, and AI/research integrity disclosures synthesized from Reports `01` through `09`.

---

## 1. Register Overview & Audit Metadata

| Metadata Field | Value |
| :--- | :--- |
| **Primary Access & Verification Date** | `2026-12-27` |
| **Source Reports Audited** | `01_Platform_Coverage.md`, `02_Hackathon_Winners.md`, `03_Industry_Product_Inventory.md`, `04_Company_Signature_Features.md`, `06_Top_10_GitHub_Repositories.md`, `07_Repository_Source_Audit.md`, `08_Research_Papers_and_Algorithms.md`, `09_Real_User_Pain_Points.md` |
| **Total Unique Primary Sources Cataloged** | **174** (deduplicated across all 7 register tables; zero double-counting of cross-referenced URLs) |
| **Product Code Copied or Generated** | **0 lines** (strict research-only phase; read-only repository audits) |

### 1.1 Deduplicated Source Breakdown

| Source Category | Unique Count | Register Section |
| :--- | :---: | :--- |
| Hackathon Platforms & Event Organizers | 13 | Section 2.1 |
| Hackathon Projects & Verified Winners | 26 | Section 2.2 |
| Live Commercial & Industry Products | 31 | Section 3.1 |
| Product Discovery Directories & Package Registries | 13 | Section 3.2 |
| Open-Source GitHub Repositories (10 Audited + 6 BriefReady + 7 Runners-Up/Adjacent) | 23 | Section 4 |
| Academic Papers, Datasets & Technical Standards (1 Standard + 18 Papers + 4 Supplementary) | 23 | Section 5 |
| Real User Discussions (Anonymised Practitioner Threads) | 45 | Section 6 |
| **Total Unique Sources** | **174** | **All Sections** |

### 1.2 Deduplication Methodology
1. **Canonical URL Normalization:** URLs appearing across multiple reports (e.g., `github.com/LegacyAIDev/pitch-craft` in Reports `01` and `02`; all 31 commercial vendor domains in Reports `03` and `04`; Top 10 GitHub repos in Reports `06` and `07`; Reddit/HN/DEV threads in Reports `01` and `09`) were collapsed into a single canonical entry in their primary category.
2. **Cross-Reference Separation:** Where a hackathon project (Section 2.2) also had a public GitHub repository (e.g., `SCOPELINE`, `PitchCraft`, `Ambiguity Compiler`, `BriefReady`), the project submission entry is recorded in Section 2.2 and its repository/license record is cataloged once in Section 4.
3. **Independent Discussion Verification:** All 45 practitioner discussions in Section 6 represent unique thread/article URLs with zero cross-post duplicates.

### 1.3 Access Limitation Summary
- **47 of 58 platforms** in the global discovery universe were genuinely queried via live web search and public APIs (`42` returned directly relevant findings; `5` returned minimal/zero direct hits due to login walls or index limits: `x.com`, `linkedin.com`, `gitlab.com`, `hackathon.com`, `unstop.com`).
- **11 platforms** were explicitly excluded from direct querying and documented transparently in `01_Platform_Coverage.md`: Facebook, Instagram, TikTok, Threads, Discord archives, Telegram, Slack archives, Bluesky, Mastodon (login walls / private chats / fragmented indexing), plus Google Scholar and Papers With Code (superseded by direct Semantic Scholar, arXiv, Zenodo, GitHub, and Hugging Face queries).
- **Hackathon Winner Verification:** Only **8 of 25** profiled hackathon projects had independently verified winner badges/announcements on Devpost or Lablab.build. All other submissions (including CodeOfDuty `BriefReady` variants whose final results are hosted in private *We Code Coders* channels) are explicitly labeled as unverified/participant or finalist.
- **Post Dates:** Exact ISO dates (`YYYY-MM-DD`) in Section 6 are reported only where verified via public APIs (Hacker News Firebase API, DEV.to API, Stack Exchange API); all other threads are explicitly marked `Date not shown in snippet`.

---

## 2. Hackathon Platforms & Project Sources

### 2.1 Hackathon Platforms & Organizers (13 Sources)

| # | Platform / Organizer | Category | Relevant Findings | URL | Access Date |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Devpost** | Hackathon Platform | 18 profiled projects (6 verified winners) | https://devpost.com/software | 2026-12-27 |
| 2 | **Devfolio** | Hackathon Platform | 4 projects (`Fairwork_AI`, `PolicyPal`, `HandOffIQ`, `Nexus-0`) | https://devfolio.co | 2026-12-27 |
| 3 | **Lablab.ai / Lablab.build** | Hackathon Platform | 2 verified winners (`SoloTrace`, `Amend`) | https://lablab.ai ; https://lablab.build | 2026-12-27 |
| 4 | **DoraHacks** | Hackathon Platform | BUIDL submissions (`ScopeLine`, `PRD.md` specs) | https://dorahacks.io/buidl | 2026-12-27 |
| 5 | **ETHGlobal** | Hackathon Platform | `Freelance Trail` showcase | https://ethglobal.com/showcase | 2026-12-27 |
| 6 | **We Code Coders (CodeOfDuty)** | Event Organizer | Official organizer of CodeOfDuty Hackathon (`BriefReady` problem statement) | https://wecodecoders.in | 2026-12-27 |
| 7 | **Unstop** | Hackathon Platform | Indian national hackathon index (submissions login-gated) | https://unstop.com/hackathons | 2026-12-27 |
| 8 | **HackerEarth** | Hackathon Platform | Organizer scoping & problem-statement guides | https://www.hackerearth.com | 2026-12-27 |
| 9 | **Hack2skill** | Hackathon Platform | Corporate innovation challenges & MVP scoping guides | https://hack2skill.com | 2026-12-27 |
| 10 | **Major League Hacking (MLH)** | Hackathon Platform | Official judging rubric & scoping guidance | https://mlh.io | 2026-12-27 |
| 11 | **TAIKAI** | Hackathon Platform | Challenge Brief & deliverable structure benchmarks | https://taikai.network | 2026-12-27 |
| 12 | **HackerRank** | Hackathon Platform | HackerRank Orchestrate AI-agent ambiguity grading | https://www.hackerrank.com | 2026-12-27 |
| 13 | **Hackathon.com** | Hackathon Directory | Event aggregator (0 project-level archives) | https://www.hackathon.com | 2026-12-27 |

### 2.2 Hackathon Projects & Verified Winners (26 Projects)

| # | Source / Project | Platform | Status / Award | URL | Access Date |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **BriefReady (Multi-Team / CodeOfDuty)** | CodeOfDuty / Devpost / Scribd | Finalist in HackWithPune/CodePune (overall CodeOfDuty winner not publicly disclosed) | https://wecodecoders.in (`briefready.site`, `briefready.xyz`, Devpost/Scribd) | 2026-12-27 |
| 2 | **ScopeAI** | Devpost | **Verified Winner** — Build with MeDo Hackathon (Apr–Jun 2026) | https://devpost.com/software (ScopeAI) | 2026-12-27 |
| 3 | **TuyDui** | Devpost | **Verified Winner** — ImpactHack 2026 (Oct 2026) | https://devpost.com/software (TuyDui) | 2026-12-27 |
| 4 | **BriefCheck** | Devpost / Glama MCP | Participant / Submission (unverified winner) | https://devpost.com/software (BriefCheck) | 2026-12-27 |
| 5 | **SCOPELINE** | Devpost / DoraHacks | Participant / Submission — PayPal AI Hackathon (2026) | https://devpost.com/software (SCOPELINE) | 2026-12-27 |
| 6 | **FreelanceFlow** | Devpost | Participant / Submission (unverified winner) | https://devpost.com/software (FreelanceFlow) | 2026-12-27 |
| 7 | **Nemotron Brief Studio** | Devpost | Participant / Submission — NVIDIA Nemotron Hackathon (2026) | https://devpost.com/software (Nemotron Brief Studio) | 2026-12-27 |
| 8 | **Fairwork_AI** | Devfolio | Participant / Submission — Hacker House Goa (2025–2026) | https://devfolio.co/projects/fairwork-ai-5d66 | 2026-12-27 |
| 9 | **Scopecast** | Devpost | Participant / Submission (unverified winner) | https://devpost.com/software (Scopecast) | 2026-12-27 |
| 10 | **PitchCraft** | Devpost | **Verified Winner** — 1st Place & Most Innovative Idea (GTBIT/IEEE & Gemini) | https://devpost.com/software/pitchcraft | 2026-12-27 |
| 11 | **Ambiguity Compiler** | Devpost | Participant / Submission — OpenAI Build Week (2026) | https://devpost.com/software (Ambiguity Compiler) | 2026-12-27 |
| 12 | **ScopeLint** | Devpost | Participant / Submission (unverified winner) | https://devpost.com/software (ScopeLint) | 2026-12-27 |
| 13 | **SoloTrace: Every Requirement, Proven** | Lablab.ai / Lablab.build | **Verified Winner** — 3rd Place (#3), IBM Bob 2.0 Hackathon (Sept 2026) | https://lablab.build (SoloTrace) | 2026-12-27 |
| 14 | **Amend: Regulatory Redlines In, Verified PRs Out** | Lablab.ai / Lablab.build | **Verified Winner** — Winner / Top Project, IBM Bob 2.0 Hackathon (Sept 2026) | https://lablab.build (Amend) | 2026-12-27 |
| 15 | **CVP: Commit Verification Protocol** | Devpost | Participant / Submission — ForgeHacks Online (2026) | https://devpost.com/software (CVP) | 2026-12-27 |
| 16 | **HandOffIQ** | Devfolio | Participant / Submission — Cognition / Devfolio (2026) | https://devfolio.co/projects/handoffiq-9c60 | 2026-12-27 |
| 17 | **Polysynth-AI SME** | Devpost | Participant / Submission — Google Cloud Run Hackathon (2025–2026) | https://devpost.com/software (Polysynth-AI SME) | 2026-12-27 |
| 18 | **SourcePilot** | Devpost | Participant / Submission (unverified winner) | https://devpost.com/software (SourcePilot) | 2026-12-27 |
| 19 | **Chronos Timeline Analyzer** | Devpost | Participant / Submission (unverified winner) | https://devpost.com/software (Chronos Timeline Analyzer) | 2026-12-27 |
| 20 | **Plan2Ship** | Devpost | **Verified Winner** — 1st Place (PNC Challenge Hackathon, 2025–2026) | https://devpost.com/software (Plan2Ship) | 2026-12-27 |
| 21 | **Handful Is Not a Unit** | Devpost | **Verified Winner** — 1st Place (n8n AI Hackathon, 2026) | https://devpost.com/software (Handful Is Not a Unit) | 2026-12-27 |
| 22 | **Tracksync** | Devpost | **Verified Winner** — Most Creative Idea (UNIHACK, 2025–2026) | https://devpost.com/software (Tracksync) | 2026-12-27 |
| 23 | **Nexus-0** | Devfolio | Participant / Submission — Devfolio AI Hackathon (2026) | https://devfolio.co/projects/nexus-0 | 2026-12-27 |
| 24 | **Freelance Trail** | ETHGlobal | Participant / Submission — ETHOnline (2025–2026) | https://ethglobal.com/showcase (Freelance Trail) | 2026-12-27 |
| 25 | **MeetFlow & Product Mate** | Devpost | Participant / Submission (unverified winner) | https://devpost.com/software (MeetFlow; Product Mate) | 2026-12-27 |
| 26 | **PolicyPal** *(Phase 1 adjacent)* | Devfolio | Participant / Submission (in-scope vs. out-of-scope boundary tool) | https://devfolio.co/projects/policypal-9a2e | 2026-12-27 |

---

## 3. Commercial & Industry Product Sources

### 3.1 All 31 Audited Live Commercial Products

| # | Product | Vendor | Category | Pricing / Docs / Review URLs | Access Date |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | **Bonsai (Hello Bonsai)** | Hello Bonsai (Zoom) | Freelancer Ops | https://www.hellobonsai.com (G2, Reddit, Trustpilot) | 2026-12-27 |
| 2 | **HoneyBook** | HoneyBook Inc. | Freelancer Ops | https://www.honeybook.com (G2, GetApp, Reddit) | 2026-12-27 |
| 3 | **Dubsado** | Dubsado Inc. | Freelancer Ops | https://www.dubsado.com (G2, Reddit) | 2026-12-27 |
| 4 | **Content Snare** | Content Snare Pty Ltd | Client Intake | https://contentsnare.com (G2, Capterra) | 2026-12-27 |
| 5 | **ManyRequests** | ManyRequests Inc. | Agency Portal | https://www.manyrequests.com (G2, SoftwareAdvice) | 2026-12-27 |
| 6 | **Moxie (formerly Hectic)** | Moxie Software Inc. | Freelancer Ops | https://www.withmoxie.com (G2, Reddit) | 2026-12-27 |
| 7 | **Plutio** | Plutio Inc. | Freelancer Ops | https://www.plutio.com (G2, Capterra, Reddit) | 2026-12-27 |
| 8 | **Wethos** | Wethos Inc. | Freelance SOW | https://www.wethos.co (Capterra, GetApp) | 2026-12-27 |
| 9 | **Ignition** | Ignition Software | Proposals / Billing | https://www.ignitionapp.com (G2, Capterra, GetApp, Reddit) | 2026-12-27 |
| 10 | **Briefly (Briefly AI)** | Briefly AI | Brief Triage | https://www.trybriefly.com | 2026-12-27 |
| 11 | **Qwilr** | Qwilr Pty Ltd | Proposals | https://qwilr.com (G2) | 2026-12-27 |
| 12 | **PandaDoc** | PandaDoc Inc. | Proposals / SOW | https://www.pandadoc.com (Reddit, Trustpilot) | 2026-12-27 |
| 13 | **Proposify** | Proposify Inc. | Proposals / SOW | https://www.proposify.com (G2, Capterra, Trustpilot, Reddit) | 2026-12-27 |
| 14 | **Better Proposals** | Better Proposals Ltd | Proposals | https://betterproposals.io (G2, Capterra) | 2026-12-27 |
| 15 | **ScopeStack** | ScopeStack Inc. | IT CPQ / SOW | https://www.scopestack.io (Capterra) | 2026-12-27 |
| 16 | **ChatPRD** | ChatPRD Inc. | AI PRD | https://www.chatprd.ai (Reddit `r/ProductManagement`) | 2026-12-27 |
| 17 | **Specky** | Specky | AI PRD / Graph | https://specky.space | 2026-12-27 |
| 18 | **WriteMyPRD** | Olvy & The Product Folks | AI PRD | https://writemyprd.com | 2026-12-27 |
| 19 | **Productboard (Spark AI)** | Productboard Inc. | Product Discovery | https://www.productboard.com (G2, Reddit) | 2026-12-27 |
| 20 | **Notion AI** | Notion Labs Inc. | Workspace AI | https://www.notion.com (G2, Reddit `r/Notion`) | 2026-12-27 |
| 21 | **ClickUp Brain (Brain²)** | ClickUp Inc. | Workspace AI | https://clickup.com (G2, Reddit) | 2026-12-27 |
| 22 | **Linear (Linear Asks)** | Linear Orbit Inc. | Intake / Triage | https://linear.app (G2, Reddit) | 2026-12-27 |
| 23 | **Jira Product Discovery + Rovo** | Atlassian Pty Ltd | Product Discovery | https://www.atlassian.com/software/jira/product-discovery (G2, Reddit) | 2026-12-27 |
| 24 | **QVscribe** | QRA Corp | RE Validation | https://qracorp.com/qvscribe (G2, Capterra) | 2026-12-27 |
| 25 | **ScopeMaster** | ScopeMaster Ltd | RE Validation | https://www.scopemaster.com | 2026-12-27 |
| 26 | **Visure Requirements ALM + Vivia AI** | Visure Solutions | Enterprise ALM | https://visuresolutions.com (G2, Capterra) | 2026-12-27 |
| 27 | **Jama Connect + Connect Advisor** | Jama Software | Enterprise ALM | https://www.jamasoftware.com (G2, Capterra, Reddit) | 2026-12-27 |
| 28 | **IBM DOORS Next + RQA** | IBM | Enterprise ALM | https://www.ibm.com/products/requirements-management (G2, Reddit) | 2026-12-27 |
| 29 | **ReqView** | Eccam s.r.o. | Local-First RE | https://www.reqview.com (Capterra) | 2026-12-27 |
| 30 | **Modern Requirements4DevOps + Copilot4DevOps** | Modern Requirements | Azure DevOps RE | https://www.modernrequirements.com (G2, Capterra) | 2026-12-27 |
| 31 | **aqua cloud (aqua ALM)** | aqua cloud GmbH | QA / RE ALM | https://aqua-cloud.io (G2, Capterra) | 2026-12-27 |

### 3.2 Product Discovery Directories & Package Registries Queried (13 Sources)

| # | Platform / Package | Type | URL | Access Date |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **G2** | Software Review Directory | https://www.g2.com | 2026-12-27 |
| 2 | **Capterra** | Software Review Directory | https://www.capterra.com | 2026-12-27 |
| 3 | **AlternativeTo** | Software Discovery Directory | https://alternativeto.net | 2026-12-27 |
| 4 | **SaaSHub** | Software Discovery Directory | https://www.saashub.com | 2026-12-27 |
| 5 | **Futurepedia** | AI Tool Directory | https://www.futurepedia.io | 2026-12-27 |
| 6 | **There's An AI For That** | AI Tool Directory | https://theresanaiforthat.com | 2026-12-27 |
| 7 | **Toolify** | AI Tool Directory | https://www.toolify.ai | 2026-12-27 |
| 8 | **BetaList** | Startup Discovery Directory | https://betalist.com | 2026-12-27 |
| 9 | **AppSumo** | SMB Software Marketplace | https://appsumo.com | 2026-12-27 |
| 10 | **SourceForge** | Software Directory | https://sourceforge.net | 2026-12-27 |
| 11 | **langextract** | PyPI Package (Source-Grounded Extraction) | https://pypi.org/project/langextract/ | 2026-12-27 |
| 12 | **llm-extractinator** | PyPI Package (Pydantic Schema Extraction) | https://pypi.org/project/llm-extractinator/ | 2026-12-27 |
| 13 | **llm-ie** | PyPI Package (NER & Relation Extraction) | https://pypi.org/project/llm-ie/ | 2026-12-27 |

---

## 4. Open-Source GitHub Repositories & License Compliance Register

> [!IMPORTANT]
> **ZERO-COPY COMPLIANCE CONFIRMATION:** Every repository listed below was inspected **strictly read-only** for competitive benchmarking and architectural pattern study. **ZERO source code, templates, prompts, or assets were copied into BriefReady.** All future implementation of BriefReady will be original clean-room code authored during the official hackathon build window.

### 4.1 Top 10 Cloned & Source-Audited Open-Source Repositories (Phase 6)

| Rank | Owner / Repo | Audited Commit SHA | License | Reuse Restrictions & Compliance Notes | URL |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `epifaneia/reqif-extractor` | `5eb2759581aa0aae56500929956893288cb843c9` | **Apache-2.0** | Permissive; requires copyright notice, license copy, and NOTICE attribution if reused. **Zero code copied.** | https://github.com/epifaneia/reqif-extractor |
| 2 | `NASA-SW-VnV/fret` | `cf0f913cc15c41705e803593297e89cd6056b839` | **Apache-2.0*** | Permissive (GitHub API reports `NOASSERTION` due to `LICENSE.pdf`; `README.md` & headers declare Apache-2.0); requires attribution & notice. **Zero code copied.** | https://github.com/NASA-SW-VnV/fret |
| 3 | `calderbuild/VibeDoc` | `33cd52af372da4c8412d2bce46bed3cf351fa42b` | **MIT** | Permissive; requires copyright & permission notice if reused. **Zero code copied.** | https://github.com/calderbuild/VibeDoc |
| 4 | `erayendes/kortext` | `f252450e91a00fb96e1dbadfe4747feba62402f7` | **MIT** | Permissive; requires copyright & permission notice if reused. **Zero code copied.** | https://github.com/erayendes/kortext |
| 5 | `Ta1al/automated-SRS-generator` | `64737c19e34be2403db5c8aac27a8fb6a4bf327d` | **None (All Rights Reserved)** | **NO REUSE PERMITTED.** Default copyright applies; read-only architectural study only. **Zero code copied.** | https://github.com/Ta1al/automated-SRS-generator |
| 6 | `OlgaKalinina101/requirements_extractor` | `c4f0d24fa96732f88f9c6be548e9e9271c0be01b` | **None (All Rights Reserved)** | **NO REUSE PERMITTED.** Default copyright applies; read-only architectural study only. **Zero code copied.** | https://github.com/OlgaKalinina101/requirements_extractor |
| 7 | `parallelromb/scoper` | `078e3708f1b9e8479a81ea527a50af3b3a1f1b46` | **MIT** | Permissive; requires copyright & permission notice if reused. **Zero code copied.** | https://github.com/parallelromb/scoper |
| 8 | `eduardenoiu/NALABS` | `feaa2a4121034190ac14143a4675b0ee36a75503` | **MIT** | Permissive; requires copyright & permission notice if reused. **Zero code copied.** | https://github.com/eduardenoiu/NALABS |
| 9 | `weedu230/reqbot` | `41690f12e485e3ebe14e3041dbc873de1581e834` | **GPL-3.0 (Strong Copyleft)** | **STRICT COPYLEFT RESTRICTION.** Any derivative work incorporating code must be licensed under GPL-3.0. Inspected read-only; **zero code copied.** | https://github.com/weedu230/reqbot |
| 10 | `AungMyoKyaw/prd-creator` | `9612f8e17275bdcc6a161f5b288aa6f5610da0a6` | **None (All Rights Reserved)** | **NO REUSE PERMITTED.** Default copyright applies; read-only architectural study only. **Zero code copied.** | https://github.com/AungMyoKyaw/prd-creator |

### 4.2 Six CodeOfDuty / HackWithPune BriefReady Hackathon Repositories (Phase 3 Discovery)

| # | Owner / Repo | Commit SHA | License | Reuse Restrictions & Compliance Notes | URL |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `vishalvivek14332-source/Brief-Ready` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | **NO REUSE PERMITTED.** Same-hackathon prior-art discovery only; excluded from Top 10 code audit to preserve independence. **Zero code copied.** | https://github.com/vishalvivek14332-source/Brief-Ready |
| 2 | `aditipareekCodes/BriefReady` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | **NO REUSE PERMITTED.** Same-hackathon prior-art discovery only. **Zero code copied.** | https://github.com/aditipareekCodes/BriefReady |
| 3 | `Pranavms09/BriefReady` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | **NO REUSE PERMITTED.** Same-hackathon prior-art discovery only. **Zero code copied.** | https://github.com/Pranavms09/BriefReady |
| 4 | `priince-69/briefready` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | **NO REUSE PERMITTED.** Same-hackathon prior-art discovery only. **Zero code copied.** | https://github.com/priince-69/briefready |
| 5 | `Junaid2-7777/BriefReady` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | **NO REUSE PERMITTED.** Same-hackathon prior-art discovery only. **Zero code copied.** | https://github.com/Junaid2-7777/BriefReady |
| 6 | `Aman-2311/briefready-cybertron` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | **NO REUSE PERMITTED.** Same-hackathon prior-art discovery only. **Zero code copied.** | https://github.com/Aman-2311/briefready-cybertron |

### 4.3 Cloned Runners-Up & Adjacent Reference Repositories (7 Repos)

| # | Owner / Repo | Commit SHA | License | Reuse Restrictions & Compliance Notes | URL |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `marcosmodly/client-brief-generator` | `e69a7424b9809a009be40c7dc796fdccb4bc4ab8` | **MIT** | Permissive (attribution required if reused). Runner-up in Phase 6. **Zero code copied.** | https://github.com/marcosmodly/client-brief-generator |
| 2 | `AhmadSubadri/llm-requirement-analyzer` | `0a92d2c20584840d52a73795f973a00273d8b0c5` | **None (All Rights Reserved)** | **NO REUSE PERMITTED.** Runner-up in Phase 6. **Zero code copied.** | https://github.com/AhmadSubadri/llm-requirement-analyzer |
| 3 | `paraschopra/logical-inconsistency-detector` | `4177fd5ce1b34beae9102292ca3e5d23ad5f076b` | **None (All Rights Reserved)** | **NO REUSE PERMITTED.** Algorithmic reference only. **Zero code copied.** | https://github.com/paraschopra/logical-inconsistency-detector |
| 4 | `CarsonCCHsieh/scopeline` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | Hackathon project repo (`SCOPELINE`). **Zero code copied.** | https://github.com/CarsonCCHsieh/scopeline |
| 5 | `LegacyAIDev/pitch-craft` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | Hackathon winner repo (`PitchCraft`). **Zero code copied.** | https://github.com/LegacyAIDev/pitch-craft |
| 6 | `ShivamSoni20/AmbiguityCompiler` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | Hackathon project repo (`Ambiguity Compiler`). **Zero code copied.** | https://github.com/ShivamSoni20/AmbiguityCompiler |
| 7 | `OpenSQZ/GTPlanner` | Not cloned (web-indexed only) | Unaudited (treat as All Rights Reserved) | Referenced PRD agent in Phase 1. **Zero code copied.** | https://github.com/OpenSQZ/GTPlanner |

### 4.4 License Compliance Policy Summary
- **Strong Copyleft (`GPL-3.0`):** `weedu230/reqbot` is strictly barred from any code reuse or adaptation into a non-GPL-3.0 codebase.
- **Unlicensed ("All Rights Reserved"):** `Ta1al/automated-SRS-generator`, `OlgaKalinina101/requirements_extractor`, `AungMyoKyaw/prd-creator`, `AhmadSubadri/llm-requirement-analyzer`, `paraschopra/logical-inconsistency-detector`, and all 6 CodeOfDuty `BriefReady` repositories carry no permissive open-source license and are strictly barred from code reuse without explicit author permission.
- **Permissive (`MIT` / `Apache-2.0`):** `epifaneia/reqif-extractor` (Apache-2.0), `NASA-SW-VnV/fret` (Apache-2.0), `calderbuild/VibeDoc` (MIT), `erayendes/kortext` (MIT), `parallelromb/scoper` (MIT), `eduardenoiu/NALABS` (MIT), and `marcosmodly/client-brief-generator` (MIT) require preserving copyright notices (and Apache-2.0 `NOTICE` / modification disclosures) if any code were ever reused. Because **BriefReady copied zero code** from any repository, no third-party code-attribution obligations are triggered at this research stage.

---

## 5. Academic Papers & Technical Standards Register

### 5.1 Technical Standards (1 Standard)

| # | Citation | Issuing Body / Year | URL / Identifier | License / Usage Notes |
| :---: | :--- | :--- | :--- | :--- |
| S1 | **ISO/IEC/IEEE 29148:2018** — *Systems and software engineering — Life cycle processes — Requirements engineering* | ISO / IEC / IEEE (2018) | https://www.iso.org/standard/72089.html | Proprietary standard; referenced strictly for public domain quality characteristics (*Necessary, Appropriate, Unambiguous, Complete, Singular, Feasible, Verifiable, Correct, Conforming*) via peer-reviewed literature (Femmer et al., 2017; Arora et al., 2024). No proprietary standard text reproduced. |

### 5.2 Primary & Companion Academic Papers from Report 08 (18 Papers across 15 Entries)

| Entry | Citation | Venue / Year | URL / DOI | License / Usage Notes |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Hey, T., Keim, J., Koziolek, A., & Tichy, W. F. — *NoRBERT: Transfer Learning for Requirements Classification* | IEEE 28th Int. Requirements Engineering Conf. (RE), pp. 169–179 (2020) | https://doi.org/10.1109/RE48521.2020.00028 | IEEE copyright; conceptual citation & reported PROMISE F1 metric only. |
| 2 | Arora, C., Grundy, J., & Abdelrazek, M. — *Advancing Requirements Engineering through Generative AI: Assessing the Role of LLMs* | *Generative AI for Effective Software Development* (Springer, Ch. 6, pp. 129–148) / arXiv (2024) | https://arxiv.org/abs/2310.13976 ; https://doi.org/10.1007/978-3-031-55642-5_6 | Open-access arXiv preprint; conceptual framework citation only. |
| 3 | Femmer, H., Méndez Fernández, D., Wagner, S., & Eder, S. — *Rapid Quality Assurance with Requirements Smells* | Journal of Systems and Software (JSS), Vol. 123, pp. 190–213 (2017) | https://doi.org/10.1016/j.jss.2016.02.047 | Elsevier JSS; conceptual methodology & reported precision/recall metrics cited. |
| 4 | Ezzini, S., Abualhaija, S., Arora, C., & Sabetzadeh, M. — *Automated Handling of Anaphoric Ambiguity in Requirements: A Multi-solution Study* | IEEE/ACM 44th Int. Conf. on Software Engineering (ICSE), pp. 187–199 (2022) | https://doi.org/10.1145/3510003.3510157 | ACM/IEEE; conceptual high-recall ambiguity principle & reported metrics cited. |
| 5 | Fazelnia, M., et al. — *Lessons from the Use of Natural Language Inference (NLI) in Requirements Engineering Tasks* | arXiv (2024) | https://arxiv.org/abs/2405.05135 | Open-access arXiv preprint; conceptual NLI framing & reported F1 metrics cited. |
| 6 | Gärtner, A. E., & Göhlich, D. — *Towards an Automatic Contradiction Detection in Requirements Engineering* (ALICE) | DESIGN 2024 — 18th Int. Design Conference (2024) | https://doi.org/10.1017/pds.2024.207 | Cambridge / Design Society open proceedings; hybrid symbolic+LLM pattern cited. |
| 6b | Fantechi, A., Gnesi, S., Passaro, L., & Semini, L. — *Inconsistency Detection in Natural Language Requirements using ChatGPT: A Preliminary Evaluation* *(companion ref)* | IEEE RE (2023) | https://doi.org/10.1109/RE57278.2023.00045 | IEEE copyright; companion reference for LLM inconsistency limits. |
| 7 | Zaratiana, U., Tomeh, N., Holat, P., & Charnois, T. — *GLiNER: Generalist Model for Named Entity Recognition using Bidirectional Transformer* | NAACL / arXiv (2024) | https://arxiv.org/abs/2311.08526 | Open-access ACL/arXiv (Apache-2.0 model); extractive span architecture cited. |
| 8 | Gao, T., Yen, H., Yu, J., & Chen, D. — *Enabling Large Language Models to Generate Text with Citations* (ALCE) | EMNLP / arXiv (2023) | https://arxiv.org/abs/2305.14627 | Open-access ACL/arXiv; citation recall/precision & span-grounding method cited. |
| 9 | Feng, S., Shi, W., Wang, Y., Ding, W., Balachandran, V., & Tsvetkov, Y. — *Don't Hallucinate, Abstain: Identifying LLM Knowledge Gaps via Multi-LLM Collaboration* | ACL / arXiv (2024) | https://arxiv.org/abs/2402.00367 | Open-access ACL/arXiv; selective prediction & abstention taxonomy cited. |
| 9b | Wen, B., et al. — *Know Your Limits: A Survey of Abstention in Large Language Models* *(companion ref)* | TACL / arXiv (2024/2025) | https://arxiv.org/abs/2407.18418 | Open-access ACL/arXiv; survey context for abstention framing. |
| 10 | Min, S., Krishna, K., Lyu, X., Lewis, M., Yih, W., Koh, P. W., Iyyer, M., Zettlemoyer, L., & Hajishirzi, H. — *FActScore: Fine-grained Atomic Evaluation of Factual Precision in Long Form Text Generation* | EMNLP / arXiv (2023) | https://arxiv.org/abs/2305.14251 | Open-access ACL/arXiv; atomic claim decomposition principle cited. |
| 11 | Manakul, P., Liusie, A., & Gales, M. J. F. — *SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models* | EMNLP / arXiv (2023) | https://arxiv.org/abs/2303.08896 | Open-access ACL/arXiv; cited to justify closed-context grounding over sampling. |
| 12 | Zha, Y., Yang, Y., Li, R., & Hu, Z. — *AlignScore: Evaluating Factual Consistency with a Unified Alignment Function* | ACL / arXiv (2023) | https://arxiv.org/abs/2305.16739 | Open-access ACL/arXiv; factual alignment scoring method cited. |
| 13 | Luitel, D., Hassani, S., & Sabetzadeh, M. — *Improving Requirements Completeness: Automated Assistance through Large Language Models* | Requirements Engineering, Vol. 29, pp. 73–95 / arXiv (2024) | https://arxiv.org/abs/2308.03784 ; https://doi.org/10.1007/s00766-024-00419-x | Open-access arXiv / Springer; external incompleteness detection cited. |
| 14a | Rao, S., & Daumé III, H. — *Learning to Ask Good Questions: Ranking Clarification Questions using Neural Expected Value of Perfect Information* | ACL (P18-1255) (2018) | https://aclanthology.org/P18-1255/ | Open-access ACL Anthology (CC-BY); EVPI question-ranking principle cited. |
| 14b | Zhang, M. J. Q., & Choi, E. — *Clarify When Necessary: Resolving Ambiguity Through Interaction with LMs* | Findings of NAACL / arXiv (2023) | https://arxiv.org/abs/2311.09469 | Open-access arXiv; `INTENT-SIM` clarification timing framework cited. |
| 15 | Mosqueira-Rey, E., Hernández-Pereira, E., Alonso-Ríos, D., Bobes-Bascaran, J. R., & Fernández-Leal, Á. — *Human-in-the-loop machine learning: a state of the art* | Artificial Intelligence Review, Vol. 56, pp. 3005–3054 (2023) | https://doi.org/10.1007/s10462-022-10246-w | Open-access Springer (CC-BY); HITL architecture taxonomy cited. |

### 5.3 Supplementary Academic Preprints & Datasets Referenced in Report 01 (4 Sources)

| # | Citation / Resource | Venue / Year | URL / DOI | License / Usage Notes |
| :---: | :--- | :--- | :--- | :--- |
| A1 | *Using LLMs in SRS: An Empirical Evaluation* | arXiv (2024) | https://arxiv.org/abs/2404.17842 | Open-access arXiv discovery reference. |
| A2 | *LLMs for Requirements Engineering: Systematic Literature Review* | arXiv (2025) | https://arxiv.org/abs/2509.11446 | Open-access arXiv discovery reference. |
| A3 | *Enhancing LLM Detection of Ambiguity through Debate* | arXiv (2025) | https://arxiv.org/abs/2507.12370 | Open-access arXiv discovery reference. |
| A4 | *Selected SRS Dataset* (Requirements Ambiguity / PURE ecosystem) | Zenodo (2025) | https://doi.org/10.5281/zenodo.14993870 | Open-access Zenodo dataset reference (not downloaded into codebase). |

---

## 6. Real User Discussion Sources (Anonymised)

### 6.1 Sample Summary (`09_Real_User_Pain_Points.md`)
- **Total Independent Discussions:** **N = 45** across **6 public platforms** — Reddit (**35**, 77.8% across 21 subreddits), DEV Community (**3**, 6.7%), Stack Exchange (**3**, 6.7%), Hacker News (**2**, 4.4%), Quora (**1**, 2.2%), and Medium (**1**, 2.2%).
- **Privacy & Anonymisation:** All individual usernames, handles, and personal identifiers are omitted. Only community/platform labels and verified public URLs are recorded.
- **Top Observed Pain Points in Sample:** C1 Scope creep (20/45, 44.4%), C9 Client approval disputes / "I thought X was included" (14/45, 31.1%), C4 Missing/undefined deliverables (11/45, 24.4%), C2 Ambiguous communication (9/45, 20.0%), C3 Unpaid revisions (9/45, 20.0%), C5 Payment disputes (7/45, 15.6%), C8 Changing requirements mid-project (7/45, 15.6%), C10 AI-generated assumptions/bloat (5/45, 11.1%), C6 Unrealistic deadlines (4/45, 8.9%), C7 Content/asset ownership confusion (4/45, 8.9%).

### 6.2 Complete Anonymised URL Register (All 45 Independent Discussions)

| ID | Platform & Community | Verified Post Date | Pain Codes | URL | Access Date |
| :---: | :--- | :--- | :--- | :--- | :---: |
| P01 | Reddit (`r/freelance`) | Date not shown in snippet | C1, C5 | https://www.reddit.com/r/freelance/comments/1ozc3zq/lost_2300_to_scope_creep_on_one_project_how_do/ | 2026-12-27 |
| P02 | Reddit (`r/projectmanagers`) | Date not shown in snippet | C1, C9 | https://www.reddit.com/r/projectmanagers/comments/1u3yjfj/tell_me_about_the_last_time_a_client_asked_for/ | 2026-12-27 |
| P03 | Reddit (`r/web_design`) | Date not shown in snippet | C1, C4, C9 | https://www.reddit.com/r/web_design/comments/1rrmke2/how_do_you_guys_actually_handle_scope_creep/ | 2026-12-27 |
| P04 | Reddit (`r/freelancing`) | Date not shown in snippet | C1, C2 | https://www.reddit.com/r/freelancing/comments/1s3w0ui/how_are_you_guys_handling_the_one_quick_favor/ | 2026-12-27 |
| P05 | Reddit (`r/advertising`) | Date not shown in snippet | C1, C9 | https://www.reddit.com/r/advertising/comments/1hfr82y/how_do_you_deal_with_scope_creep_with_clients_you/ | 2026-12-27 |
| P06 | Reddit (`r/graphic_design`) | Date not shown in snippet | C2, C4 | https://www.reddit.com/r/graphic_design/comments/r1jlnw/clients_vague_on_what_they_want/ | 2026-12-27 |
| P07 | Reddit (`r/Freelancers`) | Date not shown in snippet | C3, C1 | https://www.reddit.com/r/Freelancers/comments/1s41mud/anyone_else_feel_like_revisions_never_actually_end/ | 2026-12-27 |
| P08 | Reddit (`r/webdesign`) | Date not shown in snippet | C2, C3 | https://www.reddit.com/r/webdesign/comments/1pr8cuc/how_do_you_get_clear_client_feedback_without/ | 2026-12-27 |
| P09 | Reddit (`r/graphic_design`) | Date not shown in snippet | C3, C8 | https://www.reddit.com/r/graphic_design/comments/qb8jvu/how_to_stop_the_endless_loop_of_revisionsconcepts/ | 2026-12-27 |
| P10 | Reddit (`r/graphic_design`) | Date not shown in snippet | C1, C3 | https://www.reddit.com/r/graphic_design/comments/1ikfvpb/when_a_simple_project_turns_into_a_neverending/ | 2026-12-27 |
| P11 | Reddit (`r/Upwork`) | Date not shown in snippet | C5, C4 | https://www.reddit.com/r/Upwork/comments/1sdcojt/clients_abusing_upwork_dispute_system_to_avoid/ | 2026-12-27 |
| P12 | Reddit (`r/Upwork`) | Date not shown in snippet | C5, C9 | https://www.reddit.com/r/Upwork/comments/8itbwz/client_unsatisfied_with_my_work_wants_to_pay_me/ | 2026-12-27 |
| P13 | Reddit (`r/Upwork`) | Date not shown in snippet | C5 | https://www.reddit.com/r/Upwork/comments/1mx3uip/upworks_dispute_system_is_broken_you_still_lose/ | 2026-12-27 |
| P14 | Reddit (`r/webdev`) | Date not shown in snippet | C8, C1 | https://www.reddit.com/r/webdev/comments/6pfpws/have_a_client_that_keeps_moving_the_goal_posts/ | 2026-12-27 |
| P15 | Reddit (`r/graphic_design`) | Date not shown in snippet | C8, C9 | https://www.reddit.com/r/graphic_design/comments/1ix0r5n/how_can_i_stop_a_client_consistently_move_the/ | 2026-12-27 |
| P16 | Reddit (`r/webdevelopment`) | Date not shown in snippet | C8, C1, C4 | https://www.reddit.com/r/webdevelopment/comments/1pw72d0/client_wants_a_website_but_keeps_changing_what/ | 2026-12-27 |
| P17 | Reddit (`r/webdev`) | Date not shown in snippet | C6 | https://www.reddit.com/r/webdev/comments/16ii7o5/my_client_keeps_decreasing_the_deadline_what/ | 2026-12-27 |
| P18 | Reddit (`r/ExperiencedDevs`) | Date not shown in snippet | C6, C10 | https://www.reddit.com/r/ExperiencedDevs/comments/1vhwzyd/dealing_with_unrealistic_timelines_and_not_being/ | 2026-12-27 |
| P19 | Reddit (`r/web_design`) | Date not shown in snippet | C7, C6 | https://www.reddit.com/r/web_design/comments/s6h9iq/how_do_you_keep_projects_from_being_stalled/ | 2026-12-27 |
| P20 | Reddit (`r/webdesign`) | Date not shown in snippet | C7, C6 | https://www.reddit.com/r/webdesign/comments/1w7xtwi/how_do_you_prevent_client_projects_from_stalling/ | 2026-12-27 |
| P21 | Reddit (`r/webdev`) | Date not shown in snippet | C7 | https://www.reddit.com/r/webdev/comments/4g1wk0/is_hosting_clients_websites_good_for_a_freelancer/ | 2026-12-27 |
| P22 | Reddit (`r/freelanceuk`) | Date not shown in snippet | C10, C1 | https://www.reddit.com/r/freelanceuk/comments/1yhdaws/is_anyone_else_experiencing_aigenerated_scope/ | 2026-12-27 |
| P23 | Reddit (`r/aisolobusinesses`) | Date not shown in snippet | C10, C1 | https://www.reddit.com/r/aisolobusinesses/comments/1yi6wrx/is_anyone_else_experiencing_aigenerated_scope/ | 2026-12-27 |
| P24 | Reddit (`r/projectmanagers`) | Date not shown in snippet | C3, C9 | https://www.reddit.com/r/projectmanagers/comments/1vkik2u/we_killed_unlimited_revisions_and_client/ | 2026-12-27 |
| P25 | Reddit (`r/Freelancers`) | Date not shown in snippet | C2, C4 | https://www.reddit.com/r/Freelancers/comments/1yt4r95/how_do_you_deal_with_clients_who_provide_vague_or/ | 2026-12-27 |
| P26 | Reddit (`r/SaaS`) | Date not shown in snippet | C1, C9 | https://www.reddit.com/r/SaaS/comments/1n32n5z/a_scope_creep_tool_for_freelancers_and_small/ | 2026-12-27 |
| P27 | Reddit (`r/smallbusiness`) | Date not shown in snippet | C1, C9 | https://www.reddit.com/r/smallbusiness/comments/1j1a7fm/how_do_you_handle_scope_creep_with_clients/ | 2026-12-27 |
| P28 | Reddit (`r/Freelancers`) | Date not shown in snippet | C5, C4 | https://www.reddit.com/r/Freelancers/comments/1s3efbm/client_disappeared_after_i_delivered_the_project/ | 2026-12-27 |
| P29 | Reddit (`r/freelance`) | Date not shown in snippet | C2 | https://www.reddit.com/r/freelance/comments/1uqoptb/how_do_you_handle_clients_who_prefer_sending_long/ | 2026-12-27 |
| P30 | Reddit (`r/smallbusiness`) | Date not shown in snippet | C2, C1 | https://www.reddit.com/r/smallbusiness/comments/1usloih/how_do_you_handle_clients_who_send_disorganized/ | 2026-12-27 |
| P31 | Reddit (`r/smallbusinessowner`) | Date not shown in snippet | C2, C9 | https://www.reddit.com/r/smallbusinessowner/comments/1tuqsxq/half_my_project_scope_lives_in_whatsapp_voice/ | 2026-12-27 |
| P32 | Reddit (`r/agency`) | Date not shown in snippet | C9 | https://www.reddit.com/r/agency/comments/1k9iiz9/how_are_you_all_managing_client_approvals/ | 2026-12-27 |
| P33 | Reddit (`r/UX_Design`) | Date not shown in snippet | C9, C8 | https://www.reddit.com/r/UX_Design/comments/1ynyyf3/how_do_you_deal_with_client_sign_offs_and/ | 2026-12-27 |
| P34 | Reddit (`r/UXDesign`) | Date not shown in snippet | C1, C9 | https://www.reddit.com/r/UXDesign/comments/1w6svm2/how_to_deal_with_scope_creep_from_clients/ | 2026-12-27 |
| P35 | Reddit (`r/freelanceWriters`) | Date not shown in snippet | C1, C3, C4 | https://www.reddit.com/r/freelanceWriters/comments/1cty9p3/scope_creep/ | 2026-12-27 |
| P36 | Hacker News | `2025-10-30` | C1, C4 | https://news.ycombinator.com/item?id=45760810 | 2026-12-27 |
| P37 | Hacker News | `2026-05-03` | C10, C4 | https://news.ycombinator.com/item?id=47994012 | 2026-12-27 |
| P38 | DEV Community | `2026-12-11` | C10, C2, C4 | https://dev.to/wbcomdesigns/your-clients-brief-was-written-with-ai-what-we-check-before-we-quote-50pj | 2026-12-27 |
| P39 | DEV Community | `2026-11-22` | C1, C2 | https://dev.to/kitvane/how-to-handle-scope-creep-as-a-freelance-developer-with-a-copy-paste-email-3k8k | 2026-12-27 |
| P40 | DEV Community | `2026-03-19` | C4, C9 | https://dev.to/r_abhimaan/a-simple-checklist-to-make-non-functional-requirements-actually-work-1egn | 2026-12-27 |
| P41 | Workplace Stack Exchange | `2016-03-10` | C8, C3 | https://workplace.stackexchange.com/questions/63349/how-to-deal-with-customers-who-periodically-change-requirements | 2026-12-27 |
| P42 | Freelancing Stack Exchange | `2018-10-11` | C3, C9, C5 | https://freelancing.stackexchange.com/questions/7919/what-is-a-good-way-to-handle-correction-loops-and-clients-which-delay-or-deny-pr | 2026-12-27 |
| P43 | Freelancing Stack Exchange | `2015-10-08` | C5, C7 | https://freelancing.stackexchange.com/questions/3766/handling-a-client-that-doesnt-pay-after-services-are-delivered | 2026-12-27 |
| P44 | Quora | Date not shown in snippet | C1, C8 | https://www.quora.com/How-do-you-handle-a-situation-where-a-client-thinks-minor-changes-are-no-big-deal-but-they-end-up-costing-millions | 2026-12-27 |
| P45 | Medium | Date not shown in snippet | C1, C3 | https://medium.com/@moarfaj/i-built-a-tool-in-15-days-to-stop-agencies-from-giving-away-free-work-2ed9be33d843 | 2026-12-27 |

---

## 7. AI Assistance, Research Integrity & Reuse Disclosure

1. **AI-Assisted Competitive Intelligence Synthesis:** This research corpus (`01` through `15`) was compiled using AI-assisted multi-agent research workflows executing live web searches, public API queries (GitHub REST API, Hacker News Firebase API, DEV.to API, Stack Exchange API), and read-only source inspections. Parallel specialist agents audited distinct domains (hackathon discovery, commercial product inventory, GitHub source audit, academic literature, and user pain points) before cross-report deduplication and verification in this register.
2. **Zero-Fabrication & Epistemic Hygiene Policy:**
   - Every URL, DOI, commit SHA, product capability, and paper metric was retrieved from live public sources accessed on **2026-12-27**.
   - Commercial product claims are explicitly segregated into `[Documented functionality]`, `[Unverified marketing claim]`, `[User-reported behavior]`, and `[Insufficient evidence]`.
   - Hackathon winner status is asserted **only** where officially verified (8 of 25 projects); unverified submissions and private-channel results are explicitly marked as unverified.
   - Sample frequencies in `09_Real_User_Pain_Points.md` (N = 45) are explicitly scoped to the purposive sample and never extrapolated as global market prevalence.
3. **Read-Only Security & Zero-Reuse Compliance:**
   - All 12 shallow-cloned GitHub repositories (`git clone --depth 1 --single-branch`) in Phase 6 were inspected strictly read-only in an isolated scratch workspace. Zero untrusted scripts, build pipelines, or third-party dependencies were installed or executed.
   - **Zero code, prompts, schemas, or assets** were copied from any audited repository (including MIT, Apache-2.0, GPL-3.0, or unlicensed repositories) or from any existing CodeOfDuty `BriefReady` submission.
4. **Pre-Build Window Integrity Confirmation:** Confirmed that **zero product code** for BriefReady was written, scaffolded, or generated during this research phase prior to the official hackathon build window. All deliverables in `briefready-research/` consist exclusively of research intelligence, competitive audits, and provenance documentation.
