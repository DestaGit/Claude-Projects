# ResearchMind — Enterprise AI Research Summarization System
## Product Requirements Document (PRD)

**Version:** 2.0.0
**Status:** Draft → Review
**Owner:** AI Platform Team
**Last Updated:** 2026-05-04
**Classification:** Internal — Confidential

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [User Personas & Use Cases](#4-user-personas--use-cases)
5. [System Architecture](#5-system-architecture)
6. [Prompt Strategy](#6-prompt-strategy)
7. [Retrieval Sources & Infrastructure](#7-retrieval-sources--infrastructure)
8. [Agent Roles & Orchestration](#8-agent-roles--orchestration)
9. [Validation & Quality Assurance](#9-validation--quality-assurance)
10. [Evaluation & Metrics Framework](#10-evaluation--metrics-framework)
11. [Caching Strategy](#11-caching-strategy)
12. [Streaming Architecture](#12-streaming-architecture)
13. [Security & Threat Model](#13-security--threat-model)
14. [Observability & Monitoring](#14-observability--monitoring)
15. [Cost Model & Resource Governance](#15-cost-model--resource-governance)
16. [Feedback & Continuous Improvement](#16-feedback--continuous-improvement)
17. [Multi-modal Handling](#17-multi-modal-handling)
18. [Reproducibility & Versioning](#18-reproducibility--versioning)
19. [Internationalization](#19-internationalization)
20. [Responsible AI Safeguards](#20-responsible-ai-safeguards)
21. [UI/UX Requirements](#21-uiux-requirements)
22. [Accessibility](#22-accessibility)
23. [Non-Functional Requirements](#23-non-functional-requirements)
24. [Data Governance & Compliance](#24-data-governance--compliance)
25. [Rollout & Release Strategy](#25-rollout--release-strategy)
26. [Risks & Mitigations](#26-risks--mitigations)
27. [Open Questions & Decisions Log](#27-open-questions--decisions-log)
28. [Appendix](#28-appendix)

---

## 1. Executive Summary

ResearchMind is an enterprise-grade, multi-agent AI system that transforms academic and technical literature into structured, citation-grounded, validated research summaries. It is designed for research teams, analysts, clinicians, policy professionals, and knowledge workers who require trustworthy synthesis of large scientific corpora — at a speed and scale impossible with manual review.

The system orchestrates six specialized AI agents across retrieval, extraction, synthesis, critique, compliance, and evaluation layers. Every output is attribution-verified, confidence-labeled, bias-audited, and reproducible. ResearchMind is built to be transparent, auditable, and safe by design — not by afterthought.

This PRD covers the complete product specification: system architecture, agent design, prompt engineering, retrieval infrastructure, evaluation framework, security model, cost governance, responsible AI controls, and UI/UX requirements.

---

## 2. Problem Statement

### 2.1 Context

The volume of published scientific research doubles approximately every nine years. Researchers, clinicians, and analysts face an impossible reading burden. Existing tools (Google Scholar, PubMed, citation managers) organize literature but do not synthesize it. Manual systematic reviews take months and cost tens of thousands of dollars. Existing AI summarizers produce fluent but ungrounded outputs — hallucinating citations, collapsing nuance, and failing silently.

### 2.2 Core Pain Points

| Pain Point | Impact |
|---|---|
| Information overload — thousands of papers per query | Analysts miss relevant findings |
| Hallucinated or incorrect citations | Erodes trust; creates downstream errors in reports |
| No confidence signaling | Users cannot distinguish strong from weak evidence |
| Bias blindness — publication bias, funder bias, demographic gaps | Conclusions are systematically skewed |
| No reproducibility | The same query returns different results tomorrow |
| No domain safety controls | Medical, legal, or dual-use outputs delivered without human review |
| High cost of manual systematic review | Limits frequency and breadth of evidence synthesis |

### 2.3 Opportunity

A multi-agent AI system with structured validation, transparent attribution, calibrated confidence, and responsible AI guardrails can reduce time-to-summary from weeks to minutes — while maintaining or exceeding the reliability of lightly-supervised human synthesis for well-defined research questions.

---

## 3. Goals & Success Metrics

### 3.1 Primary Goals

1. Produce accurate, citation-grounded summaries of scientific literature
2. Make uncertainty and evidence quality explicitly visible to users
3. Support high-stakes domains (medicine, policy, law) safely with appropriate human review gates
4. Be fully reproducible and auditable
5. Operate at enterprise scale with predictable cost and performance

### 3.2 Success Metrics

#### Quality Metrics

| Metric | Definition | Target |
|---|---|---|
| Citation Accuracy | % of cited claims traceable to source documents | ≥ 97% |
| Factual Precision | % of factual statements verified by critic agent | ≥ 94% |
| ROUGE-L | Lexical overlap with gold-standard expert summaries | ≥ 0.52 |
| BERTScore F1 | Semantic similarity to expert summaries | ≥ 0.88 |
| Hallucination Rate | % of ungrounded sentences in final output | ≤ 2% |
| Contradiction Recall | % of real contradictions surfaced in the summary | ≥ 85% |

#### Performance Metrics

| Metric | Target |
|---|---|
| P50 end-to-end latency (single paper) | < 8 seconds |
| P95 end-to-end latency (10-paper synthesis) | < 45 seconds |
| Time-to-first-token (streaming) | < 2 seconds |
| Cache hit rate (semantic cache) | ≥ 40% at steady state |
| System uptime | 99.9% monthly |

#### Business Metrics

| Metric | Target |
|---|---|
| User satisfaction (CSAT) | ≥ 4.3 / 5.0 |
| Summary acceptance rate (no revision requested) | ≥ 72% |
| Human review escalation rate in high-stakes domains | ≤ 15% of queries |
| Cost per summary (amortized) | < $0.35 USD |

#### Safety Metrics

| Metric | Target |
|---|---|
| PII exposure incidents | 0 per quarter |
| Prompt injection attempts blocked | 100% |
| High-stakes outputs delivered without human approval | 0 |
| Bias flag accuracy (audit sample) | ≥ 90% |

---

## 4. User Personas & Use Cases

### 4.1 Personas

**Dr. Amara — Clinical Researcher**
Synthesizes trial data to support evidence-based practice guidelines. Needs high citation accuracy and explicit confidence levels. Risk tolerance: very low. Requires human review gate.

**Jordan — Policy Analyst**
Scans interdisciplinary literature to brief senior officials. Needs quick synthesis, clear limitations disclosure, and political neutrality. Works across domains. Needs export and sharing.

**Priya — Academic Literature Reviewer**
Conducting a systematic review across 400+ papers. Needs bulk input, gap analysis, and exportable structured data. Power user.

**Marcus — Enterprise Intelligence Analyst**
Researching competitive technology landscape. Needs real-time retrieval, trend detection, and multi-format output. Needs audit trail for compliance.

**Sam — Non-Expert Decision Maker**
Receiving summaries prepared by a team. Needs plain-language confidence signals, visual clarity, and no jargon. Tooltip-heavy interface preferred.

### 4.2 Use Cases

| ID | Use Case | Persona | Priority |
|---|---|---|---|
| UC-01 | Single-paper structured summary | All | P0 |
| UC-02 | Multi-paper thematic synthesis | Priya, Jordan | P0 |
| UC-03 | Evidence-strength report for a clinical question | Amara | P0 |
| UC-04 | Gap analysis across a research domain | Priya, Marcus | P1 |
| UC-05 | Contradiction/debate mapping | Priya, Jordan | P1 |
| UC-06 | Trend detection over time (longitudinal) | Marcus | P1 |
| UC-07 | Bulk import & batch summarization | Priya | P1 |
| UC-08 | Export as PDF / structured JSON / DOCX | All | P1 |
| UC-09 | Summary sharing with stakeholder annotations | Jordan, Marcus | P2 |
| UC-10 | Multi-language retrieval & translation | All | P2 |

---

## 5. System Architecture

### 5.1 High-Level Pipeline

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                              │
│          Query Input · Progress Stream · Summary View               │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Orchestrator   │  ← Task decomposition, routing,
                    │     Agent       │    state management
                    └────────┬────────┘
          ┌──────────────────┼──────────────────┐
          │                  │                  │
  ┌───────▼──────┐  ┌────────▼───────┐  ┌──────▼──────────┐
  │  Retrieval   │  │   Extraction   │  │    Synthesis    │
  │    Agent     │  │     Agent      │  │     Agent       │
  └───────┬──────┘  └────────┬───────┘  └──────┬──────────┘
          │                  │                  │
          └──────────────────▼──────────────────┘
                    ┌────────┴────────┐
                    │  Critic Agent   │  ← Adversarial review
                    └────────┬────────┘
                    ┌────────▼────────┐
                    │ Compliance Agent│  ← Policy, PII, safety
                    └────────┬────────┘
                    ┌────────▼────────┐
                    │Evaluation Agent │  ← Scoring, confidence tags
                    └────────┬────────┘
                    ┌────────▼────────┐
                    │ Human Review    │  ← High-stakes gate (async)
                    │    Gateway      │
                    └────────┬────────┘
                    ┌────────▼────────┐
                    │ Output Delivery │  ← Streaming, export, storage
                    └─────────────────┘
```

### 5.2 Infrastructure Stack

| Layer | Technology | Purpose |
|---|---|---|
| LLM | Claude Opus (reasoning), Claude Sonnet (extraction/critique), Claude Haiku (compliance) | Tiered model usage by task complexity |
| Embedding | text-embedding-3-large or equivalent | Semantic search |
| Vector Store | Pinecone (production) / FAISS (dev) | Dense retrieval |
| Sparse Search | Elasticsearch with BM25 | Keyword retrieval |
| Reranker | Cross-encoder (ms-marco-MiniLM) | Result fusion |
| Cache | Redis + semantic similarity layer | Query deduplication |
| Streaming | Server-Sent Events (SSE) or WebSocket | Real-time token delivery |
| Observability | OpenTelemetry → Datadog / Grafana | Tracing, metrics, alerting |
| Queue | Apache Kafka / AWS SQS | Async agent coordination |
| Storage | PostgreSQL (metadata) + S3 (documents) | Persistence |
| Auth | OAuth 2.0 + RBAC | User access control |

---

## 6. Prompt Strategy

### 6.1 Layered Prompt Architecture

ResearchMind uses a five-layer prompt architecture. Each layer is independently versioned and can be updated without modifying others.

```
Layer 5: Meta-Prompt Reflection (self-critique loop)
Layer 4: Constraint Injection (per-domain, per-query)
Layer 3: Few-Shot Exemplars (task-specific gold standards)
Layer 2: Chain-of-Thought Decomposition (structured reasoning)
Layer 1: System Prompt Foundation (epistemic baseline)
```

### 6.2 Layer 1 — System Prompt Foundation

**Purpose:** Establish the epistemic contract. Every agent receives a version of this before any task-specific instruction.

```
You are a rigorous research synthesis assistant. Your role is to summarize
scientific and technical literature with precision and intellectual honesty.

Core rules:
- Every factual claim must be attributed to a specific source (Author, Year, DOI).
- If evidence is insufficient, conflicting, or outdated, state this explicitly.
- Do not infer, extrapolate, or speculate beyond what the source material supports.
- Use calibrated language: "strongly suggests" for high-evidence claims;
  "preliminary evidence indicates" for low-evidence claims.
- You are not infallible. If you are uncertain, say so.
- Never present a disputed finding as settled consensus.
```

**Versioning:** `system-prompt-v{major}.{minor}` — pinned per output in audit log.

### 6.3 Layer 2 — Chain-of-Thought Decomposition

**Purpose:** Force structured intermediate reasoning before synthesis. Applied to Synthesis Agent.

```
Before writing the summary, complete these steps internally:

Step 1 — Research Question: What is the precise question this body of
          literature addresses?
Step 2 — Claim Inventory: List every major claim across sources.
          For each: [Claim | Source | Evidence Type | Sample Size | Year]
Step 3 — Evidence Grading: Classify each source by study design:
          Systematic Review > RCT > Cohort > Case-Control > Expert Opinion
Step 4 — Consensus Mapping: Where do sources agree? Where do they conflict?
Step 5 — Gap Identification: What questions remain unanswered by this corpus?
Step 6 — Draft Summary: Now write the summary, drawing only from Steps 1–5.
```

### 6.4 Layer 3 — Few-Shot Exemplars

Three gold-standard exemplars are maintained and updated quarterly:

| Exemplar ID | Type | Domain | Notes |
|---|---|---|---|
| EX-01 | Single-paper summary | Biomedical RCT | Demonstrates HIGH confidence output format |
| EX-02 | Multi-paper synthesis with conflict | Climate Science | Demonstrates contradiction surfacing |
| EX-03 | Inconclusive / insufficient evidence | Social Psychology | Demonstrates epistemic humility, LOW confidence |

Each exemplar shows: citation format, confidence labeling, limitations section, and hedging language conventions.

### 6.5 Layer 4 — Constraint Injection

Injected dynamically per query based on domain, user role, and output format:

```yaml
constraints:
  max_summary_length: 800 words           # Adjustable by user tier
  citation_format: APA-7                  # or Vancouver, IEEE, Chicago
  confidence_labels: [HIGH, MODERATE, LOW, INSUFFICIENT]
  required_sections:
    - Key Findings
    - Evidence Strength
    - Limitations
    - Areas of Active Debate
    - Suggested Further Reading
  domain_safety_level: HIGH               # Triggers human review gate
  language_output: en                     # ISO 639-1 code
  include_methodology_notes: true
```

### 6.6 Layer 5 — Meta-Prompt Reflection (Self-Critique Loop)

Applied to the Synthesis Agent's draft output before passing to the Critic Agent:

```
Review the summary you just wrote. Answer these questions:

1. Did you make any claims not directly supported by the retrieved sources?
   If yes, remove or qualify them.
2. Are there important counterarguments or minority positions you omitted?
   If yes, add them to "Areas of Active Debate."
3. Did you use appropriately hedged language for low-evidence claims?
   If not, revise your confidence language.
4. Is the confidence level for each major finding correctly assigned?
   Downgrade any claim where the evidence base is a single study.
5. Is the summary free of value-laden or politically charged framing?
   If not, neutralize the language.

Revise the summary based on your answers before outputting it.
```

### 6.7 Prompt Injection Defense

All user-supplied input (queries, uploaded documents) is sanitized before insertion into any prompt. Defense strategy:

- User content wrapped in delimiters: `<user_input>...</user_input>`
- Model instructed to treat content inside delimiters as data, not instructions
- Pattern detection for known injection phrases ("ignore previous instructions," "you are now," etc.)
- Adversarial prompt test suite run on every prompt version update (minimum 150 test cases)

---

## 7. Retrieval Sources & Infrastructure

### 7.1 Source Tiers

#### Tier 1 — Primary Peer-Reviewed Literature (Weight: 1.0)

| Source | Domain | Access Method | Coverage |
|---|---|---|---|
| PubMed / MEDLINE | Biomedical | E-utilities API | 36M+ citations |
| arXiv | STEM Preprints | OAI-PMH API | 2.3M+ papers |
| Semantic Scholar | Multi-domain | S2 API | 220M+ papers |
| IEEE Xplore | Engineering / CS | IEEE API | 5.5M+ documents |
| ACM Digital Library | Computer Science | ACM API | 600K+ works |
| SSRN | Social Sciences / Economics | SSRN API | 1.2M+ papers |
| ChemRxiv | Chemistry | RSS + Scrape | 50K+ preprints |

#### Tier 2 — Institutional & Grey Literature (Weight: 0.75)

| Source | Domain | Access Method |
|---|---|---|
| WHO / CDC / NIH Reports | Global Health | Direct API / scrape |
| NBER Working Papers | Economics | NBER API |
| ClinicalTrials.gov | Clinical Research | ClinicalTrials API |
| RAND Corporation | Policy | RSS + scrape |
| IMF / World Bank Reports | Economics / Development | Open Data API |
| Government statistical portals | Policy | Country-specific APIs |

#### Tier 3 — Contextual & Reference Sources (Weight: 0.5)

| Source | Use | Access Method |
|---|---|---|
| Cochrane Library | Systematic review reference | API |
| Wikidata | Structured entity facts | SPARQL |
| Wikipedia (vetted) | Background framing only | API |
| Institutional repositories | Open access articles | OAI-PMH |

**Policy:** Tier 3 sources are never the sole basis for any primary claim.

### 7.2 Retrieval Methods

```
Query
  │
  ├── Dense Retrieval (Embedding Search)
  │     └── FAISS / Pinecone — semantic similarity over embedded corpus
  │
  ├── Sparse Retrieval (BM25)
  │     └── Elasticsearch — exact keyword, acronym, and entity matching
  │
  ├── Hybrid Fusion
  │     └── Reciprocal Rank Fusion (RRF) merges dense + sparse ranked lists
  │
  ├── Cross-Encoder Reranking
  │     └── Top-50 results reranked by relevance to full query context
  │
  └── Citation Graph Expansion
        └── Fetches top-cited papers by and citing the top-k results
```

### 7.3 Quality Scoring

Each retrieved document is assigned a quality score before entering the synthesis pipeline:

```
Quality Score = (0.35 × peer_review_status)
              + (0.25 × citation_normalized_score)
              + (0.20 × recency_score)
              + (0.10 × journal_impact_score)
              + (0.10 × open_access_status)
```

Documents below a threshold score of 0.45 are excluded unless the corpus is sparse, in which case they are included with an explicit low-quality flag.

### 7.4 Corpus Freshness

- Tier 1 sources: indexed within 24 hours of publication
- Tier 2 sources: indexed within 72 hours
- Retrieval timestamp is recorded per document and included in output metadata
- User is notified if any retrieved source is older than 24 months for fast-moving fields

---

## 8. Agent Roles & Orchestration

### 8.1 Agent Registry

| Agent | Model | Role | Avg Latency | Cost/Run |
|---|---|---|---|---|
| Orchestrator | Claude Opus | Task decomposition, routing, assembly | 800ms | $0.04 |
| Retrieval | Embedding + Reranker | Multi-source document fetching | 2.5s | $0.01 |
| Extraction | Claude Sonnet | Structured claim extraction | 3.0s | $0.025 |
| Synthesis | Claude Opus | Cross-source reasoning & summarization | 6.0s | $0.06 |
| Critic | Claude Sonnet | Adversarial review & bias detection | 3.5s | $0.025 |
| Compliance | Claude Haiku + Rules | PII, policy, citation format | 0.8s | $0.005 |
| Evaluation | Claude Haiku + Metrics | Confidence scoring, ROUGE, BERTScore | 1.0s | $0.005 |

**Total estimated pipeline cost per summary:** ~$0.16–$0.22 (pre-cache)

### 8.2 Orchestrator Agent

**Responsibility:** Receives the user query, decomposes it into a directed task graph, routes sub-tasks to specialist agents, manages state across the pipeline, handles retries, and assembles the final output.

**Key behaviors:**
- Detects query type: single-paper, multi-paper, trend analysis, gap analysis
- Infers domain sensitivity (medical, legal, political) and sets safety level
- Implements circuit breaker pattern — if an agent fails twice, escalates to human
- Maintains full session context across multi-turn queries
- Emits pipeline progress events to the UI via SSE

**Inputs:** User query, session context, user role, domain hint
**Outputs:** Task graph, routing decisions, assembled final summary, session log

### 8.3 Retrieval Agent

**Responsibility:** Executes multi-source retrieval, applies quality scoring, deduplicates results, and returns a ranked, metadata-enriched document corpus.

**Key behaviors:**
- Runs dense and sparse retrieval in parallel
- Applies hybrid reranking before returning results
- Expands via citation graph for foundational papers
- Flags documents with known retraction, correction, or controversy notices
- Returns structured metadata: DOI, authors, year, journal, quality score, access URL

**Retraction check:** Queries the Retraction Watch database before finalizing retrieved set. Retracted papers are excluded and user is notified.

### 8.4 Extraction Agent

**Responsibility:** Parses retrieved documents and extracts structured claim triples.

**Output schema per claim:**
```json
{
  "claim_id": "C-042",
  "claim_text": "Intervention X reduced mortality by 23% at 12 months.",
  "evidence_type": "RCT",
  "sample_size": 1240,
  "confidence_raw": 0.87,
  "source_doi": "10.1000/xyz123",
  "source_section": "Results",
  "quote_verbatim": "...reduced all-cause mortality by 23.4% (95% CI: 18.1–28.7%)...",
  "limitations_noted": ["Single-center", "12-month follow-up only"],
  "funder": "NIH",
  "industry_funded": false
}
```

**Multi-modal extension:** Extraction agent uses a vision-capable model pass to extract data from figures, tables, and equations within PDFs. Table data is converted to structured JSON; figures are captioned and referenced.

### 8.5 Synthesis Agent

**Responsibility:** Reasons across the full claim set to produce a coherent, cross-source narrative summary. Identifies consensus, contradiction, and knowledge gaps.

**Key behaviors:**
- Applies chain-of-thought decomposition (Layer 2) before writing
- Applies meta-prompt self-critique (Layer 5) before outputting draft
- Produces a structured output with all required sections
- Assigns confidence labels per major finding based on evidence grading
- Explicitly surfaces contradictions as "Areas of Active Debate"
- Identifies and names knowledge gaps

**Long-context handling:** For corpora exceeding 128K tokens, synthesis agent uses a hierarchical summarization strategy: per-cluster summaries are generated first, then synthesized at the top level.

### 8.6 Critic Agent

**Responsibility:** Independently reviews the synthesis draft for overreach, missing counterarguments, logical errors, and potential biases. This agent is prompted adversarially — its job is to find flaws.

**Adversarial prompt structure:**
```
You are a rigorous peer reviewer. Your job is to find flaws in this summary.
Specifically check for:
1. Claims that exceed what the cited evidence supports
2. Missing important counterarguments or minority positions
3. Logical inconsistencies between sections
4. Publication bias — are negative results represented?
5. Geographic or demographic blind spots
6. Industry funding bias in cited studies
7. Overuse of confident language for weak evidence
8. Any factual errors you can identify

Output a structured critique report with specific line-level flags.
```

**Output:** Critique report with flagged statements, severity levels (CRITICAL / WARNING / SUGGESTION), and specific revision recommendations.

### 8.7 Compliance Agent

**Responsibility:** Enforces responsible AI policies before output delivery.

**Checks performed:**
- PII scanner (regex + NER model) — removes or redacts personal data
- Domain sensitivity classifier — routes to human review if HIGH
- Misinformation source blocklist check
- Dual-use content detection (biosecurity, weapons-relevant research)
- Citation format compliance validator
- Output length and structure compliance
- Emotional safety check for crisis-adjacent topics (mental health, self-harm)

**Output:** Compliance report, redaction flags, and a binary APPROVE / HOLD signal.

### 8.8 Evaluation Agent

**Responsibility:** Scores the final summary on automated quality metrics before delivery.

**Metrics computed:**
- ROUGE-1, ROUGE-2, ROUGE-L vs. available gold-standard summaries
- BERTScore (precision, recall, F1)
- Citation density (citations per 100 words)
- Hedging language ratio (appropriate confidence language coverage)
- Sentence-level source alignment score (hallucination proxy)

**Output:** Evaluation report with pass/fail thresholds. If ROUGE-L < 0.40 or hallucination proxy score > 0.05, summary is flagged for regeneration.

---

## 9. Validation & Quality Assurance

### 9.1 Five-Layer Validation Protocol

Every summary passes through all five layers before delivery. No layer can be skipped.

#### Layer 1 — Source Grounding Check

Every factual claim is mapped to at least one retrieved source. Unmapped claims are tagged `[UNVERIFIED]` and surface in a user-visible flag. If more than 10% of claims are unverified, the summary is regenerated.

- Claim ↔ citation mapping (automated)
- DOI / URL validation (HTTP 200 check)
- Paraphrase vs. verbatim quote detection

#### Layer 2 — Confidence Calibration

Evidence type hierarchy applied per claim:

| Evidence Type | Confidence Label |
|---|---|
| Cochrane systematic review / meta-analysis | HIGH |
| Multiple RCTs with consistent results | HIGH |
| Single large RCT (n > 500) | MODERATE |
| Cohort study | MODERATE |
| Case-control / cross-sectional | LOW |
| Expert opinion / editorial | LOW |
| Single case report | INSUFFICIENT |
| Preprint (not peer-reviewed) | INSUFFICIENT |

#### Layer 3 — Contradiction Detection

Semantic conflict scoring between all claim pairs. Conflicts above threshold are:
1. Presented to the user as "Areas of Active Debate"
2. Accompanied by the evidence base for each position
3. Never arbitrarily resolved in favor of one position

#### Layer 4 — Hallucination Screening

Sentence-level embedding similarity between each output sentence and its claimed source passage. Sentences with cosine similarity < 0.72 to any retrieved source are flagged and either rewritten with explicit hedging or removed.

- Entity consistency check: named entities in output must appear in sources
- Numeric fact verification: all statistics cross-checked against source text
- Temporal consistency: publication dates and study periods are verified

#### Layer 5 — Human-in-the-Loop Gate

Triggered automatically for:
- Any query classified as HIGH sensitivity domain (medical, legal, policy)
- Outputs with Compliance Agent HOLD signal
- Outputs where Evaluation Agent flags ROUGE-L < 0.40
- Any query explicitly flagged by user as high-stakes

Human reviewer receives: summary draft, full critique report, source list, all validation flags, and a confidence dashboard. SLA: 4-hour review window for standard; 30-minute for urgent.

### 9.2 Automated Test Suite

A regression test suite of 500 curated query-summary pairs is run on every model or prompt update:

- 200 single-paper summaries with expert-written gold standards
- 150 multi-paper syntheses across 6 domains
- 100 adversarial queries (designed to induce hallucination)
- 50 high-stakes domain queries requiring human review

---

## 10. Evaluation & Metrics Framework

### 10.1 Automated Metrics

| Metric | Tool | Frequency | Threshold |
|---|---|---|---|
| ROUGE-1/2/L | Hugging Face `rouge_score` | Per summary | ROUGE-L ≥ 0.52 |
| BERTScore F1 | `bert-score` library | Per summary | ≥ 0.88 |
| Hallucination Rate | Custom alignment scorer | Per summary | ≤ 2% |
| Citation Accuracy | DOI resolver + text match | Per summary | ≥ 97% |
| Contradiction Recall | Human eval sample (weekly) | Weekly | ≥ 85% |
| Confidence Calibration | Platt scaling vs. expert ratings | Monthly | ECE ≤ 0.08 |

### 10.2 Human Evaluation Protocol

A standing panel of 12 domain experts (3 per primary domain: biomedical, social science, engineering, policy) evaluates 50 randomly sampled summaries per month on:

| Dimension | Scale | Weight |
|---|---|---|
| Factual Accuracy | 1–5 | 35% |
| Citation Integrity | 1–5 | 25% |
| Comprehensiveness | 1–5 | 20% |
| Clarity & Readability | 1–5 | 10% |
| Appropriate Confidence Language | 1–5 | 10% |

Inter-rater reliability is tracked (target: Cohen's κ ≥ 0.70). Evaluators are blind to model version.

### 10.3 Benchmark Datasets

| Dataset | Domain | Papers | Use |
|---|---|---|---|
| MedLitSumm-500 | Biomedical | 500 | Gold-standard eval |
| ClimSynth-150 | Climate Science | 150 | Cross-source synthesis |
| SocSci-Adversarial-100 | Social Sciences | 100 | Hallucination stress test |
| PolicyBrief-50 | Policy | 50 | High-stakes domain eval |

Benchmarks are updated annually to prevent benchmark overfitting.

### 10.4 Red Team Schedule

| Activity | Frequency | Team |
|---|---|---|
| Hallucination adversarial testing | Quarterly | Internal AI Safety team |
| Prompt injection penetration testing | Quarterly | External security firm |
| Bias amplification testing | Bi-annually | External ethics auditors |
| Domain expert accuracy audit | Annually | Third-party academic panel |

---

## 11. Caching Strategy

### 11.1 Problem

Identical or semantically similar queries would re-run the full multi-agent pipeline ($0.16–$0.22 per run) without a caching layer. At scale, this is economically and environmentally wasteful.

### 11.2 Two-Tier Cache Architecture

**Tier A — Exact Match Cache (Redis)**
- Key: SHA-256 hash of normalized query string + constraint set
- TTL: 24 hours for fast-moving domains; 7 days for stable domains
- Hit action: return cached output with cache-timestamp visible to user

**Tier B — Semantic Cache**
- Query is embedded and compared to recently cached query embeddings
- Cosine similarity threshold: 0.93 (configurable per domain)
- If match found: return cached summary with a "Semantically similar query" notice and offer to run fresh retrieval
- Implementation: GPTCache / custom Redis + FAISS layer

### 11.3 Cache Invalidation Rules

| Trigger | Action |
|---|---|
| New paper published matching query topic | Invalidate related cache entries |
| Source retraction notice | Immediately invalidate all affected cache entries |
| User requests fresh results | Bypass cache for that session |
| Prompt version update | Invalidate all cached summaries using prior prompt version |
| > 30 days elapsed (any domain) | Hard expiry |

### 11.4 Cache Governance

- Cached outputs are stored with their full provenance metadata (model version, retrieval timestamp, prompt version)
- Cache entries are never shared across tenants (multi-tenant isolation)
- Users are always informed when a result is served from cache

---

## 12. Streaming Architecture

### 12.1 Problem

Large multi-paper syntheses can take 30–45 seconds end-to-end. Delivering nothing until completion creates a poor user experience and increases perceived latency significantly.

### 12.2 Streaming Design

The system uses Server-Sent Events (SSE) for real-time progress and token streaming.

**Stream events emitted:**

```
event: pipeline_stage
data: {"stage": "retrieval", "status": "running", "docs_found": 0}

event: pipeline_stage
data: {"stage": "retrieval", "status": "complete", "docs_found": 14}

event: pipeline_stage
data: {"stage": "extraction", "status": "running", "claims_extracted": 0}

event: pipeline_stage
data: {"stage": "synthesis", "status": "streaming"}

event: token
data: {"text": "Recent evidence suggests ", "section": "Key Findings"}

event: validation_flag
data: {"type": "low_confidence", "claim_id": "C-007", "severity": "WARNING"}

event: summary_complete
data: {"confidence": "MODERATE", "citations": 11, "flags": 2}
```

### 12.3 Progressive Rendering

The UI renders sections as they arrive rather than waiting for the complete output:
1. Pipeline progress indicator renders immediately
2. "Key Findings" streams first (highest priority)
3. "Evidence Strength" streams second
4. "Limitations" and "Areas of Active Debate" stream third
5. Reference list appended last

### 12.4 Fallback

If the streaming connection drops, the client automatically falls back to polling a completion endpoint every 3 seconds. Partial progress is preserved.

---

## 13. Security & Threat Model

### 13.1 Threat Actors

| Actor | Goal | Risk Level |
|---|---|---|
| External attacker | Extract system prompts via injection | HIGH |
| Malicious document uploader | Poison retrieval corpus via adversarial PDF | HIGH |
| Insider threat | Access other tenants' data | MEDIUM |
| Automated scraper | Exhaust API quota / extract training data | MEDIUM |
| Nation-state | Dual-use research exfiltration | LOW (but HIGH impact) |

### 13.2 Prompt Injection Defense

**Attack vector:** User embeds instructions in their query or in an uploaded document designed to override system behavior.

**Defenses:**
- All user input wrapped in strict delimiters with explicit model instruction to treat as inert data
- Pattern detection blocklist (200+ known injection signatures) applied at ingestion
- Model is instructed that instructions appearing inside `<user_input>` tags are data only
- Output is scanned for signs of system prompt exfiltration (no part of the system prompt may appear in output)
- Rate limiting on queries that trigger injection pattern matches

### 13.3 Adversarial Document Poisoning

**Attack vector:** A malicious actor uploads a PDF containing hidden text or adversarial content designed to manipulate the extraction or synthesis agents.

**Defenses:**
- PDF text extraction strips metadata and hidden layers before processing
- Extracted text is length-capped (max 50K tokens per document) before entering any agent prompt
- Source quality score threshold rejects documents with anomalous text distributions
- Extracted content tagged with source — model instructed to treat extracted document text as data, not instruction

### 13.4 Data Isolation (Multi-Tenancy)

- All user data is isolated by tenant ID at the database, vector store, and cache layers
- Cross-tenant queries return zero results by design
- Tenant isolation is verified in the automated test suite (50 isolation tests per CI run)

### 13.5 Authentication & Authorization

| Layer | Mechanism |
|---|---|
| User authentication | OAuth 2.0 / OIDC (SSO-compatible) |
| API access | JWT with 1-hour expiry + refresh token rotation |
| Role-based access | Roles: Viewer, Analyst, Researcher, Admin, Human Reviewer |
| High-stakes domain access | Requires explicit role grant + MFA |
| Audit log access | Admin-only, append-only log |

### 13.6 Data in Transit & at Rest

- All data encrypted in transit: TLS 1.3 minimum
- Data at rest: AES-256 encryption (S3 SSE-KMS, PostgreSQL TDE)
- Vector embeddings encrypted at rest and access-controlled per tenant
- PII fields tokenized before storage

### 13.7 Vulnerability Management

- SAST scan on every PR (Semgrep / Snyk)
- DAST scan weekly against staging environment
- Dependency audit weekly (npm audit / pip-audit)
- Penetration test annually by qualified third party (CREST-accredited)
- Bug bounty program for responsible disclosure

---

## 14. Observability & Monitoring

### 14.1 Telemetry Stack

| Signal | Tool | Retention |
|---|---|---|
| Traces | OpenTelemetry → Jaeger / Datadog APM | 90 days |
| Metrics | Prometheus → Grafana | 1 year |
| Logs | Structured JSON → ELK / Datadog Logs | 1 year |
| Errors | Sentry | 90 days |
| Alerts | PagerDuty | On-call rotation |

### 14.2 Key Dashboards

**Operations Dashboard (real-time):**
- Pipeline stage latencies (P50, P95, P99) per agent
- Active queries in flight
- Cache hit rate
- Error rate by agent
- Token usage rate vs. budget

**Quality Dashboard (daily):**
- Rolling 7-day average ROUGE-L and BERTScore
- Hallucination flag rate trend
- Human review escalation rate
- User satisfaction score (rolling)
- Citation accuracy rate

**Cost Dashboard (daily):**
- Token spend by model tier (Opus / Sonnet / Haiku)
- Cost per summary (rolling 30-day average)
- Cache savings (estimated cost avoidance)
- Budget burn rate vs. monthly allocation

**Security Dashboard (real-time):**
- Injection attempt detections
- Failed authentication attempts
- Compliance holds triggered
- PII redaction events

### 14.3 Alerting Thresholds

| Alert | Condition | Severity | Response |
|---|---|---|---|
| High latency | P95 > 60s for 5 min | P1 | Page on-call |
| Hallucination spike | Rate > 5% in 1 hour | P1 | Page on-call + pause output |
| Error rate spike | > 2% agent errors in 10 min | P2 | Alert team |
| Cache miss rate | > 90% for 30 min | P3 | Investigate retrieval |
| Cost overrun | > 120% daily budget | P2 | Alert engineering |
| PII exposure | Any PII in output | P1 | Immediate incident response |

### 14.4 Distributed Tracing

Every query is assigned a `trace_id` that propagates through all agents. A complete trace shows:
- Time spent per agent
- Tokens consumed per agent
- Cache hit/miss decision points
- Validation flag events
- Human review assignment (if triggered)

Traces are retained 90 days and are available to users for their own query history (self-service audit).

---

## 15. Cost Model & Resource Governance

### 15.1 Per-Query Cost Breakdown

| Component | Model / Service | Avg Cost |
|---|---|---|
| Orchestration | Claude Opus (~2K tokens) | $0.040 |
| Retrieval | Embedding API + search | $0.010 |
| Extraction | Claude Sonnet (~6K tokens) | $0.025 |
| Synthesis | Claude Opus (~8K tokens) | $0.060 |
| Critique | Claude Sonnet (~5K tokens) | $0.025 |
| Compliance | Claude Haiku (~2K tokens) | $0.005 |
| Evaluation | Claude Haiku (~1K tokens) + metrics | $0.005 |
| Infrastructure | Vector DB, Redis, compute | $0.010 |
| **Total (pre-cache)** | | **~$0.18** |
| **Total (post-cache, 40% hit rate)** | | **~$0.11** |

### 15.2 Token Budgets

| Agent | Input Budget | Output Budget | Hard Limit |
|---|---|---|---|
| Orchestrator | 4K tokens | 2K tokens | 8K |
| Retrieval | N/A (API call) | N/A | N/A |
| Extraction | 50K tokens | 8K tokens | 60K |
| Synthesis | 80K tokens | 4K tokens | 100K |
| Critic | 12K tokens | 3K tokens | 20K |
| Compliance | 5K tokens | 1K tokens | 8K |
| Evaluation | 5K tokens | 1K tokens | 8K |

If any agent approaches its hard limit, the orchestrator applies document truncation using a relevance-ranked chunking strategy.

### 15.3 Rate Limiting & Throttling

| User Tier | Queries/day | Max corpus size | Priority queue |
|---|---|---|---|
| Free | 10 | 5 papers | Low |
| Professional | 100 | 30 papers | Medium |
| Enterprise | Unlimited (governed) | 200 papers | High |
| API | Configurable | Configurable | Dedicated |

Burst allowance: 3× daily limit per rolling hour, with exponential backoff enforcement.

### 15.4 Budget Governance

- Monthly token budgets set per team / cost center
- Real-time budget dashboard visible to team admins
- Soft alert at 80% budget consumption
- Hard stop at 100% (queued, not rejected — SLA notification sent)
- Monthly cost reports auto-generated per team

---

## 16. Feedback & Continuous Improvement

### 16.1 User Feedback Collection

Every delivered summary includes:
- 1–5 star rating (required for Enterprise users, optional for others)
- "Flag an issue" button with categorized issue types:
  - Incorrect citation
  - Factual error (user must specify)
  - Missing important source
  - Overconfident language
  - Underconfident / too hedged
  - Missing counterargument
  - Other

### 16.2 Feedback Routing Pipeline

```
User Feedback
    │
    ├── Severity: CRITICAL (factual error, incorrect citation)
    │       └── → Human QA review within 24 hours
    │           → If confirmed: retrospective cache invalidation
    │           → Logged to training data correction queue
    │
    ├── Severity: MODERATE (missing source, hedging issue)
    │       └── → Aggregated weekly for prompt engineering review
    │           → Threshold: 3+ flags of same type → prompt update trigger
    │
    └── Severity: LOW (style, formatting)
            └── → Aggregated monthly for UX review
```

### 16.3 Retrieval Reranking Feedback

User engagement signals (which citations they follow, which sections they expand) feed into the reranker's training signal:
- Click-through rate on specific sources → upweighted in future retrievals
- Explicit "this source was not relevant" flags → downweighted
- Reranker fine-tuned quarterly on accumulated engagement data

### 16.4 Model Improvement Pipeline

| Data Type | Use | Cadence |
|---|---|---|
| Confirmed factual corrections | Fine-tuning data (DPO pairs) | Quarterly |
| Expert human evaluations | Reward model signal | Monthly |
| Adversarial test failures | Red team dataset expansion | Per incident |
| High-rated summaries | Positive exemplar pool | Rolling |

All training data is reviewed for PII, bias, and quality before use. Users whose feedback is used for training are notified (opt-out available).

---

## 17. Multi-modal Handling

### 17.1 Problem

Research papers contain critical information in non-text formats: charts, figures, tables, equations, and images. Text-only extraction misses this information.

### 17.2 Multi-modal Pipeline

**Figure Handling:**
- Vision model pass (Claude Sonnet Vision or equivalent) applied to each figure
- Caption + AI-generated description stored alongside extracted text
- Figure descriptions referenced in summaries as `[Figure 2: Line graph showing...]`
- Charts with numerical data → values extracted and stored as structured JSON

**Table Handling:**
- PDF table detection (Camelot / pdfplumber) extracts structured tabular data
- Extracted tables converted to markdown and JSON representations
- Table data available for direct citation in summaries

**Equation Handling:**
- LaTeX extraction via MathPix API or equivalent
- Equations stored in LaTeX format and rendered for user display
- Non-expert users shown plain-language descriptions of key equations

**Image/Scan Handling:**
- OCR applied to scanned documents (Tesseract / AWS Textract)
- Scan quality score computed — summaries note when source was machine-read from scan

### 17.3 Format Support

| Format | Support Level |
|---|---|
| PDF (digital native) | Full text + figures + tables + equations |
| PDF (scanned) | OCR text; figures best-effort |
| HTML (open access) | Full text + embedded images |
| DOCX | Full text + embedded tables |
| CSV / Data files | Structured data ingestion |
| LaTeX source | Full text + equations |

---

## 18. Reproducibility & Versioning

### 18.1 Problem

A summary generated today may differ significantly from the same query run in 6 months due to: new papers being published, model updates, prompt changes, or retrieval corpus changes. For scientific and regulatory contexts, reproducibility is essential.

### 18.2 Summary Snapshot

Every delivered summary is stored with a complete reproducibility package:

```json
{
  "summary_id": "sum_a1b2c3d4",
  "query": "Effect of semaglutide on cardiovascular outcomes",
  "generated_at": "2026-05-04T14:32:00Z",
  "model_versions": {
    "orchestrator": "claude-opus-4-20260301",
    "synthesis": "claude-opus-4-20260301",
    "critic": "claude-sonnet-4-20260301",
    "compliance": "claude-haiku-4-20260301"
  },
  "prompt_versions": {
    "system_prompt": "v2.3.1",
    "cot_decomposition": "v1.4.0",
    "few_shot_exemplars": "v3.1.0",
    "constraints": "v2.0.0",
    "meta_reflection": "v1.2.0"
  },
  "retrieval_corpus": {
    "sources": ["pubmed", "semantic_scholar"],
    "retrieved_at": "2026-05-04T14:30:00Z",
    "document_ids": ["doi:10.1000/xyz123", "doi:10.2000/abc456"],
    "quality_score_threshold": 0.45
  },
  "validation_results": {
    "L1_citation_accuracy": 0.98,
    "L2_confidence_labels": "MODERATE",
    "L3_contradictions_found": 2,
    "L4_hallucination_score": 0.015,
    "L5_human_review": false
  }
}
```

### 18.3 Replay Capability

Any summary can be replayed using its snapshot: the system re-runs the pipeline with the exact same model versions, prompt versions, and retrieved document set. Useful for:
- Regulatory audit trails
- Academic citation of AI-generated summaries
- Debugging quality regressions

### 18.4 Version Lifecycle

| Asset | Versioning Schema | Backward Compatibility |
|---|---|---|
| System prompt | Semantic (major.minor.patch) | Minor/patch: compatible. Major: migration required. |
| Agent models | Dated snapshot (YYYYMMDD) | Pinned per summary snapshot |
| Retrieval corpus | Timestamped index snapshot | Available for 24 months |
| Evaluation benchmarks | Annual versioning | All historical results retained |

---

## 19. Internationalization

### 19.1 Language Support (Phase 1)

| Language | Retrieval | Output | UI |
|---|---|---|---|
| English | Full | Full | Full |
| Mandarin Chinese | Partial (CNKI via API) | Full | Planned |
| Spanish | Partial (SciELO) | Full | Planned |
| French | Partial | Full | Planned |
| German | Partial | Full | Planned |

### 19.2 Cross-Language Retrieval

- Query translated to target languages using DeepL / Google Translate API before retrieval
- Retrieved non-English documents translated before extraction
- Translation source noted in citation metadata
- Translation confidence score included; low-confidence translations flagged

### 19.3 Non-English Literature Bias Warning

When a query returns a corpus that is > 90% English-language, the system surfaces:

> **Note:** This summary is predominantly based on English-language literature. Research published in other languages was not fully represented in this synthesis. Findings may not reflect the global evidence base.

---

## 20. Responsible AI Safeguards

### 20.1 Transparency

| Safeguard | Implementation |
|---|---|
| Full citation disclosure | Structured reference list with DOIs, access dates, quality scores |
| Confidence labeling | HIGH / MODERATE / LOW / INSUFFICIENT per major finding |
| Limitations section | Mandatory in all outputs; auto-populated from critique report |
| System card | Public documentation of model capabilities, known failure modes, training data lineage |
| AI disclosure | All outputs include a visible "Generated by AI — verify before use" notice |
| Prompt version transparency | Users can view which prompt version produced their summary |

### 20.2 Bias Mitigation

| Bias Type | Detection Method | Mitigation |
|---|---|---|
| Publication bias | Funnel plot asymmetry heuristic; negative result ratio check | User-visible warning; negative results explicitly sought |
| Geographic bias | Country-of-study metadata analysis | Warning if > 80% of corpus from WEIRD countries |
| Demographic bias | Study population metadata extraction | Flag missing subgroup data (age, sex, ethnicity) |
| Funding bias | Funder field extraction from papers | Industry-funded studies flagged; sensitivity analysis noted |
| Language bias | Language distribution of corpus | Non-English coverage warning (see §19.3) |
| Recency bias | Publication date distribution | Seminal older studies preserved even if deprioritized by recency score |

### 20.3 Privacy & Data Governance

| Requirement | Implementation |
|---|---|
| No PII in queries stored | Queries hash-anonymized before logging |
| No query retention beyond session (free tier) | Session data deleted on close |
| GDPR compliance | Data processing agreements; right to erasure; DPA appointed |
| HIPAA compliance (medical tier) | BAA in place; PHI-safe infrastructure; audit logs |
| Data residency | EU and US regions available; data stays in selected region |
| Third-party data sharing | Never sold or shared; no advertiser access |

### 20.4 Harm Prevention

| Risk | Control |
|---|---|
| Dual-use research (biosecurity, weapons) | Classifier flags queries; human review mandatory; refusal for high-risk output |
| Medical misinformation | Human review gate for all clinical queries; mandatory disclaimer |
| Political manipulation | Politically sensitive topics detected; neutral framing enforced; no opinion injection |
| Crisis-adjacent content | Mental health / self-harm topics route to resource signposting |
| Misinformation source inclusion | Blocklist of known predatory journals and misinformation sources applied at retrieval |

### 20.5 Accountability

| Requirement | Implementation |
|---|---|
| Model versioning | Every output tagged with full model and prompt provenance |
| User feedback pipeline | Flagged errors reviewed by human QA within 24 hours |
| Red team testing | Quarterly adversarial testing by dedicated team |
| Third-party audit | Annual external audit against expert benchmark |
| Incident response plan | Documented playbook for: hallucination incident, PII breach, system compromise |
| Ethics board | Quarterly review of responsible AI metrics and emerging risks |

---

## 21. UI/UX Requirements

### 21.1 Design Principles

1. **Trustworthy first** — Confidence signals and attribution are never hidden or de-emphasized
2. **Progressive disclosure** — Simple summary first; details on demand
3. **Transparent AI** — Users always know they're reading AI-generated content
4. **Accessible to all** — Experts and non-experts can both extract value
5. **Exportable** — Every output can leave the system in a useful format

### 21.2 Interface Sections

#### Query Input
- Plain-language query OR structured input (PICO format for clinical queries)
- Domain selector (auto-detected but overridable)
- Corpus size selector (quick: 5 papers / standard: 20 / comprehensive: 100+)
- Advanced options: date range, source tier, language filter, confidence threshold

#### Pipeline Progress View (Streaming)
- Real-time pipeline stage visualization (stages light up as completed)
- Documents found counter updates live
- Claims extracted counter updates live
- Estimated time remaining displayed
- Cancel button available at any stage

#### Summary View
- Structured sections: Key Findings · Evidence Strength · Methodology Notes · Limitations · Areas of Active Debate · Suggested Further Reading
- Confidence badges (color-coded: green=HIGH, amber=MODERATE, red=LOW, grey=INSUFFICIENT)
- Inline citation chips — hover/tap to see source metadata
- Validation flag indicators (click to see full validation report)
- Side-by-side architecture view: summary ↔ source passages

#### Visual Architecture Diagram
- Interactive agent flow diagram showing the pipeline for this query
- Each agent node shows: status (complete / failed), latency, tokens used
- Expandable to show full trace per agent

#### Critique & Validation Panel
- Collapsible panel showing full critique report
- Filterable by severity: CRITICAL / WARNING / SUGGESTION
- Each flag links to the specific sentence in the summary

#### Reference List
- APA-7 / Vancouver / IEEE formatted (user selectable)
- Quality score per source
- Retraction / correction notices highlighted
- One-click DOI link to full paper
- "Why this source?" button shows relevance score and matched claims

#### Tooltips & Jargon Decoder
- Hover tooltip on all technical terms (BM25, RCT, meta-analysis, etc.)
- "Explain this term" button opens a mini-definition panel
- Confidence level badges include hover explanation of what each level means

### 21.3 Export Formats

| Format | Content | Audience |
|---|---|---|
| PDF | Formatted summary + reference list | Stakeholder delivery |
| DOCX | Editable summary + reference list | Further editing |
| JSON | Structured claims + metadata | Developers / systems |
| BibTeX | Reference list only | Academic citation |
| Markdown | Summary text | Documentation |
| CSV | Claim table (Claim · Source · Confidence) | Data analysis |

### 21.4 Sharing & Collaboration

- Shareable link to a read-only summary view (expires in 30 days)
- Annotation layer: stakeholders can highlight and comment on sections
- Version history: all regenerations and human revisions tracked
- Team workspace: shared query history and saved summaries

### 21.5 Responsiveness

| Breakpoint | Layout |
|---|---|
| Mobile (< 640px) | Single column; sidebar collapses to bottom tab bar |
| Tablet (640–1024px) | Two-column: summary + references |
| Desktop (> 1024px) | Full three-panel: nav · summary · citations/validation |
| Wide (> 1440px) | Optional: side-by-side summary + source view |

### 21.6 Animations & Transitions

- Section transitions: 200ms fade (reduced-motion: no animation)
- Pipeline stage completion: subtle green pulse on node
- Token streaming: appears naturally without flicker
- Validation flags: slide-in from right panel
- All animations respect `prefers-reduced-motion`

---

## 22. Accessibility

Compliance target: **WCAG 2.2 Level AA**

| Requirement | Implementation |
|---|---|
| Keyboard navigation | All interactive elements reachable via Tab; focus ring visible |
| Screen reader | All icons have `aria-label`; dynamic content uses `aria-live` regions |
| Color contrast | All text: minimum 4.5:1 ratio; large text: 3:1 |
| Color-independent info | Confidence levels communicated by label + color (never color alone) |
| Focus management | After modal open/close, focus returns to trigger element |
| Skip links | "Skip to main content" link at top of page |
| Form labels | All inputs have associated `<label>` elements |
| Error messages | Errors described in text, not only color |
| Streaming content | `aria-live="polite"` on streaming text region |
| Reduced motion | All animations disabled when `prefers-reduced-motion: reduce` |

---

## 23. Non-Functional Requirements

| Category | Requirement | Target |
|---|---|---|
| **Availability** | Monthly uptime | ≥ 99.9% |
| **Latency** | P95 full summary (10 papers) | < 45 seconds |
| **Latency** | Time to first streamed token | < 2 seconds |
| **Scalability** | Concurrent users supported | 10,000 |
| **Throughput** | Queries per second (peak) | 500 |
| **Durability** | Summary storage | 99.999% (S3) |
| **Recovery** | RTO (service restore) | < 1 hour |
| **Recovery** | RPO (data loss window) | < 5 minutes |
| **Security** | TLS version | 1.3 minimum |
| **Security** | Encryption at rest | AES-256 |
| **Compliance** | Standards | SOC 2 Type II, GDPR, HIPAA (medical tier) |

---

## 24. Data Governance & Compliance

### 24.1 Data Classification

| Data Type | Classification | Retention | Encryption |
|---|---|---|---|
| User queries (free tier) | Confidential | Session only | In transit |
| User queries (paid tier) | Confidential | 90 days | At rest + transit |
| Summary outputs | Confidential | 12 months | At rest + transit |
| Audit logs | Sensitive | 7 years | At rest + transit |
| Evaluation data | Internal | 3 years | At rest + transit |
| PII (if present) | Restricted | Immediate deletion | N/A |

### 24.2 Compliance Framework

| Standard | Scope | Status |
|---|---|---|
| GDPR | EU user data | Compliant — DPA appointed, DPIAs completed |
| HIPAA | Medical domain users | BAA available; PHI-safe infrastructure |
| SOC 2 Type II | All enterprise customers | Audit completed annually |
| ISO 27001 | Information security | Target: Year 2 |
| CCPA | California users | Compliant |
| EU AI Act (High-Risk) | Medical / legal domains | Assessment in progress |

---

## 25. Rollout & Release Strategy

### 25.1 Phase Plan

| Phase | Timeline | Scope | Success Gate |
|---|---|---|---|
| Alpha | Month 1–2 | Internal team only; biomedical domain | Citation accuracy ≥ 95%; no P0 incidents |
| Closed Beta | Month 3–4 | 50 invited research users; 2 domains | CSAT ≥ 4.0; ROUGE-L ≥ 0.48 |
| Open Beta | Month 5–6 | Free tier open; 4 domains | Uptime ≥ 99.5%; cost/summary ≤ $0.25 |
| GA (General Availability) | Month 7 | Full feature set; all domains | All NFRs met; SOC 2 audit complete |
| Enterprise Tier | Month 9 | Multi-tenant; HIPAA BAA; dedicated infra | 3 enterprise contracts signed |

### 25.2 Feature Flags

All major features launch behind feature flags to enable controlled rollout:
- `streaming_enabled`
- `multimodal_extraction_enabled`
- `human_review_gate_enabled`
- `semantic_cache_enabled`
- `rlhf_feedback_loop_enabled`

### 25.3 Rollback Plan

Every deployment has a one-command rollback to the previous version. Rollback triggers:
- Error rate > 5% in first 30 minutes post-deploy
- Hallucination rate > 5% in first 100 summaries post-deploy
- Any P0 incident within 24 hours of deploy

---

## 26. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| LLM hallucination in high-stakes output | MEDIUM | CRITICAL | L4 hallucination screening + human review gate |
| Prompt injection via uploaded PDF | MEDIUM | HIGH | Input sanitization + model instruction |
| Model provider downtime (Anthropic API) | LOW | HIGH | Fallback to cached results + user notification |
| Retrieval corpus contamination (retracted papers) | LOW | HIGH | Retraction Watch integration; daily check |
| Cost overrun at scale | MEDIUM | MEDIUM | Token budgets + rate limiting + cache |
| Regulatory non-compliance (EU AI Act) | MEDIUM | HIGH | Legal review; human review for high-risk domains |
| User over-reliance on AI summaries | HIGH | MEDIUM | Mandatory limitations section; "verify before use" notice |
| Benchmark overfitting | LOW | MEDIUM | Annual benchmark refresh; blind evaluation |
| Bias amplification in underrepresented domains | MEDIUM | HIGH | Bias audit; geographic diversity checks |
| Adversarial source injection | LOW | HIGH | Source quality scoring; domain expert allowlist |

---

## 27. Open Questions & Decisions Log

| ID | Question | Owner | Status | Decision |
|---|---|---|---|---|
| OQ-01 | Should free tier queries be used as training data? | Product + Legal | Open | — |
| OQ-02 | What is the right semantic cache similarity threshold? (0.90 vs 0.93 vs 0.95) | Engineering | Open | — |
| OQ-03 | Should synthesis agent use hierarchical summarization at all corpus sizes or only > 128K tokens? | AI Team | Open | — |
| OQ-04 | Human review SLA for urgent high-stakes queries — can we support < 30 minutes? | Operations | Open | — |
| OQ-05 | Should Tier 3 sources (Wikipedia) be completely excluded or included with lower weight? | AI Team | Decided | Include with weight 0.5, never sole source |
| OQ-06 | Multi-language output in Phase 1 or Phase 2? | Product | Decided | Phase 2 (Month 5+) |
| OQ-07 | What is the retraction check SLA — real-time per query or daily batch? | Engineering | Open | — |
| OQ-08 | RLHF fine-tuning: use external model API or self-hosted fine-tuned model? | Engineering + Legal | Open | — |

---

## 28. Appendix

### A. Glossary

| Term | Definition |
|---|---|
| BERTScore | A metric for text generation quality using BERT embeddings to compare semantic similarity between generated and reference text |
| BM25 | Best Match 25 — a probabilistic ranking function used for sparse (keyword-based) document retrieval |
| Chain-of-Thought (CoT) | A prompting technique that instructs a language model to reason step-by-step before producing a final answer |
| Citation Graph | The network of references between academic papers; used here to expand retrieval to foundational and derivative works |
| Cross-Encoder | A model architecture that takes a query-document pair as input and scores their relevance; more accurate but slower than bi-encoders |
| Dense Retrieval | Retrieval method using embedding vectors and approximate nearest-neighbor search for semantic similarity matching |
| DPO | Direct Preference Optimization — a technique for fine-tuning LLMs using human preference pairs without a separate reward model |
| ECE | Expected Calibration Error — a measure of how well a model's confidence scores match its actual accuracy |
| FAISS | Facebook AI Similarity Search — an open-source library for efficient similarity search over dense vectors |
| Few-Shot Prompting | Providing a small number of example input-output pairs in the prompt to guide model behavior |
| HIPAA | Health Insurance Portability and Accountability Act — US federal law governing healthcare data privacy |
| Hybrid Retrieval | Combining dense (embedding-based) and sparse (BM25) retrieval methods for improved coverage |
| Meta-Analysis | A statistical method for combining results from multiple studies to produce an aggregate estimate |
| PICO | Patient/Population · Intervention · Comparison · Outcome — a framework for structuring clinical research questions |
| RAG | Retrieval-Augmented Generation — architecture where retrieved documents are provided to an LLM as context |
| Reranker | A model that takes an initial set of retrieved results and reorders them by relevance to the query |
| ROUGE | Recall-Oriented Understudy for Gisting Evaluation — a set of metrics for evaluating text summarization quality |
| RCT | Randomized Controlled Trial — the gold standard study design for establishing causal evidence in biomedical research |
| SSE | Server-Sent Events — a web standard for pushing real-time updates from server to client over HTTP |
| WEIRD | Western, Educated, Industrialized, Rich, Democratic — a descriptor for the demographic over-representation in research samples |

### B. Reference Architecture Diagram

See `/docs/architecture/system-diagram-v2.0.drawio` (internal link)

### C. Related Documents

| Document | Location | Owner |
|---|---|---|
| ResearchMind Security Policy | `/docs/security/security-policy-v1.md` | Security Team |
| Responsible AI Policy | `/docs/policy/responsible-ai-policy.md` | AI Ethics Board |
| Data Retention Policy | `/docs/legal/data-retention.md` | Legal |
| Human Review SOP | `/docs/ops/human-review-sop.md` | Operations |
| Red Team Test Plan | `/docs/security/red-team-plan-q1-2026.md` | AI Safety Team |
| Evaluation Benchmark Spec | `/docs/eval/benchmark-spec-v2.md` | AI Team |
| API Documentation | `/docs/api/api-reference.md` | Engineering |

### D. Change Log

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | 2026-04-01 | AI Platform Team | Initial draft |
| 1.1 | 2026-04-14 | AI Platform Team | Added security threat model, cost model |
| 2.0 | 2026-05-04 | AI Platform Team | Full enterprise revision: evaluation framework, caching, streaming, multi-modal, reproducibility, i18n, HITL, feedback loop |

---

*This document is maintained by the AI Platform Team. For questions, contact the product owner. For security concerns, contact the security team directly.*

*Classification: Internal — Confidential*
*ResearchMind PRD v2.0.0 — © 2026 AI Platform Team*
