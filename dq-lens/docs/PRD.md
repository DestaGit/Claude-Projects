# Product Requirements Document
## DataQuality Lens — Client-Side Data Quality Test Suite

| Field | Value |
|---|---|
| **Document status** | Draft v1.0 |
| **Author** | Product/Engineering (drafted with Claude) |
| **Last updated** | 2026-06-21 |
| **Product type** | Single-page client-side web application (no backend) |
| **Stakeholders** | Data analysts, data engineers, analytics/BI teams |

---

## 1. Overview

DataQuality Lens is a browser-only web application that lets a user upload any CSV dataset and run a standardized data-quality test suite against it — covering completeness, uniqueness, validity, consistency, and timeliness — without writing SQL or sending data to a server. The app auto-profiles the dataset, suggests rules, lets the user review/edit those rules, executes the tests in-browser, and presents results as an interactive scorecard with drill-down and export.

It generalizes a manual workflow that previously required hand-writing SQL test scripts against a known schema (e.g. a prior exercise against a Global Superstore retail dataset) into a reusable, schema-agnostic, no-install tool.

---

## 2. Problem Statement

Data analysts and engineers routinely need to sanity-check a new or refreshed dataset before trusting it for analysis or downstream pipelines. Today this typically means:
- Manually profiling columns (nulls, types, ranges) by eye or ad hoc scripts
- Hand-writing SQL test queries against a specific schema, which don't generalize to the next dataset
- Requiring a database/warehouse connection just to run basic checks
- No standardized, repeatable, shareable way to define "what good data looks like" for a given file and re-check it on the next load

**Opportunity:** a zero-install, zero-backend tool that works on any CSV dropped into the browser, auto-suggests sensible checks, and lets the user save that rule set to re-run against future versions of the same file.

---

## 3. Goals & Success Metrics

### Goals
1. Let a non-technical-to-technical user assess data quality of any CSV in under 2 minutes from upload to first result.
2. Cover all five standard data-quality dimensions (completeness, uniqueness, validity, consistency, timeliness) without requiring the user to write any code or query.
3. Make rule sets reusable and auditable across repeated loads of similar data.
4. Keep all processing entirely client-side — no data ever leaves the browser.

### Success metrics (post-launch)
| Metric | Target |
|---|---|
| Time from file upload to first results view | < 30 seconds for files ≤ 100k rows |
| % of auto-suggested rules accepted without edits | ≥ 60% (signals useful defaults) |
| Rule config save/reload usage | ≥ 40% of returning sessions reuse a saved config |
| Crash/failure rate on files within stated size limits | < 1% |

### Non-goals (out of scope for v1)
- No backend, database connection, or data persistence outside the local browser
- No support for file formats other than CSV (no Excel, JSON, Parquet in v1)
- No multi-user collaboration / sharing of configs between users
- No scheduled/automated re-runs (this is an interactive, on-demand tool)
- No statistical anomaly detection beyond IQR-based outlier flagging
- No support for datasets exceeding the stated size limits (see §8)

---

## 4. Target Users

| Persona | Need |
|---|---|
| **Data Analyst** | Quickly sanity-check a CSV export before building a dashboard or report on top of it |
| **Data Engineer** | Validate a pipeline's output file matches expected shape/rules before promoting it downstream |
| **Analytics/BI Lead** | Define a reusable rule set once, hand it to teammates to re-run on every data refresh |

---

## 5. User Stories

1. *As a data analyst*, I want to upload a CSV and immediately see null rates, duplicate counts, and obvious validity issues, so I can decide whether the data is trustworthy before I use it.
2. *As a data engineer*, I want the app to auto-suggest rules (ranges, enums, key candidates) based on the data itself, so I don't have to manually define a schema from scratch.
3. *As a returning user*, I want to save my reviewed rule set and reload it against a refreshed version of the same file, so I get a consistent, repeatable test every time.
4. *As any user*, I want to click into a failed check and see the actual offending rows, so I can identify and fix the root cause.
5. *As any user*, I want to export the violating rows and the overall results, so I can share findings with people who don't have the tool open.
6. *As any user*, I want a single quality score at a glance, so I can quickly judge "is this dataset usable" without reading every check.
7. *As a privacy-conscious user*, I want confidence that my data never leaves my browser, since the files I test may be sensitive.

---

## 6. Functional Requirements

### 6.1 Sample Data / Demo Mode
- FR-0a: Upload screen offers a "Try with sample data" option requiring no file of their own, so a first-time user can evaluate the tool immediately.
- FR-0b: At least two bundled sample datasets are included, embedded in the app (no network fetch required):
  - **Clean-ish retail dataset** (e.g. a Global-Superstore-style order/sales table) — mostly valid data with a small number of realistic, known issues (a few duplicate order/product lines, expected nulls in a region-specific field, a couple of date and range outliers) so the demo run produces a mix of pass/warn/fail rather than an all-green or all-red result.
  - **Deliberately messy dataset** — small synthetic table seeded with at least one clear violation per category (missing required values, duplicate primary keys, out-of-range numbers, an invalid enum value, a consistency violation such as an end-date before a start-date, and a stale date column) — used both as a guided demo and as a regression-test fixture for the check engine itself.
- FR-0c: Selecting a sample dataset flows through the exact same pipeline as a real upload (auto-profiling → rule review → results) — it is not a canned/hardcoded results screen, since the point is to demonstrate the actual engine.
- FR-0d: Sample datasets are kept small (≤ 200 rows) so the demo loads instantly and the messy one is small enough that a user can visually verify every seeded issue is caught.
- FR-0e: A visible label distinguishes "sample data" mode from a real user upload, so there's no confusion about whether real data is loaded.

### 6.2 Upload & Parsing
- FR-1: User can upload a `.csv` file via drag-and-drop or file picker.
- FR-2: Parsing uses a streaming/worker-based CSV parser so the UI thread is never blocked.
- FR-3: Parser auto-detects delimiter, header row, and per-column data type (string, number, date, boolean).
- FR-4: On parse error (malformed CSV, encoding issue), user sees a clear error message and the row/line where parsing failed where possible.
- FR-5: A live progress indicator is shown for files large enough that parsing takes >1 second.

### 6.3 Auto-Profiling
- FR-6: For every column, system computes: null count/%, distinct count, inferred type, sample values.
- FR-7: System suggests a "role" tag per column: likely primary key (≥99% unique, no nulls), likely categorical (low cardinality, e.g. <50 distinct values relative to row count), likely date, likely ID-code (consistent delimiter/prefix pattern), free text.
- FR-8: For numeric columns, system computes min/max/quartiles and suggests an IQR-based valid range.
- FR-9: For inferred categorical columns, system suggests an enum list of observed values.
- FR-10: For inferred date columns, system suggests a valid date range (observed min/max) and flags it for the timeliness check.

### 6.4 Rule Review & Builder
- FR-11: User sees an editable summary of all auto-suggested rules before any test executes.
- FR-12: User can mark/unmark columns as "required" for completeness checks (default: all columns required).
- FR-13: User can select one or more columns as a primary-key candidate; system tests for uniqueness on save.
- FR-14: User can select any combination of columns as a composite natural key for duplicate-detection.
- FR-15: User can edit any auto-suggested numeric range, enum list, or add a custom regex pattern per column.
- FR-16: User can build cross-column consistency rules via a structured builder: `Column A [operator] Column B|constant`, where operator includes `<, <=, =, >=, >, !=`.
- FR-17: User can define functional-dependency rules: "Column A must always map to exactly one value of Column B."
- FR-18: User can select one or more date columns and define a freshness window (relative to today, or a fixed reference date).
- FR-19: User can save the current rule set as a named, reusable configuration.
- FR-20: User can load a previously saved configuration and apply it to the currently loaded file (system warns if columns referenced in the config are missing from the current file).

### 6.5 Test Execution Engine
- FR-21: System runs all five check categories based on the finalized rule set:
  - **Completeness:** null rate per required column
  - **Uniqueness:** primary key uniqueness, full-row duplication, composite natural-key duplication
  - **Validity:** numeric range, enum membership, regex/format match, IQR outlier detection
  - **Consistency:** all user-defined cross-column rules and functional-dependency rules
  - **Timeliness:** date range vs. configured freshness window
- FR-22: Each check produces: pass/warn/fail status, violation count, violation %, and a capped sample of violating rows (default cap: 200 rows per check, configurable).
- FR-23: Severity threshold (what counts as WARN vs FAIL) is configurable per check, with sensible defaults (e.g. completeness FAIL at >0% for required columns; consistency WARN at <1% violation, FAIL above).

### 6.6 Results Dashboard
- FR-24: A single aggregate **Data Quality Score** (0–100, weighted across categories) is shown prominently.
- FR-25: A scorecard grid shows one card per check with color-coded status (green/yellow/red).
- FR-26: Clicking a scorecard card expands a detail view: description of the check, violation count/%, sample violating rows in a table, and a button to export just those rows as CSV.
- FR-27: Completeness results include a null-rate bar chart across all columns.
- FR-28: Validity results include distribution histograms for numeric columns with outlier bounds overlaid.
- FR-29: Results are organized/filterable by the five categories in addition to the top-level scorecard.

### 6.7 Persistence (Local, Client-Side Only)
- FR-30: Saved rule configurations persist across browser sessions using in-browser artifact storage, scoped privately to the user (not shared).
- FR-31: The last N (default 10) test runs are auto-saved with timestamp, filename, and quality score, enabling run-over-run comparison.
- FR-32: User can view a history view comparing current run vs. a selected prior run: score delta and which checks newly passed/failed.
- FR-33: User can clear saved configs and/or run history at any time.
- FR-34: Raw dataset contents are never persisted — only rule configs and result summaries.

### 6.8 Export
- FR-35: User can export full results summary as JSON or CSV.
- FR-36: User can export violating rows for any individual check as CSV.
- FR-37: User can export the current rule configuration as a standalone JSON file (in addition to in-app saved storage) for sharing with teammates outside the tool.

---

## 7. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Privacy** | All processing is 100% client-side. No file content, rule config, or result is ever transmitted to any server. This must be stated explicitly in the UI. |
| **Performance** | See §8 (dataset size & performance). UI must remain responsive (no main-thread freeze >500ms) during parsing and test execution via worker/chunked processing. |
| **Browser support** | Latest two versions of Chrome, Firefox, Safari, Edge. Mobile browsers supported for files in the "comfortable" size tier only (§8). |
| **Accessibility** | Keyboard-navigable; color-coded statuses (pass/warn/fail) also distinguished by icon/text, not color alone (WCAG 2.1 AA color-contrast target). |
| **Reliability** | Malformed input (bad CSV, missing columns referenced by a loaded config) must fail gracefully with a clear message, never a silent crash. |
| **Portability** | Runs as a single self-contained artifact with no installation or build step required by the end user. |

---

## 8. Dataset Size & Performance Constraints

Because there is no backend, all checks run against data held in browser memory. Stated limits:

| Tier | Size | Behavior |
|---|---|---|
| **Comfortable** | Up to ~100k rows × ~25 columns (~25–50MB CSV) | Full in-memory processing, no special handling, results in seconds |
| **Workable** | ~100k–500k rows | Streamed/chunked parsing and processing required to avoid UI freeze; supported on desktop |
| **Degraded/sampling mode** | 500k–2M rows or very wide (100+ columns) | App switches to: exact streaming counts for completeness/uniqueness (single-pass, no full-table retention), and **sampled** auto-profiling/outlier detection on a configurable random sample; user is shown a clear notice that profiling is sample-based above this threshold |
| **Unsupported** | Multi-million rows / 500MB+ files | App detects file size on upload and warns the user before attempting to load, recommending the file be reduced or split |

**Design mitigations required:**
- Row hashing instead of full-row retention for duplicate detection where possible
- Capped violating-row samples per check (not unbounded storage)
- Explicit file-size/row-count warning at upload, before committing to full parse

---

## 9. Information Architecture / Screens

1. **Upload** → drag-and-drop, file picker, "try with sample data" option, size/row warning if applicable
2. **Auto-Profile Summary** → per-column inferred type/role/stats table
3. **Rule Review & Builder** → editable rules, cross-column rule builder, FD builder, save/load config
4. **Results Dashboard** → quality score, scorecard grid, per-check drill-down, charts, export
5. **History & Comparison** → past runs, score deltas, clear history

---

## 10. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Browser tab crashes on very large files | Hard size warning + degraded/sampling mode (§8) |
| Auto-suggested rules are wrong/noisy for unusual data | All rules editable before execution; nothing runs without user review |
| User loads a saved config against an incompatible file (different schema) | Validate referenced columns exist on load; warn and allow partial application |
| False confidence from a clean-looking score on a small/unrepresentative sample | Clearly label when results are sample-based vs. exact |
| Local storage quota exceeded by run history | Cap history to last 10 runs; expose manual clear option |

---

## 11. Open Questions

1. Should the app support saving/loading multiple rule configs per dataset "type," or just one active config at a time?
2. What weighting formula should the aggregate Data Quality Score use across the five categories — equal weighting, or user-configurable weights?
3. Should there be a "strict mode" toggle that turns all WARN-level thresholds into hard FAILs for CI-style use cases?
4. Is multi-file comparison (e.g. diffing two CSVs directly) a future need, or out of scope indefinitely?

---

## 12. Milestones (Suggested Phasing)

| Phase | Scope |
|---|---|
| **M1 — Core** | Upload (incl. bundled sample datasets/demo mode), auto-profiling, fixed default rules, all 5 check categories, basic scorecard + drill-down |
| **M2 — Rule Builder** | Editable rules, cross-column rule builder, functional-dependency builder, composite key picker |
| **M3 — Persistence** | Save/load rule configs, run history, run comparison |
| **M4 — Scale & Polish** | Sampling mode for large files, export formats, accessibility pass, charts/visualizations |

---

## 13. Appendix: Glossary

- **Completeness** — extent to which required data is present (not null)
- **Uniqueness** — extent to which records/keys are free of unintended duplication
- **Validity** — extent to which values conform to expected format, range, or domain
- **Consistency** — extent to which related fields agree with each other per business logic
- **Timeliness** — extent to which data is current/fresh relative to expectations
- **Functional dependency (FD)** — a rule where one column's value uniquely determines another's (e.g. Customer ID → Customer Name)
