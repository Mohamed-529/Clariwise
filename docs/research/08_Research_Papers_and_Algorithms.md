# Phase 7: Research Papers and Algorithm Discovery — BriefReady

> **Project:** BriefReady — Project Brief Review (Code of Duty Hackathon)  
> **Scope:** Verified academic literature and algorithmic methods across 10 core technical domains underpinning BriefReady's hybrid (Deterministic + AI) requirements review pipeline.  
> **Verification Standard:** All 15 entries below are real, peer-reviewed or arXiv-published works with verified titles, authors, venues, years, DOIs/URLs, and evaluation metrics strictly limited to reported figures.

---

## Executive Overview

BriefReady transforms unstructured client requests (pasted from Slack, WhatsApp, or email) into grounded, editable project briefs, deliverables checklists, and prioritised clarification questions—without turning unsupported assumptions into facts. Achieving high trust in a short hackathon requires avoiding the "single monolithic LLM prompt" anti-pattern and instead combining **lightweight deterministic algorithms** (ISO 29148 requirements-smell lexicons, exact/fuzzy substring citation verifiers, JSON schema enforcement, and slot-completeness checklists) with **targeted semantic AI** (structured extraction, NLI-style contradiction checks, and EVPI-inspired question prioritisation).

Below are **15 verified papers and technical methods** spanning all 10 required research domains, followed by a **Hackathon Hybrid Architecture Table** mapping each of BriefReady's 11 core requirements to its optimal deterministic + AI design.

---

## Domain 1: Requirements Engineering & NL Requirements Extraction

### 1. NoRBERT: Transfer Learning for Requirements Classification
1. **What problem it solves:** Automatically classifying natural-language requirements into functional vs. non-functional requirements (NFRs) and fine-grained requirement subclasses (e.g., usability, security, performance, operational constraints) across unseen projects with varying terminology and informal writing styles.
2. **How the algorithm/method works:** Fine-tunes a pre-trained bidirectional transformer (`BERT`) with a classification head on labeled requirements sentences. Rather than relying on brittle TF-IDF or bag-of-words features that fail to generalize across domains, NoRBERT leverages contextual token embeddings to transfer requirements-classification knowledge to zero-overlap unseen projects.
3. **Supporting research:** Hey, T., Keim, J., Koziolek, A., & Tichy, W. F. (2020). *NoRBERT: Transfer Learning for Requirements Classification*. Proceedings of the 2020 IEEE 28th International Requirements Engineering Conference (RE), pp. 169–179. URL: https://doi.org/10.1109/RE48521.2020.00028
4. **Reported evaluation results:** Achieved up to **94% F1-score** on standard benchmarks (the PROMISE NFR dataset), significantly outperforming traditional ML baselines on cross-project generalization to unseen software projects.
5. **Limitations:** Requires labeled training data for fine-tuning; operates at the sentence level rather than spanning multi-message informal chat threads; cannot synthesize missing context or extract structured sub-fields (dates, owners, deliverables) without additional tagging layers.
6. **Implementation complexity:** **Medium** — Fine-tuning BERT requires preparing or downloading a labeled dataset (e.g., PROMISE), GPU training, and hosting a model checkpoint alongside the main web app.
7. **API or computational cost:** Low inference cost if self-hosted on CPU/small GPU (~tens of milliseconds per sentence), zero per-token API cost, but requires model hosting memory (~400 MB–1.3 GB RAM).
8. **Suitability for a short hackathon:** **Low–Medium** — Conceptually foundational for BriefReady's category taxonomy (deliverables, features, constraints, responsibilities), but training and hosting a custom fine-tuned BERT classifier during a short hackathon is slower than using a schema-constrained LLM call or zero-shot encoder.
9. **Whether deterministic logic can replace AI:** **Partially.** Keyword/regex heuristics (e.g., matching currency symbols, dates, `"must"`, `"deadline"`, `"by Friday"`) reliably catch explicit dates and budget constraints, but distinguishing implicit non-functional constraints from functional features in casual client prose genuinely requires semantic AI.

---

### 2. Generative AI & ISO/IEC/IEEE 29148 Quality Framework for Requirements Engineering
1. **What problem it solves:** Structuring messy, early-stage stakeholder inputs across the full Requirements Engineering (RE) lifecycle—elicitation, analysis, specification drafting, and validation—while grounding quality checks in the **ISO/IEC/IEEE 29148** standard's 9 characteristics of well-formed requirements (*Necessary, Appropriate, Unambiguous, Complete, Singular, Feasible, Verifiable, Correct, Conforming*).
2. **How the algorithm/method works:** Uses structured prompting and role-conditioned LLM workflows mapped to RE phases: (a) elicitation prompts to surface overlooked stakeholder needs, (b) structured extraction prompts to convert free-form prose into canonical requirement templates (`[Condition] [Subject] shall [Action] [Object] [Constraint]`), and (c) validation prompts that audit draft requirements against ISO 29148 attributes (especially *Unambiguous* and *Complete*).
3. **Supporting research:** Arora, C., Grundy, J., & Abdelrazek, M. (2024). *Advancing Requirements Engineering through Generative AI: Assessing the Role of LLMs*. In *Generative AI for Effective Software Development* (Springer, Ch. 6, pp. 129–148); arXiv:2310.13976. URL: https://arxiv.org/abs/2310.13976 | DOI: https://doi.org/10.1007/978-3-031-55642-5_6
4. **Reported evaluation results:** Provides a qualitative SWOT analysis and preliminary empirical observations across RE tasks rather than a single aggregate F1 benchmark (exact quantitative precision/recall scores are not reported as a unified benchmark in this chapter). Highlights strong LLM utility in drafting and brainstorming alongside clear risks of hallucination, over-generalization, and silent assumption-making.
5. **Limitations:** Unconstrained generative LLMs readily invent plausible-sounding requirements that the client never asked for ("scope hallucination"), violate singularity by merging compound ideas, and exhibit prompt sensitivity.
6. **Implementation complexity:** **Low** — Directly implementable via structured JSON-output LLM API calls with ISO 29148 rubrics embedded in system prompts.
7. **API or computational cost:** Very low per brief (~1,000–3,000 input/output tokens per pasted request; fractions of a cent per review using fast frontier or mini models).
8. **Suitability for a short hackathon:** **High** — Directly powers BriefReady's core NL-to-brief structuring pipeline when paired with strict deterministic guardrails (JSON schema validation + verbatim quote verification).
9. **Whether deterministic logic can replace AI:** **Partially.** Deterministic templates, JSON schema validation (Zod/Pydantic), and ISO 29148 compound-sentence checks (flagging `"and"`/`"or"` for *Singularity*) should be enforced in code, while semantic parsing of informal client chat into structured project items genuinely requires an LLM.

---

## Domain 2: Requirements Ambiguity Detection & Requirements Smell Detection

### 3. Rapid Quality Assurance with Requirements Smells (Smella / ISO 29148 Smells)
1. **What problem it solves:** Rapidly identifying surface-level linguistic indicators ("requirements smells") in natural-language requirements—such as subjective language (*"user-friendly"*, *"fast"*, *"modern"*), ambiguous adverbs/adjectives (*"as soon as possible"*, *"approximately"*), loopholes (*"if possible"*, *"as appropriate"*), non-verifiable terms, and passive voice (hiding who is responsible)—that signal underlying ISO 29148 quality defects.
2. **How the algorithm/method works:** Operationalizes ISO/IEC/IEEE 29148 language criteria into a fast, lightweight NLP/rule pipeline (**Smella**) using curated smell dictionaries, regular expressions, part-of-speech (POS) tagging, and morphological analysis. Each detected smell is highlighted in-place on the original text with a concrete explanation of the potential defect for rapid human review.
3. **Supporting research:** Femmer, H., Méndez Fernández, D., Wagner, S., & Eder, S. (2017). *Rapid Quality Assurance with Requirements Smells*. Journal of Systems and Software (JSS), Vol. 123, pp. 190–213. URL: https://doi.org/10.1016/j.jss.2016.02.047
4. **Reported evaluation results:** Evaluated across **three industrial contexts and one university context**, Smella achieved an **average precision of 59%** and an **average recall of 82%** (with notable variation across individual smell categories and project domains).
5. **Limitations:** Surface-level lexical matching cannot understand domain context, leading to false positives (~41% on average) where a flagged word is acceptable in context; misses deeper semantic or cross-sentence ambiguities that lack trigger words.
6. **Implementation complexity:** **Low** — Can be built in <150 lines of TypeScript/Python using categorized regex/lexicon lists (vague quantifiers, subjective adjectives, open-ended loopholes, passive-voice patterns) with exact character-offset highlighting.
7. **API or computational cost:** **Zero** — Runs deterministically in <5 ms locally in the browser or backend with zero LLM tokens.
8. **Suitability for a short hackathon:** **High** — One of the highest-ROI techniques for BriefReady: instant, zero-cost, 100% reproducible highlighting of vague client phrases (e.g., *"clean design"*, *"ASAP"*, *"etc."*, *"maybe"*) with exact character spans before or alongside LLM analysis.
9. **Whether deterministic logic can replace AI:** **Yes (for lexical/syntactic smells).** Deterministic regex + curated ISO 29148 smell lexicons fully replace AI for detecting subjective words, vague quantifiers, loopholes, and weak modal verbs. AI is only needed as an optional second-pass filter to suppress obvious false positives or catch context-dependent semantic ambiguity.

---

### 4. Automated Handling of Anaphoric Ambiguity in Requirements
1. **What problem it solves:** Detecting and resolving **anaphoric ambiguity**—when pronouns such as *"it"*, *"they"*, *"this"*, or *"its"* in a client request can plausibly refer to multiple different deliverables, users, or systems, causing developers and clients to build completely different things.
2. **How the algorithm/method works:** Splits the problem into two stages: (1) **Ambiguity Detection**, which classifies whether a pronoun has more than one plausible antecedent using supervised ML features (syntactic/semantic agreement, distance, candidate noun phrases), and (2) **Anaphora Resolution**, which uses fine-tuned transformer models (e.g., `SpanBERT`) to identify the most likely antecedent when unambiguous.
3. **Supporting research:** Ezzini, S., Abualhaija, S., Arora, C., & Sabetzadeh, M. (2022). *Automated Handling of Anaphoric Ambiguity in Requirements: A Multi-solution Study*. Proceedings of the 2022 IEEE/ACM 44th International Conference on Software Engineering (ICSE), pp. 187–199. URL: https://doi.org/10.1145/3510003.3510157
4. **Reported evaluation results:** For **anaphoric ambiguity detection**, the best supervised ML pipeline achieved **100% recall** with **~60% precision** (deliberately tuned for full recall so no ambiguous pronoun escapes human review). For **anaphora resolution**, fine-tuned BERT-family models (`SpanBERT`) achieved **~98% accuracy** in selecting the correct antecedent.
5. **Limitations:** Requires annotated requirements data for optimal domain-specific supervised detection; off-the-shelf coreference resolvers struggle with informal bullet lists and fragmented chat messages.
6. **Implementation complexity:** **Medium–High** (full SpanBERT + custom ML pipeline) or **Low** (lightweight heuristic flagging dangling pronouns like *"it"*, *"that"*, *"they"* in sentences with ≥2 noun phrases, then letting the LLM propose candidate interpretations).
7. **API or computational cost:** Moderate GPU/CPU cost if hosting `SpanBERT`; negligible cost if approximated via deterministic pronoun-density heuristics + existing LLM review pass.
8. **Suitability for a short hackathon:** **Medium** — Hosting a dedicated `SpanBERT` coreference pipeline is overkill for a 24–48h hackathon, but borrowing the paper's **high-recall flagging principle** (flag ambiguous pronouns for human clarification rather than silently guessing) is directly actionable.
9. **Whether deterministic logic can replace AI:** **Partially.** Deterministic rules can detect unresolved demonstrative pronouns at sentence starts (*"This needs to be..."*, *"It should also..."*) and flag them as candidate ambiguities, while resolving which specific entity *"it"* refers to across paragraphs requires AI semantic reasoning.

---

## Domain 3: NLI & Semantic Contradiction Detection in Requirements

### 5. Natural Language Inference (NLI) for Requirements Engineering Tasks
1. **What problem it solves:** Reframing requirements classification, specification defect detection, and **stakeholder requirement conflict/contradiction detection** as Natural Language Inference (Premise → Hypothesis: *Entailment*, *Neutral*, or *Contradiction*), overcoming the failure of cosine similarity (where *"shall encrypt"* and *"shall not encrypt"* appear nearly identical).
2. **How the algorithm/method works:** Encodes pairs of requirements (or a requirement paired with a defect/category hypothesis) jointly through a cross-encoder NLI transformer (e.g., `DeBERTa-v3` fine-tuned on MNLI/ANLI). Cross-attention inspects token-level negation, modality shifts (*"must"* vs. *"optional"*), and conflicting numerical/temporal bounds to output $P(\text{Contradiction})$, $P(\text{Entailment})$, and $P(\text{Neutral})$.
3. **Supporting research:** Fazelnia, M., et al. (2024). *Lessons from the Use of Natural Language Inference (NLI) in Requirements Engineering Tasks*. arXiv:2405.05135. URL: https://arxiv.org/abs/2405.05135
4. **Reported evaluation results:** Framing RE tasks as NLI achieved **>83% F1-score** on requirements classification and **>80% F1-score** on specification defect identification, consistently outperforming classical NLP baselines, standard transfer learning, and generic prompt-based chatbot baselines (e.g., ChatGPT) in stability and accuracy.
5. **Limitations:** Pairwise cross-encoder comparison scales as $O(N^2)$ with requirement count $N$; general-domain NLI models can produce false-positive contradictions on complementary (non-conflicting) engineering statements without domain filtering.
6. **Implementation complexity:** **Medium** — Easy to run via Hugging Face `transformers` (`DeBERTa-v3-mnli`), though requires Python backend hosting and pairwise pruning for longer documents.
7. **API or computational cost:** Free API cost if self-hosted; for typical BriefReady requests (5–25 atomic clauses, i.e., 10–300 pairs), inference takes ~1–3 seconds on GPU or ~5–15 seconds on CPU.
8. **Suitability for a short hackathon:** **Medium** — For short pasted briefs (usually <20 clauses), an LLM prompt explicitly structured as pairwise NLI contradiction auditing is faster to deploy without a Python ML server, whereas a local `DeBERTa-v3` NLI microservice is ideal if offline/zero-token verification is prioritized.
9. **Whether deterministic logic can replace AI:** **Partially.** Deterministic rules can catch **numeric/date contradictions** (e.g., extracted budget `"$500"` vs. `"$2,000"`, or deadline `"May 1"` vs. `"June 15"`) and explicit negation pairs on the same noun, but subtle semantic contradictions (e.g., *"keep it super simple single-page"* vs. *"include full multi-role admin dashboard with SSO"*) genuinely require NLI or LLM reasoning.

---

### 6. Hybrid Formal Logic + LLM Contradiction Detection (ALICE Framework)
1. **What problem it solves:** Detecting structural and conditional contradictions in engineering and project requirements (e.g., conflicting scope, timeline, or resource constraints) while minimizing the high false-positive rates of naive LLM prompting.
2. **How the algorithm/method works:** **ALICE** (*Automated Logic for Identifying Contradictions in Engineering*) combines symbolic linguistic preprocessing (dependency parsing, POS tagging, extracting *conditions, effects, variables, and actions*) with a structured decision tree over a formal contradiction taxonomy, invoking an LLM only at specific semantic decision nodes to judge whether two extracted clauses logically conflict.
3. **Supporting research:** Gärtner, A. E., & Göhlich, D. (2024). *Towards an Automatic Contradiction Detection in Requirements Engineering*. Proceedings of the DESIGN 2024 18th International Design Conference. URL: https://doi.org/10.1017/pds.2024.207 *(See also Fantechi, A., Gnesi, S., Passaro, L., & Semini, L., IEEE RE 2023, DOI: https://doi.org/10.1109/RE57278.2023.00045 for preliminary LLM inconsistency evaluation).*
4. **Reported evaluation results:** On complex industrial requirements (electric bus specifications), ALICE achieved **60% recall** and **~99% accuracy** (very high precision with minimal false alarms), outperforming pure unguided LLM baselines on structural contradictions.
5. **Limitations:** Designed primarily for controlled/formal engineering requirements; full dependency-tree + formal-logic parsing is brittle on highly ungrammatical chat messages; 60% recall means some implicit contradictions still require human review.
6. **Implementation complexity:** **High** (full formal logic + dependency tree + decision tree) — **Low–Medium** if simplified for a hackathon into deterministic conflict-category extraction (dates, budgets, scope counts, tech stack) + structured LLM contradiction check.
7. **API or computational cost:** Low–Moderate; symbolic pre-filtering drastically reduces the number of requirement pairs sent to the LLM.
8. **Suitability for a short hackathon:** **Medium** — The *design pattern* (extract structured slots first, check deterministic numeric/date/stack conflicts, then run targeted LLM contradiction checks citing both conflicting quotes) is **High suitability**, even though full formal logic parsing is not.
9. **Whether deterministic logic can replace AI:** **Partially.** Deterministic comparators easily detect conflicting dates, currency amounts, or mutually exclusive explicit flags, while conditional/scope contradictions (*"no login needed"* vs. *"users should save their favorites across devices"*) require AI reasoning.

---

## Domain 4: Entity & Relation Extraction / Structured IE from Informal Text

### 7. GLiNER: Generalist Model for Named Entity Recognition using Bidirectional Transformer
1. **What problem it solves:** Extracting arbitrary, user-defined entity types (e.g., *Deliverable*, *Deadline*, *Budget*, *Stakeholder/Owner*, *Platform/Tech Stack*, *Constraint*) from unstructured informal text—without training a custom NER model and without the latency, cost, or hallucination risk of autoregressive LLMs.
2. **How the algorithm/method works:** Uses a compact bidirectional transformer encoder (e.g., `DeBERTa-v3`) that jointly encodes entity-type labels and the input text in a single forward pass. It computes span representations for all candidate text spans and matches them against entity-label embeddings in parallel, returning exact character-level extractive spans with confidence scores.
3. **Supporting research:** Zaratiana, U., Tomeh, N., Holat, P., & Charnois, T. (2024). *GLiNER: Generalist Model for Named Entity Recognition using Bidirectional Transformer*. Proceedings of NAACL 2024; arXiv:2311.08526. URL: https://arxiv.org/abs/2311.08526
4. **Reported evaluation results:** Across a 7-task zero-shot out-of-domain (OOD) English NER benchmark, **GLiNER-L (0.3B params)** achieved **60.9 average F1**, outperforming GoLLIE-7B (~58.0 F1), UniNER-13B (~55.6 F1), InstructUIE (~47.2 F1), and ChatGPT (~47.5 F1). **GLiNER-M (90M params)** achieved **~55.0 F1**, matching 13B-parameter LLMs with ~140× fewer parameters.
5. **Limitations:** Purely extractive—cannot normalize relative dates (*"next Friday"*), infer implicit relationships between entities (who owns which deliverable), or generate clarifying questions; performance drops on very long multi-clause deliverables exceeding typical span widths.
6. **Implementation complexity:** **Low–Medium** — Available via `pip install gliner` (or ONNX in JS/Python) with ~5 lines of code, though requires shipping/loading a ~200–600 MB model.
7. **API or computational cost:** **Zero API cost**; runs locally on CPU in <200 ms per brief.
8. **Suitability for a short hackathon:** **Medium–High** — Great if building a Python backend and wanting guaranteed-extractive, zero-hallucination span extraction for dates, deliverables, tools, and owners; if staying pure TypeScript/serverless, regex + structured LLM extraction with deterministic substring verification is lighter to deploy.
9. **Whether deterministic logic can replace AI:** **Partially.** Deterministic parsers (e.g., `chrono-node` / `dateparser` for dates, regex for budgets/currencies/URLs/emails) reliably extract structured literals, whereas open-ended deliverables, features, and stakeholder responsibilities require GLiNER or an LLM.

---

## Domain 5: Evidence Attribution, Extractive Span Grounding & Source-Grounded Generation

### 8. ALCE: Enabling Large Language Models to Generate Text with Citations
1. **What problem it solves:** Ensuring every generated claim in a structured brief is backed by verifiable, faithful citations to the original source text—preventing LLMs from blending unsupported assumptions with factual client statements.
2. **How the algorithm/method works:** Defines a generation-with-citations paradigm and automatic evaluation framework (**ALCE**) measuring three axes: *Fluency*, *Correctness*, and **Citation Quality** (Citation Recall: does the cited passage fully entail the claim? Citation Precision: is every cited span actually necessary/relevant?). In production systems like BriefReady, this is paired with **extractive span grounding**: forcing the LLM to output exact verbatim `evidence_quotes[]` from the pasted text and running a deterministic post-processor that checks exact/normalized substring existence and highlights character offsets `[start, end]`.
3. **Supporting research:** Gao, T., Yen, H., Yu, J., & Chen, D. (2023). *Enabling Large Language Models to Generate Text with Citations*. Proceedings of EMNLP 2023; arXiv:2305.14627. URL: https://arxiv.org/abs/2305.14627
4. **Reported evaluation results:** Evaluated across ASQA, QAMPARI, and ELI5 benchmarks; revealed that even top-tier LLMs lacked complete citation support on roughly **50% of generated claims** on complex tasks (ELI5), proving that prompting for citations alone is insufficient without post-hoc citation verification.
5. **Limitations:** Standard ALCE uses an NLI model (`TRUE`) to score citation entailment, which adds latency; prompting LLMs to cite verbatim quotes can still yield paraphrased or slightly altered quotes unless strictly verified in code.
6. **Implementation complexity:** **Low** (deterministic exact/fuzzy substring quote verifier + character-offset mapper) to **Medium** (adding NLI entailment check per citation).
7. **API or computational cost:** **Zero extra cost** for deterministic substring/fuzzy-span verification (`O(n)` string search); low token overhead (~15–20% extra output tokens) for asking the LLM to return verbatim `source_quotes`.
8. **Suitability for a short hackathon:** **High** — Essential for BriefReady's core trust differentiator ("cites exact supporting original phrases" and "prevents unsupported assumptions from becoming facts"). Any item whose `source_quote` fails deterministic substring verification against the raw request is automatically downgraded from `Confirmed` to `Unclear` or `Unverified`.
9. **Whether deterministic logic can replace AI:** **Yes for quote-existence verification; No for semantic entailment.** Deterministic exact/normalized substring matching (plus Levenshtein/fuzzy offset alignment) 100% replaces AI for proving a cited phrase *actually exists verbatim* in the client's message. Only checking whether the quote *semantically entails* a paraphrased summary requires NLI/AI.

---

## Domain 6: Uncertainty-Aware Classification & Selective Prediction / Abstention

### 9. Don't Hallucinate, Abstain: Selective Prediction & Knowledge-Gap Detection
1. **What problem it solves:** Preventing AI systems from confidently guessing when information is missing or ambiguous—directly enabling BriefReady's three-way epistemic classification (**Confirmed** vs. **Unclear** vs. **Missing**) and principled abstention when the client did not provide enough facts.
2. **How the algorithm/method works:** Investigates abstention mechanisms when LLMs face knowledge gaps. Compares four paradigms—calibration-based (token log-probs), training-based, consistency-based, and prompting-based—and introduces multi-LLM collaboration (**COOPERATE**: peer review/judge synthesis; **COMPETE**: adversarial counter-interrogation where if a model's answer shifts under challenge, it abstains). Reinforced by the TACL *Know Your Limits* survey taxonomy (Wen et al., 2024/2025, `arXiv:2407.18418`), which frames abstention across query ambiguity, model uncertainty, and human-value alignment.
3. **Supporting research:** Feng, S., Shi, W., Wang, Y., Ding, W., Balachandran, V., & Tsvetkov, Y. (2024). *Don't Hallucinate, Abstain: Identifying LLM Knowledge Gaps via Multi-LLM Collaboration*. Proceedings of ACL 2024; arXiv:2402.00367. URL: https://arxiv.org/abs/2402.00367 *(Survey context: Wen, B., et al., TACL 2025 / arXiv:2407.18418, https://arxiv.org/abs/2407.18418).*
4. **Reported evaluation results:** Across 3 LLMs and 4 knowledge-intensive QA datasets, `COOPERATE` and `COMPETE` achieved **up to a 19.3% improvement in abstention accuracy** over the strongest baselines, outperforming baselines in **9 of 12 experimental settings**. Baseline hierarchy established: `Calibration-based > Training-based > Consistency-based > Prompting-based`.
5. **Limitations:** Running multiple LLMs (`COOPERATE`/`COMPETE`) multiplies API latency and cost by 2×–4×; simple single-prompt self-reflection ("are you sure?") is empirically the weakest abstention method due to overconfidence.
6. **Implementation complexity:** **Low** (for rule-gated selective abstention using evidence checks + confidence thresholds) to **Medium** (for a lightweight 2-pass extractor + skeptical critic prompt).
7. **API or computational cost:** 2× token cost if using a separate critic/verifier pass; **zero extra cost** if abstention is enforced deterministically via missing-quote / smell-presence rules.
8. **Suitability for a short hackathon:** **High (adapted as evidence-gated abstention)** — Rather than trusting an LLM's self-reported confidence, BriefReady can deterministically enforce abstention: *no verified verbatim quote → cannot be `Confirmed`*; *quote contains ISO 29148 ambiguity smell → force `Unclear`*; *required brief slot has no quote → force `Missing`*.
9. **Whether deterministic logic can replace AI:** **Mostly Yes for BriefReady's bounded-context task.** Unlike open-world trivia QA, BriefReady's "knowledge boundary" is strictly the single pasted client message. Deterministic gating rules (checking whether a slot has a verified quote and whether that quote triggers ambiguity smells) reliably enforce `Confirmed` / `Unclear` / `Missing` abstention without multi-LLM overhead.

---

## Domain 7: Hallucination Detection & Claim Verification

### 10. FActScore: Fine-grained Atomic Evaluation of Factual Precision
1. **What problem it solves:** Detecting subtle "mixed" hallucinations in long-form generated text (such as a generated project brief), where a paragraph blends two true client requirements with one fabricated detail (e.g., inventing a `"mobile-responsive dark mode"` or `"2-week QA phase"` that the client never mentioned).
2. **How the algorithm/method works:** Decomposes a generated document into **atomic facts** (minimal, indivisible single-claim statements), retrieves the relevant source context for each atomic fact, and verifies each atomic claim independently against the source text, computing the percentage of supported atomic facts.
3. **Supporting research:** Min, S., Krishna, K., Lyu, X., Lewis, M., Yih, W., Koh, P. W., Iyyer, M., Zettlemoyer, L., & Hajishirzi, H. (2023). *FActScore: Fine-grained Atomic Evaluation of Factual Precision in Long Form Text Generation*. Proceedings of EMNLP 2023; arXiv:2305.14251. URL: https://arxiv.org/abs/2305.14251
4. **Reported evaluation results:** On biography generation, human evaluation revealed ChatGPT achieved only **58% FActScore** (42% of atomic claims unsupported). The automated FActScore estimator correlated tightly with human judgment with **<2% error rate**.
5. **Limitations:** Decomposing and verifying every atomic claim individually requires multiple LLM/verifier calls, increasing latency and cost on long outputs.
6. **Implementation complexity:** **Low–Medium** — Easy to adopt architecturally by generating BriefReady's brief *directly as atomic items* (each deliverable, constraint, date, and responsibility is already one atomic JSON object) rather than writing prose first and decomposing later.
7. **API or computational cost:** Minimal if atomic decomposition is built into the primary structured extraction schema; moderate if running a separate per-claim LLM verification pass.
8. **Suitability for a short hackathon:** **High** — Designing BriefReady's data model around **atomic claim objects** (`{ claim, category, status, verbatim_quote, char_span }`) directly operationalizes FActScore by construction, making every single bullet point independently auditable.
9. **Whether deterministic logic can replace AI:** **Partially.** Enforcing atomic structure via JSON schema and checking quote presence/word overlap is deterministic; checking whether an atomic claim subtly extrapolates beyond its cited quote (e.g., client said `"website"` → brief says `"Next.js web app"`) requires a lightweight NLI or critic-LLM pass.

---

### 11. SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection
1. **What problem it solves:** Detecting hallucinations in black-box LLM outputs without access to token log-probabilities or external knowledge bases, based on the insight that if a model is guessing/fabricating, multiple stochastic samples will contradict one another.
2. **How the algorithm/method works:** Generates one main response at low temperature plus $N$ additional stochastic samples at higher temperature, then scores sentence-level consistency between the main response and the samples using BERTScore, QA (MQAG), n-gram overlap, or NLI (`DeBERTa-v3`, `SelfCheck-NLI`). High inconsistency flags likely hallucinations.
3. **Supporting research:** Manakul, P., Liusie, A., & Gales, M. J. F. (2023). *SelfCheckGPT: Zero-Resource Black-Box Hallucination Detection for Generative Large Language Models*. Proceedings of EMNLP 2023; arXiv:2303.08896. URL: https://arxiv.org/abs/2303.08896
4. **Reported evaluation results:** Evaluated on the **WikiBio-GPT3** dataset:
   - **SelfCheck-NLI (DeBERTa-v3):** **92.50%** Non-Factual AUC-PR, **66.08%** Factual AUC-PR, **74.14%** Passage Ranking PCC.
   - **SelfCheck-Unigram:** **85.63%** Non-Factual AUC-PR, **58.47%** Factual AUC-PR, **64.71%** PCC.
   - **SelfCheck-QA (MQAG):** **84.26%** Non-Factual AUC-PR, **48.14%** Factual AUC-PR, **61.07%** PCC.
   - **SelfCheck-BERTScore:** **81.96%** Non-Factual AUC-PR, **44.23%** Factual AUC-PR, **58.18%** PCC.
   - Outperformed grey-box `GPT-3 Avg(-logP)` (**83.21%** Non-Factual AUC-PR) and random guessing (**72.96%**).
5. **Limitations:** Requires $N+1$ LLM generations per request (typically $N=5\text{--}20$), causing 5×–20× API cost and latency; furthermore, in closed-context tasks (where the pasted client message *is* the ground truth), checking directly against the source text is far more accurate and cheaper than sampling consistency.
6. **Implementation complexity:** **Low** (simple loop + comparison), though tuning thresholds takes effort.
7. **API or computational cost:** **High** (multiplies LLM API calls by $N+1$).
8. **Suitability for a short hackathon:** **Low** — Too slow and costly for interactive brief review, and unnecessary when the source text is already in context; included here to document *why* source-grounded verification (ALCE / AlignScore / FActScore) is strictly superior to black-box self-consistency for BriefReady.
9. **Whether deterministic logic can replace AI:** **Not directly for SelfCheckGPT itself**, though in BriefReady's closed-source setting, deterministic substring verification + lexical novelty checks (flagging proper nouns/numbers/tools in the brief that do not appear in the client's pasted text) catch fabrications far faster and cheaper.

---

### 12. AlignScore: Unified Factual Consistency Alignment
1. **What problem it solves:** Measuring whether a generated summary or extracted requirement is factually consistent with (faithfully aligned to) the source client message, catching subtle distortions, entity swaps, and unsupported additions.
2. **How the algorithm/method works:** Trains a single RoBERTa-based alignment function across **4.7 million examples from 7 NLP tasks** (NLI, QA, Paraphrasing, Fact Verification, Information Retrieval, Semantic Textual Similarity, Summarization). Given a source context and a generated claim, it splits the context into chunks, scores each claim against every chunk, and aggregates the maximum alignment score into a calibrated $[0, 1]$ faithfulness score.
3. **Supporting research:** Zha, Y., Yang, Y., Li, R., & Hu, Z. (2023). *AlignScore: Evaluating Factual Consistency with a Unified Alignment Function*. Proceedings of ACL 2023; arXiv:2305.16739. URL: https://arxiv.org/abs/2305.16739
4. **Reported evaluation results:** Evaluated across **22 factual consistency datasets** (19 unseen during training); substantially outperformed BARTScore, QAFactEval, UniEval, and SummaC. The compact **355M-parameter AlignScore-large** model matched or outperformed much larger LLM-based evaluators including ChatGPT and GPT-4.
5. **Limitations:** Requires hosting a 355M-parameter PyTorch model (Python backend); like other NLI-style scorers, can occasionally penalize valid high-level abstractions if phrasing diverges sharply from the source.
6. **Implementation complexity:** **Medium** — Open-source Python package (`AlignScore`), straightforward to wrap in a FastAPI endpoint, but adds deployment weight compared to pure JS/serverless stacks.
7. **API or computational cost:** **Zero API cost** when self-hosted; ~100–300 ms per claim on GPU (1–2 s on CPU).
8. **Suitability for a short hackathon:** **Medium** — Excellent as an optional offline faithfulness verifier if using a Python backend with GPU/decent CPU; for a lightweight serverless hackathon build, deterministic lexical-novelty + substring verification + a single structured critic prompt provides a faster approximation.
9. **Whether deterministic logic can replace AI:** **Partially.** Deterministic checks can immediately flag **novel entities, numbers, dates, or technical terms** appearing in a brief item that are absent from the original request (a huge share of brief hallucinations), while subtle semantic distortions (e.g., turning *"client will provide copy"* into *"freelancer will write copy"*) require NLI/AlignScore or LLM verification.

---

## Domain 8: Requirements Completeness Assessment & Missing Requirements Detection

### 13. Automated Requirements Completeness Assistance via Language Models
1. **What problem it solves:** Detecting **external incompleteness**—critical domain concepts, decisions, and requirements that are *completely absent* from a client's request (e.g., forgetting to specify hosting, handoff format, revision limits, authentication, or content ownership).
2. **How the algorithm/method works:** Uses `BERT`'s Masked Language Modeling (MLM) to predict contextually expected domain terminology missing from the disclosed requirements text. Because raw MLM outputs contain substantial noise, the authors introduce a **supervised ML post-processing filter** (evaluating Logistic Regression, Random Forest, Decision Trees, and Neural Networks using domain-specific Wikipedia category corpora) to prune irrelevant predictions and retain genuinely missing domain concepts.
3. **Supporting research:** Luitel, D., Hassani, S., & Sabetzadeh, M. (2024). *Improving Requirements Completeness: Automated Assistance through Large Language Models*. Requirements Engineering, Vol. 29, pp. 73–95; arXiv:2308.03784. URL: https://arxiv.org/abs/2308.03784 | DOI: https://doi.org/10.1007/s00766-024-00419-x
4. **Reported evaluation results:** Empirically evaluated on **40 real requirements specifications** from the **PURE dataset** (by withholding specification sections to simulate incompleteness). BERT-MLM significantly outperformed frequency- and co-occurrence-based NLP baselines in surfacing missing withheld terminology, and the ML noise filter substantially improved the precision–recall balance (exact aggregate F1 percentages vary by top-$k$ cutoff and filter configuration in the paper's curves).
5. **Limitations:** Operates at the terminology/concept level rather than generating full business-ready missing decision checklists; building domain-specific Wikipedia corpora and training noise filters is heavy for general freelance domains (design, web dev, video, copywriting, branding).
6. **Implementation complexity:** **High** (replicating the exact BERT-MLM + Wikipedia corpus + ML filter pipeline) — **Low** if adopting the *hybrid principle* (deterministic project-type completeness checklist + LLM domain-specific gap finder).
7. **API or computational cost:** Moderate setup/compute for custom MLM + Wikipedia indexing; very low cost when implemented as a deterministic slot checklist + single LLM gap-detection prompt.
8. **Suitability for a short hackathon:** **High (in adapted slot-checklist + LLM form)** — A deterministic **Required Brief Slot Matrix** (e.g., *Goal, Target Audience, Deliverables, Out-of-Scope, Deadline/Milestones, Budget/Payment Terms, Tech/Format Constraints, Client vs. Freelancer Responsibilities, Approval/Revision Process, Acceptance Criteria*) guarantees 100% recall on core missing freelance decisions, while an LLM adds project-type-specific gaps (e.g., *"Are brand assets/copy already prepared?"* for a landing page).
9. **Whether deterministic logic can replace AI:** **Mostly Yes for core freelance brief slots.** A deterministic rule engine checking which of the ~10 canonical project-brief slots have zero verified extracted items reliably identifies `Missing` decisions with zero hallucination. AI adds value only for *domain-specific* missing technical/creative decisions beyond the standard checklist.

---

## Domain 9: Clarification Question Generation & Prioritisation

### 14. Neural Expected Value of Perfect Information (EVPI) & Clarify When Necessary
1. **What problem it solves:** Deciding *when* to ask for clarification and *how to rank/prioritise* clarification questions so freelancers send clients a concise, high-impact list of 3–5 blocker questions instead of an overwhelming 20-question interrogation.
2. **How the algorithm/method works:**
   - **EVPI Ranking (Rao & Daumé III, 2018):** Operationalizes decision theory's **Expected Value of Perfect Information**: a clarification question is ranked high if its expected answer maximally reduces uncertainty and unblocks solving the underlying task (rather than eliciting trivial or unhelpful replies).
   - **Intent-Entropy Clarification (Zhang & Choi, 2023):** Introduces `INTENT-SIM`, a 3-stage task-agnostic framework (*when to clarify → what to ask → how to incorporate the answer*) that estimates entropy over plausible user interpretations to ask questions only when ambiguity actually impacts downstream execution.
3. **Supporting research:**
   - Rao, S., & Daumé III, H. (2018). *Learning to Ask Good Questions: Ranking Clarification Questions using Neural Expected Value of Perfect Information*. Proceedings of ACL 2018 (P18-1255). URL: https://aclanthology.org/P18-1255/
   - Zhang, M. J. Q., & Choi, E. (2023 / Findings of NAACL). *Clarify When Necessary: Resolving Ambiguity Through Interaction with LMs*. arXiv:2311.09469. URL: https://arxiv.org/abs/2311.09469
4. **Reported evaluation results:**
   - **Rao & Daumé (2018):** Trained on ~77,000 StackExchange posts (*AskUbuntu, Unix, SuperUser*) and evaluated on 500 human-judged test posts using **MAP**, **P@1**, **P@3**, and **P@5**; Neural EVPI achieved statistically significant gains over sequence-matching and community-QA baselines.
   - **Zhang & Choi (2023):** Evaluated across QA, MT, and NLI; when constrained to clarify on only **10% of inputs**, `INTENT-SIM` **doubled performance gains** compared to random selection and consistently outperformed selective-prediction baselines.
5. **Limitations:** Training a bespoke Neural EVPI ranker requires tens of thousands of historical `(request, question, answer, outcome)` tuples; `INTENT-SIM` sampling adds inference latency if computing intent entropy via multiple LLM samples.
6. **Implementation complexity:** **Low** (deterministic EVPI-inspired weighted priority scoring) to **High** (training custom neural EVPI networks).
7. **API or computational cost:** **Zero extra cost** for deterministic priority scoring; minimal tokens to ask the LLM to generate one targeted question per `Missing`, `Contradictory`, or `Unclear` item.
8. **Suitability for a short hackathon:** **High** — BriefReady can operationalize EVPI deterministically with a transparent **Impact × Risk Scoring Formula**:
   - `Contradiction` (blocks execution immediately) → **P0 Critical**
   - `Missing Core Blocker` (Budget, Deadline, Core Deliverable, Acceptance Criteria) → **P1 High**
   - `Unclear / Ambiguous Scope` (ISO 29148 smell on a deliverable) → **P2 Medium**
   - `Missing Nice-to-Have / Operational Detail` (Revision count, handoff format) → **P3 Low**
9. **Whether deterministic logic can replace AI:** **Yes for prioritisation; Partially for question drafting.** Deterministic weighted scoring (mapping issue type + brief slot criticality → P0/P1/P2/P3) is more consistent, explainable, and predictable than asking an LLM to arbitrarily guess priority. Template-based questions can cover standard `Missing` slots deterministically, while LLM generation is genuinely helpful for tailoring natural, polite, client-ready questions that reference the client's exact ambiguous phrasing.

---

## Domain 10: Human-in-the-Loop (HITL) Decision Systems for Requirements Validation

### 15. Human-in-the-Loop Machine Learning & Interactive Validation Architectures
1. **What problem it solves:** Designing trustworthy AI workflows where humans—not autonomous models—hold final decision authority over ambiguous, high-stakes outputs, ensuring that AI-extracted briefs remain editable, auditable, and progressively refined as clients answer clarification questions.
2. **How the algorithm/method works:** Establishes a unified taxonomy of HITL paradigms—**Active Learning** (system queries human on highest-uncertainty items), **Interactive Machine Learning** (rapid, incremental human editing and feedback loops), and **Machine Teaching** (domain experts injecting explicit rules/constraints). Applied to BriefReady, the system acts as a *co-pilot auditor*: it surfaces extracted items linked to highlighted original text, locks unverified items out of `Confirmed` status until a human edits/confirms them or logs a client answer, and preserves an immutable audit trail separating *Original Request* from *Human-Confirmed Brief*.
3. **Supporting research:** Mosqueira-Rey, E., Hernández-Pereira, E., Alonso-Ríos, D., Bobes-Bascaran, J. R., & Fernández-Leal, Á. (2023). *Human-in-the-loop machine learning: a state of the art*. Artificial Intelligence Review, Vol. 56, pp. 3005–3054. URL: https://doi.org/10.1007/s10462-022-10246-w
4. **Reported evaluation results:** As a comprehensive state-of-the-art survey synthesizing HITL literature across Active Learning, Interactive ML, Machine Teaching, and Explainable AI, it does not report a single empirical model benchmark; instead, it establishes design principles demonstrating that **uncertainty-driven human querying + transparent explanation interfaces** reduce cognitive load and error propagation compared to black-box automation.
5. **Limitations:** Poorly designed HITL interfaces cause "automation bias" (users blindly clicking "Approve All") or alert fatigue if too many low-value flags are shown.
6. **Implementation complexity:** **Low** — Implemented in frontend/state logic via editable brief cards, explicit status transitions (`Unclear`/`Missing` → `Confirmed` only via user action or verified quote), inline provenance highlighting, and a "Log Client Answer" update loop.
7. **API or computational cost:** **Zero** — Pure UI/state-machine architecture.
8. **Suitability for a short hackathon:** **High** — Directly satisfies BriefReady's requirement for *editable project briefs*, *preserving original wording*, and *preventing unsupported assumptions from becoming facts*, while creating a compelling live demo loop (paste messy chat → review flags → edit/answer a clarification question → watch readiness score update).
9. **Whether deterministic logic can replace AI:** **Yes (100% deterministic state machine).** Access control over `Confirmed` vs. `Unclear` vs. `Missing` state transitions, immutable storage of original text, provenance links, and brief readiness score calculation should be **strictly deterministic**—never delegated to an LLM.

---

## Summary Architecture Table: Mapping BriefReady Requirements (1–11) to Hybrid (Deterministic + AI) Algorithms

The table below maps all **11 core BriefReady requirements** to the optimal **hackathon-ready hybrid architecture**, specifying exactly what should be built deterministically in code vs. where LLM semantic reasoning is genuinely needed.

| # | BriefReady Requirement | Supporting Papers / Methods | Deterministic Layer (Fast, Zero-Cost, 100% Auditable) | AI / Semantic Layer (Targeted LLM / NLP) | Hackathon Priority |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Preserve original pasted natural-language request verbatim** | Mosqueira-Rey et al. (2023); Gao et al. (2023) | Store raw text as an immutable string with sentence/line IDs and character offsets `[start, end]`; render side-by-side read-only view. | None (never let AI rewrite or overwrite raw source). | **P0 — Must Have** |
| **2** | **Extract explicit requirements, deliverables, features, constraints, dates, responsibilities** | Hey et al. (2020); Arora et al. (2024); Zaratiana et al. (2024) | Pre-extract explicit dates (`chrono-node`), currencies/budgets, emails, and URLs via regex; enforce strict JSON schema (Zod/Pydantic) on all extracted items. | Single structured-output LLM call (or GLiNER + LLM) to parse informal prose into typed atomic requirement objects. | **P0 — Must Have** |
| **3** | **Classify every item as `Confirmed`, `Unclear`, or `Missing`** | Feng et al. (2024); Wen et al. (2025); Femmer et al. (2017) | **Evidence-gated state machine:** No verified verbatim quote → cannot be `Confirmed`; quote hits high-severity smell → downgrade to `Unclear`; empty required slot → `Missing`. | LLM assigns initial epistemic status + rationale based on whether the client stated a concrete, actionable decision. | **P0 — Must Have** |
| **4** | **Cite exact supporting original phrases (extractive span grounding)** | Gao et al. (2023 — ALCE); Min et al. (2023 — FActScore) | **Exact & normalized substring matcher** (`indexOf` + fuzzy fallback) computing `[start, end]` offsets in the immutable raw text for clickable highlighting; rejects fabricated quotes. | LLM returns verbatim `source_quotes[]` copied character-for-character from the input for every `Confirmed` / `Unclear` item. | **P0 — Must Have** |
| **5** | **Detect linguistic ambiguity & requirements smells** | Femmer et al. (2017 — Smella); Ezzini et al. (2022); ISO/IEC/IEEE 29148 | **ISO 29148 Smell Lexicon + Regex engine** detecting vague adjectives (*"modern"*, *"fast"*), loopholes (*"ASAP"*, *"etc."*, *"maybe"*), weak modals, and dangling pronouns (*"it"*, *"this"*). | LLM explains *why* the flagged phrase is risky in project context and catches non-lexical semantic ambiguity. | **P0 — Must Have** |
| **6** | **Detect contradictions & logical inconsistencies** | Fazelnia et al. (2024 — NLI); Gärtner & Göhlich (2024 — ALICE) | Deterministic comparators for conflicting dates, budgets, or numeric counts across extracted slots. | Structured pairwise NLI-style LLM audit checking extracted items for logical/scope conflicts, requiring **two verified verbatim quotes** per conflict. | **P1 — High** |
| **7** | **Detect missing decisions & incomplete project slots** | Luitel et al. (2024); ISO/IEC/IEEE 29148 | **Canonical 10-Slot Brief Checklist** (*Objective, Audience, Deliverables, Out-of-Scope, Timeline, Budget, Constraints, Ownership, Revisions, Acceptance Criteria*) flagging any unpopulated slot as `Missing`. | LLM suggests 2–4 domain-specific missing decisions tailored to the detected project type (e.g., hosting/CMS for web, source files for design). | **P0 — Must Have** |
| **8** | **Prevent unsupported assumptions / hallucinations from becoming facts** | Min et al. (2023 — FActScore); Zha et al. (2023 — AlignScore); Feng et al. (2024) | **Post-extraction Grounding Guardrail:** (1) Reject/downgrade any `Confirmed` claim lacking a verified substring quote; (2) Flag novel numbers/dates/tools not present in raw text as `Assumption Risk`. | Optional lightweight critic pass (or strict system-prompt negative constraints) verifying no extracted claim extrapolates beyond its cited quote. | **P0 — Must Have** |
| **9** | **Generate editable structured project briefs** | Arora et al. (2024); Mosqueira-Rey et al. (2023) | Deterministic Markdown/JSON/PDF renderer assembling verified atomic items by section, displaying inline status badges (`Confirmed`/`Unclear`/`Missing`) and editable fields with audit trail. | LLM generates concise, neutral executive summary strictly constrained to `Confirmed` items only (with explicit `[TBD]` markers for `Missing` slots). | **P0 — Must Have** |
| **10** | **Generate actionable deliverables checklists** | Min et al. (2023); ISO/IEC/IEEE 29148 | Deterministic projection of extracted `Deliverable` atomic items into a checkable task list showing owner, due date (or `Missing`), acceptance criteria, and source quote link. | LLM decomposes compound deliverables (*Singularity* check) into atomic checklist items while preserving parent quote provenance. | **P1 — High** |
| **11** | **Generate & prioritise clarification questions (with HITL resolution)** | Rao & Daumé III (2018 — EVPI); Zhang & Choi (2023); Mosqueira-Rey et al. (2023) | **Deterministic EVPI Priority Scorer:** Ranks questions by `Issue Severity × Slot Criticality` (`Contradiction` = P0, `Missing Blocker` = P1, `Unclear Scope` = P2, `Nice-to-Have` = P3); deduplicates by slot; provides one-click copy-to-email/Slack and HITL answer-to-`Confirmed` update flow. | LLM drafts polite, concise, client-ready questions referencing the exact ambiguous/conflicting quotes and offering concrete multiple-choice options where helpful. | **P0 — Must Have** |

---

## Key Architectural Takeaway for the Hackathon

The single highest-leverage design insight from this literature review is **Deterministic Grounding Around Targeted AI**:
1. **Never rely on an LLM alone to self-police hallucinations or priorities** (empirically weakest in Feng et al., 2024 and Gao et al., 2023).
2. **Use deterministic code for everything verifiable:** ISO 29148 smell lexicons (Femmer et al., 2017), exact/fuzzy substring quote verification & character-offset highlighting (ALCE/FActScore pattern), canonical 10-slot missing-decision checklists, EVPI priority scoring, and HITL `Confirmed`/`Unclear`/`Missing` state transitions.
3. **Reserve LLM tokens strictly for what deterministic code cannot do:** parsing messy informal prose into atomic requirement objects, catching cross-sentence semantic contradictions, proposing domain-specific missing decisions, and phrasing empathetic client clarification questions.
