# Architecture Notes

## Overview

DQ Lens is a deliberately zero-dependency single-file web application. All application code — HTML, CSS, and JavaScript — lives in `index.html`. The only external resources loaded at runtime are:

| Resource | Source | Why external |
|---|---|---|
| Papa Parse 5.4 | cdnjs.cloudflare.com | CSV parsing with Web Worker support — bundling would break the worker |
| Google Fonts (DM Sans, DM Mono, Inter) | fonts.googleapis.com | Typography — degrades gracefully if offline (falls back to system fonts) |

Everything else — profiling, rule evaluation, rendering, storage — is vanilla JS in the browser.

---

## Module structure (logical, not file-based)

```
index.html
│
├── TOKENS          CSS custom properties (:root) — single source of truth for all colours and spacing
├── STYLES          ~500 lines of flat CSS, all variables-based, no nesting
│
└── SCRIPT
    ├── State (S)           Single global object holding all runtime data
    ├── Storage (KV)        Async key-value abstraction over window.storage / in-memory fallback
    ├── Utils               esc(), fmt(), el(), toast(), downloadFile(), uid(), tick()
    ├── Navigation          goStep(), enableStep()
    ├── Upload              handleFile(), ingest(), Papa Parse integration
    ├── Sample data         cleanSample(), messySample()
    ├── Auto-profiler       profileCol(), autoProfile()
    ├── Default rules       buildDefaultRules()
    ├── Render: Profile     renderProfile()
    ├── Render: Rules       renderRules(), renderColRules(), renderKeyRules(),
    │                       renderCrossRules(), renderFdRules(), renderFreshness()
    ├── Config I/O          promptSaveConfig(), refreshConfigList(), applyConfig(),
    │                       exportConfigJSON(), onImportConfig()
    ├── Test engine         runCompleteness(), runUniqueness(), runValidity(),
    │                       runConsistency(), runTimeliness(), runAllTests()
    ├── Score               scoreCategory()
    ├── Render: Results     renderResults(), renderCheckList(), populateCheckBody(),
    │                       renderNullChart(), drawGauge()
    ├── Export              exportResultsJSON(), exportResultsCSV()
    └── History             saveHistory(), loadHistory(), renderHistory(),
                            compareSelected(), clearHistory()
```

---

## State shape

```js
S = {
  rows: [],          // parsed CSV rows as plain objects
  cols: [],          // column names in order
  profile: {},       // { [colName]: ProfileResult } — see Auto-profiling below
  rules: {           // editable rule set
    required: {},    // { [colName]: boolean }
    pk: null,        // primary key column name or null
    compositeKey: [],// column names that together form the composite key
    ranges: {},      // { [colName]: { min, max } }
    enums: {},       // { [colName]: string[] }
    patterns: {},    // { [colName]: regexString }
    crossRules: [],  // [{ id, colA, op, colB, isConst, constant, auto }]
    fdRules: [],     // [{ id, colA, colB }]
    dateColumns: [], // column names active for timeliness checks
    freshness: {}    // { [colName]: { windowDays, mode, fixedDate } }
  },
  results: null,     // TestResults or null
  fileMeta: null,    // { name, rows, cols, bytes }
  isSample: false,
  activeFilter: 'all',
  history: []        // last N run summaries loaded from KV
}
```

---

## Auto-profiling

`profileCol(col)` makes a single pass over all row values for a column and returns:

```js
{
  col, type,        // 'number' | 'date' | 'string'
  role,             // 'primary key candidate' | 'categorical' | 'numeric measure'
                    // | 'date / timestamp' | 'free text'
  nulls, nullPct,   // count and percentage of null/blank values
  distinct, nonNull, total,
  sample,           // up to 5 non-null example values
  enumVals,         // distinct values if categorical, else null
  stats             // { min, max, q1, q3, iqrLow, iqrHigh } for number
                    // { minDate, maxDate } for date
}
```

**Type inference rules:**
- `number` — ≥ 95% of non-null values parse as `Number(v)` without NaN
- `date` — ≥ 90% of non-null values match a date-like regex and parse via `Date.parse()`
- `string` — everything else

**Role inference rules:**
- `primary key candidate` — 0 nulls AND distinct count === row count
- `date / timestamp` — type is `date`
- `categorical` — type is `string` AND distinct count ≤ min(50, nonNull × 0.4)
- `numeric measure` — type is `number`
- `free text` — everything else

---

## Test engine

Each check category is a pure function that reads `S.rows`, `S.cols`, `S.profile`, and `S.rules`, and returns an array of `Check` objects:

```js
Check = {
  cat,        // 'completeness' | 'uniqueness' | 'validity' | 'consistency' | 'timeliness'
  id,         // unique string key
  name,       // short display label
  desc,       // one-sentence description
  status,     // 'pass' | 'warn' | 'fail'
  violations, // count of offending rows
  total,      // denominator (total rows, or 1 for timeliness)
  pct,        // violations / total * 100
  indices,    // row indices of violations (capped at 1000)
  meta        // optional extra data (e.g. { maxDate, ageDays } for timeliness)
}
```

`scoreCategory(checks)` averages pass=100, warn=50, fail=0 across non-sentinel checks to produce a 0–100 category score.

The aggregate quality score is the unweighted mean of all category scores.

---

## Storage (KV)

`KV` is a thin async wrapper that prefers `window.storage` (the artifact persistent storage API) and falls back to a plain in-memory object (`_mem`) for environments where `window.storage` is unavailable.

Key namespaces:
- `cfg:{name}` — saved rule configurations
- `run:{timestamp}` — run history summaries (capped at 10)

Only summaries and rule configs are persisted. Raw row data is never written to storage.

---

## Rendering model

All render functions are **destructive rebuilds** — they clear their target DOM node and reconstruct it from scratch from the current `S` state. This avoids partial-update bugs at the cost of occasional brief flickers on slow machines, which is acceptable given the non-real-time nature of the UI.

Event listeners are attached by `renderCrossRules()` and similar functions after each rebuild, not via event delegation. This keeps the logic local but means stale listeners are garbage-collected naturally when their parent nodes are removed.

---

## Privacy and data handling

- `S.rows` holds the full parsed dataset in the JS heap for the lifetime of the browser tab.
- Refreshing or closing the tab discards all row data.
- KV storage writes only rule configs and result summaries — never row data.
- No network requests are made with user data. The only outbound requests are the CDN loads for Papa Parse and Google Fonts, which carry no user data.
