# Changelog

All notable changes to DQ Lens are documented here.  
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).  
Versioning follows [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Planned
- Sampling mode for datasets > 500k rows (stream-aggregate without full in-memory load)
- Configurable category weights for the quality score
- Strict mode toggle (WARN → FAIL for CI use cases)
- Multi-file comparison (diff two CSVs side by side)
- Excel (.xlsx) file support via SheetJS

---

## [1.0.0] — 2026-06-25

### Added
- **Upload screen** — drag-and-drop or file picker for any `.csv`; streaming parse via Papa Parse worker mode; live progress bar; file-size guard (250 MB / 500k row limit)
- **Auto-profiling** — per-column type inference (number, date, string), role tagging (primary key candidate, categorical, numeric measure, date/timestamp, free text), null rates, distinct counts, IQR range stats, and enum extraction
- **Profile screen** — column inventory table with inferred type, role, null-rate bar, distinct count, stats range, and sample values; four summary stat tiles (rows, columns, overall null rate, file size)
- **Rules screen** — fully editable rule set auto-seeded from profiling:
  - Per-column: required toggle, valid numeric range (IQR-seeded), allowed values (enum), regex format pattern
  - Key picker: primary key selector, composite key checkbox grid
  - Cross-column rule builder: any column, operator (`>=`, `>`, `<=`, `<`, `=`, `!=`), column or constant
  - Functional-dependency builder: Column A → Column B
  - Timeliness: date column selector, freshness window (days before today or a fixed reference date)
- **Test engine** — five check categories producing scored results:
  - Completeness: null/blank rate per required column
  - Uniqueness: full-row dedup, PK uniqueness, composite key uniqueness (warn-severity)
  - Validity: numeric range, enum membership, regex format, IQR outlier detection
  - Consistency: cross-column rule evaluation, functional-dependency validation
  - Timeliness: most-recent date value vs. configured freshness window
- **Results dashboard**:
  - Animated SVG gauge with needle sweep on load
  - 0–100 aggregate quality score (equal-weighted across five categories)
  - Per-category score tiles with pass / warn / fail tally
  - Filterable check list (by category or all) with expandable per-check detail
  - Violation rows table (up to 25 shown) with export-to-CSV per check
  - Null-rate bar chart for all columns (colour-coded by severity)
  - Full results export as JSON or CSV summary
- **Rule configuration persistence**:
  - Save rule sets by name to browser storage (or in-memory fallback)
  - Load, delete, export to `.json`, import from `.json`
- **Run history**: auto-save last 10 runs; two-run comparison showing score delta and check status changes; clear history
- **Sample datasets**: two embedded datasets (no network fetch):
  - Clean Orders (70 rows, mostly valid, two seeded minor issues)
  - Messy Orders (42 rows, one deliberate violation per category)
- **Privacy**: all processing client-side; persistent data scoped to local browser only; explicit in-UI notice

### Technical
- Single self-contained `index.html` (~1,950 lines)
- Zero build tooling, zero npm dependencies
- Papa Parse 5.4 (CDN) for CSV parsing with worker mode
- DM Sans + DM Mono + Inter typography via Google Fonts
- `window.storage` persistent storage with graceful in-memory fallback
- Responsive layout down to 900px breakpoint
- `prefers-reduced-motion` respected for animations

---

[Unreleased]: https://github.com/your-org/dq-lens/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/your-org/dq-lens/releases/tag/v1.0.0
