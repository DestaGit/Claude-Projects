# DQ Lens — Universal Data Quality Test Suite

> A zero-install, client-side-only web application for running comprehensive data quality checks on any CSV dataset. No backend. No data leaves your browser.

![License: MIT](https://img.shields.io/badge/license-MIT-teal.svg)
![Status: Active](https://img.shields.io/badge/status-active-brightgreen.svg)
![Build: Single file](https://img.shields.io/badge/build-single%20file-blue.svg)
![File size](https://img.shields.io/badge/size-~60KB-lightgrey.svg)

---

## What it does

DQ Lens parses any CSV file in your browser, auto-profiles every column, suggests quality rules, runs a five-category test suite, and displays results as an interactive scored dashboard — all without a server, a database connection, or any installation.

**Five quality dimensions:**

| # | Category | What it checks |
|---|---|---|
| 1 | **Completeness** | Null / blank rates per required column |
| 2 | **Uniqueness** | Primary key, full-row deduplication, composite key |
| 3 | **Validity** | Numeric ranges, enum membership, regex format patterns, IQR outliers |
| 4 | **Consistency** | Cross-column logic rules, functional dependencies |
| 5 | **Timeliness** | Most-recent date value vs. a configurable freshness window |

---

## Quick start

No build step, no npm install.

```bash
# Option 1 — open directly
open index.html

# Option 2 — serve locally (any static server works)
npx serve .
python3 -m http.server 8080
```

Then either upload a CSV or click **"Load sample"** to try it immediately with one of the two bundled demo datasets.

---

## Feature overview

### Auto-profiling
On upload the app infers column type (number / date / string), suggests a role tag (primary key candidate, categorical, numeric measure, date / timestamp, free text), computes null rates, distinct counts, value ranges, and pre-fills all rules automatically.

### Editable rule builder
Every auto-suggested rule is editable before tests run:
- Toggle which columns are **required** (completeness)
- Set or adjust **valid numeric ranges** (auto-seeded via IQR)
- Edit **allowed value sets** for categoricals
- Add **custom regex format patterns**
- Pick a **primary key** and any **composite key** combination
- Build **cross-column rules** — e.g. `ShipDate >= OrderDate`
- Define **functional dependencies** — e.g. `CustomerID → CustomerName`
- Set **date columns** and freshness windows

### Scored results dashboard
- Single **0–100 data quality score** (equal-weighted across five categories) with an animated gauge
- Per-category scores and pass / warn / fail tally
- Per-check expandable detail with violation counts, percentage, and up to 25 sample offending rows
- **Export** individual violation sets as CSV
- **Export** full results summary as JSON or CSV

### Saved rule configurations
Rule sets can be saved by name, reloaded against future versions of the same file, exported to `.json` for sharing, and imported back — turning the tool into a repeatable regression test rather than a one-off.

### Run history & comparison
The last 10 runs are auto-saved in the browser. Select any two to compare score delta and which checks changed status between runs.

### Sample datasets
Two bundled demo datasets are embedded directly in `index.html` (no network fetch):
- **Clean Orders** — mostly-valid order data with one duplicate row and one missing region, for a mostly-green result
- **Messy Orders** — deliberately broken: missing value (completeness), exact duplicate (uniqueness), quantity outlier (validity), invalid enum value (validity), ship-before-order date (consistency), all dates from 2019 (timeliness)

---

## Dataset size limits

| Tier | Size | Notes |
|---|---|---|
| Comfortable | ≤ 100k rows · ≤ 50 MB | Instant, all checks in memory |
| Workable | 100k – 500k rows | Streamed parse via Papa Parse worker; stays responsive on desktop |
| Unsupported | > 500k rows / > 250 MB | App warns before attempting to load |

All processing is synchronous in-browser JS. For datasets beyond the workable tier a server-side or warehouse-based solution is required.

---

## Project structure

```
dq-lens/
├── index.html                  # Entire application — one self-contained file
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
├── .gitignore
│
├── docs/
│   ├── PRD.md                  # Full product requirements document
│   ├── sql-test-suite.md       # Original SQL equivalent of the checks (Global Superstore)
│   └── ARCHITECTURE.md         # Technical design notes
│
├── samples/
│   ├── clean-orders.csv        # Reference clean sample (mirrors in-app data)
│   └── messy-orders.csv        # Reference messy sample (mirrors in-app data)
│
└── .github/
    ├── CODEOWNERS
    ├── PULL_REQUEST_TEMPLATE.md
    └── ISSUE_TEMPLATE/
        ├── bug_report.md
        └── feature_request.md
```

---

## Tech stack

| Concern | Approach |
|---|---|
| Parsing | [Papa Parse 5.4](https://www.papaparse.com/) — worker mode for large files |
| Rendering | Vanilla JS + HTML (no framework dependency) |
| Fonts | DM Sans · DM Mono · Inter via Google Fonts |
| Storage | `window.storage` (artifact persistent storage) with in-memory fallback |
| Build | None — single static HTML file |

---

## Browser support

Latest two versions of Chrome, Firefox, Safari, and Edge. Mobile browsers supported for files in the "comfortable" size tier only.

---

## Roadmap

See [`docs/PRD.md`](docs/PRD.md) for the full product requirements. Planned for future milestones:

- [ ] M3 — Saved rule configs + run comparison (done in M1/M2 as a unified release)
- [ ] M4 — Sampling mode for very large files (>500k rows)
- [ ] Configurable score weights per category
- [ ] Strict mode (all WARNs become FAILs) for CI pipelines
- [ ] Multi-file comparison (diff two CSVs directly)
- [ ] Excel (.xlsx) file support

---

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Issues and pull requests are welcome.

---

## License

[MIT](LICENSE) © 2026
