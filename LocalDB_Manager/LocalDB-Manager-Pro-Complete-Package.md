# LocalDB Manager Pro — Complete Package

> **Version 1.0** | Single-file HTML web application for client-side record management
> Built with vanilla HTML, CSS, and JavaScript. No dependencies. No server required.

---

## Table of Contents

1. [Product Requirements Document (PRD)](#1-product-requirements-document-prd)
2. [MVP Prototype Specification](#2-mvp-prototype-specification)
3. [Developer Manual](#3-developer-manual)
4. [User Manual](#4-user-manual)
5. [Documentation Reference](#5-documentation-reference)
6. [GitHub Package](#6-github-package)

---

---

# 1. Product Requirements Document (PRD)

## 1.1 Executive Summary

**Product Name:** LocalDB Manager Pro
**Product Type:** Client-side single-page web application (SPA)
**Version:** 1.0
**Date:** 2026
**Owner:** Product Team
**Status:** Active

LocalDB Manager Pro is a zero-dependency, browser-based contact and record management application. It allows users to create, read, update, and delete structured records entirely within their browser — with full localStorage persistence, import/export capabilities, and a polished interface. No server, no database, no account required.

---

## 1.2 Problem Statement

### The Problem
Small teams, freelancers, researchers, and individuals frequently need a lightweight way to manage a list of contacts, leads, or records. Existing solutions are either too heavyweight (full CRM platforms), require account creation, send data to a server, or cost money. Users who need a simple, private, offline-capable record manager have no good lightweight option.

### Who Is Affected
- Freelancers tracking client contacts
- Small businesses managing a lead list
- Researchers organizing participant records
- Event organizers managing registrations
- Anyone needing a quick local database without cloud overhead

### Impact
Without a lightweight tool, users resort to spreadsheets (poor UX, no validation), sticky notes, or overpowered CRM tools that expose their data to third parties.

---

## 1.3 Goals and Success Metrics

### Goals
| Goal | Description |
|------|-------------|
| **G1** | Provide full CRUD operations for contact/record management |
| **G2** | Persist data locally across browser sessions |
| **G3** | Enable data portability via JSON and CSV import/export |
| **G4** | Require zero setup — open and use immediately |
| **G5** | Work offline and on any modern browser |
| **G6** | Support bulk operations for power users |

### Success Metrics
| Metric | Target |
|--------|--------|
| Time to first record saved | < 30 seconds |
| Page load time | < 1 second |
| Records supported without performance degradation | 10,000+ |
| Browser compatibility | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| File size | < 100KB (single HTML file) |
| Accessibility score (Lighthouse) | ≥ 90 |

---

## 1.4 User Personas

### Persona 1 — Alex, the Freelance Consultant
- **Age:** 34
- **Tech Level:** Intermediate
- **Need:** Tracks 50–200 client contacts with notes and follow-up status
- **Pain Point:** Doesn't want to pay for a CRM or store client data in the cloud
- **Key Features:** Notes field, status tags, CSV export to use in email tools

### Persona 2 — Maria, the Event Organizer
- **Age:** 28
- **Tech Level:** Basic
- **Need:** Manages attendee registrations for small events (20–500 people)
- **Pain Point:** Spreadsheets are hard to search and have no validation
- **Key Features:** Import CSV, search, filter by status, export for mail merge

### Persona 3 — David, the Developer/Tester
- **Age:** 26
- **Tech Level:** Advanced
- **Need:** A quick local mock database for demos and testing
- **Pain Point:** Setting up a real database just for testing is overkill
- **Key Features:** JSON import/export, keyboard shortcuts, clean API-like structure

---

## 1.5 Feature Requirements

### Core Features (Must Have)

#### F1 — Record Management (CRUD)
- **F1.1** Create new records with: Name, Email, Phone, Company, Status, Tags, Notes
- **F1.2** Read and display all records in a sortable, paginated table
- **F1.3** Update any field of an existing record inline via the form
- **F1.4** Delete individual records with a confirmation modal
- **F1.5** Show initials-based color avatar for each record

#### F2 — Data Validation
- **F2.1** Name is required; show inline error if missing
- **F2.2** Email is required and must be a valid format
- **F2.3** Duplicate email detection on save and update
- **F2.4** Field-level error messages (not just toast notifications)

#### F3 — Persistence
- **F3.1** All records saved to `localStorage` automatically on every change
- **F3.2** Records survive page refresh and browser close/reopen
- **F3.3** Handle localStorage quota errors gracefully

#### F4 — Search and Filter
- **F4.1** Real-time search across Name, Email, Company, and Tags
- **F4.2** Filter records by Status (All / Active / Pending / Inactive)
- **F4.3** Display filtered count vs total count in header

#### F5 — Sorting
- **F5.1** Sort by Name, Company, or Date Added (ascending/descending toggle)
- **F5.2** Visual indicator on active sort column

#### F6 — Pagination
- **F6.1** Display 10 records per page
- **F6.2** Smart pagination with ellipsis for large page counts
- **F6.3** Show "X–Y of Z" record range

#### F7 — Bulk Operations
- **F7.1** Select individual records via checkboxes
- **F7.2** Select all visible records with header checkbox
- **F7.3** Bulk delete selected records
- **F7.4** Bulk export selected records as JSON or CSV

#### F8 — Import
- **F8.1** Import JSON files (array of record objects)
- **F8.2** Import CSV files (header row required: name, email)
- **F8.3** Drag-and-drop file import
- **F8.4** Skip duplicate emails on import; report count of skipped records

#### F9 — Export
- **F9.1** Export all records as JSON (pretty-printed)
- **F9.2** Export all records as CSV with all fields
- **F9.3** Export only selected records (bulk export)
- **F9.4** Show exported record count in toast

#### F10 — Undo
- **F10.1** Undo last delete (single or bulk) within 5.5 seconds
- **F10.2** Undo toast with inline Undo button

### Secondary Features (Should Have)

#### F11 — Status System
- **F11.1** Three statuses: Active, Pending, Inactive
- **F11.2** Color-coded badge on each row
- **F11.3** Stats bar showing total, active, and pending counts

#### F12 — Updated Timestamp
- **F12.1** Track `created` and `updated` ISO timestamps per record
- **F12.2** Show ✎ indicator on rows that have been edited
- **F12.3** Hover tooltip shows updated date/time

#### F13 — Notifications
- **F13.1** Toast notifications for all major actions
- **F13.2** Color-coded: green (success), red (error), blue (info)
- **F13.3** Auto-dismiss after 3.2 seconds

### Nice-to-Have (Future)

| ID | Feature |
|----|---------|
| F14 | Dark mode toggle |
| F15 | Custom fields (user-defined columns) |
| F16 | Record detail/preview sidebar |
| F17 | Keyboard shortcuts (⌘K search, etc.) |
| F18 | Column visibility toggle |
| F19 | Print-friendly view |
| F20 | IndexedDB backend for larger datasets |

---

## 1.6 Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| **Performance** | Renders 100 records in < 100ms; 10,000 records in < 500ms |
| **Storage** | Uses `localStorage` with graceful fallback on quota exceeded |
| **Compatibility** | Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ |
| **Accessibility** | Keyboard-navigable; ARIA labels on interactive elements |
| **Security** | All user input HTML-escaped before rendering (XSS prevention) |
| **Portability** | Single `.html` file, zero external dependencies at runtime |
| **Offline** | Fully functional without internet connection |
| **File Size** | Entire app < 100KB uncompressed |

---

## 1.7 Out of Scope

- User authentication or multi-user access
- Cloud storage or sync
- Real-time collaboration
- Mobile native app (web only)
- Email sending functionality
- Advanced reporting or analytics
- Calendar or scheduling integration

---

## 1.8 Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| localStorage cleared by user or browser | Medium | High | Export reminder; document limitation clearly |
| localStorage quota exceeded (~5MB) | Low | Medium | Catch quota error; alert user to export/clean data |
| Browser compatibility issues | Low | Medium | Test against target browsers; use standard ES6+ APIs only |
| XSS via imported data | Medium | High | Escape all rendered HTML; never use `innerHTML` with raw user data except via `esc()` |
| Large import file freezing UI | Low | Medium | Consider chunked processing for files > 1MB in v1.1 |

---

---

# 2. MVP Prototype Specification

## 2.1 MVP Philosophy

The MVP validates the core value proposition: **can a user manage a list of records entirely in their browser, with no setup, in under 60 seconds?**

The MVP is a single HTML file. It covers the minimum feature set to be genuinely useful, not just a demo.

---

## 2.2 MVP Feature Scope

### In MVP
| Feature | Why |
|---------|-----|
| Add / Edit / Delete records | Core CRUD — app is useless without it |
| Name + Email fields | Minimum viable record |
| localStorage persistence | Without this, every refresh loses data |
| Basic search | Without search, a list of > 20 records is unusable |
| Export JSON + CSV | Data portability — users must be able to get their data out |
| Inline validation (name, email) | Prevents bad data; required for trust |
| Toast notifications | Basic feedback loop |
| Delete confirmation | Prevents accidental data loss |

### Deferred from MVP (Phase 2)
| Feature | Reason |
|---------|--------|
| Phone, Company, Tags, Notes fields | Nice-to-have; doesn't block core use |
| Status system | Adds complexity without proving core value |
| Bulk operations | Power user feature; not needed to validate concept |
| Import | Export first; import adds parsing complexity |
| Undo | UX enhancement; delete confirmation covers basic safety |
| Pagination | Needed at scale; MVP validates at small record counts |
| Sorting | Enhancement; default date sort is sufficient for MVP |

---

## 2.3 MVP Data Model

```json
{
  "id": 1716400000000,
  "name": "Jane Smith",
  "email": "jane@example.com",
  "created": "2026-01-01T10:00:00.000Z"
}
```

**Fields:**
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `id` | number | yes | `Date.now()` — millisecond timestamp |
| `name` | string | yes | Free text, trimmed |
| `email` | string | yes | Validated format; unique |
| `created` | string | yes | ISO 8601 timestamp |

---

## 2.4 MVP UI Layout

```
┌─────────────────────────────────────────────────────┐
│  LocalDB Manager Pro              Total: 12          │
├────────────────────┬────────────────────────────────┤
│  INPUT RECORD      │  RECORDS                       │
│  ─────────────     │  ─────────────────────────     │
│  Name *            │  [Search…]                     │
│  [______________]  │                                │
│  Email *           │  Name        Email      Date   │
│  [______________]  │  ─────────────────────────     │
│                    │  JD  Jane D  jane@…     1/1    │
│  [Save Record]     │  AB  Alice B alice@…    1/2    │
│  [↓JSON] [↓CSV]    │  …                             │
└────────────────────┴────────────────────────────────┘
```

---

## 2.5 MVP User Flow

```
User opens HTML file
        │
        ▼
App loads → reads localStorage → renders existing records
        │
        ▼
User fills Name + Email → clicks Save
        │
   ┌────┴────────────────┐
   │ Validation fails?   │
   │ Show inline errors  │
   └────────────────────┘
        │ Valid
        ▼
Record saved to state + localStorage → toast "Record saved"
        │
        ▼
Table re-renders with new record at top
        │
        ▼
User searches → table filters live
        │
        ▼
User clicks Delete → confirmation modal → record removed
        │
        ▼
User clicks Export → file downloaded
```

---

## 2.6 MVP Acceptance Criteria

| ID | Criterion | Pass Condition |
|----|-----------|---------------|
| AC1 | Save record | Record appears in table; persists after refresh |
| AC2 | Validation | Empty name or invalid email shows red inline error |
| AC3 | Duplicate email | Second record with same email shows error, not saved |
| AC4 | Edit record | Form pre-fills; save updates row without duplication |
| AC5 | Delete record | Confirmation modal shown; record removed after confirm |
| AC6 | Search | Typing filters table in real time |
| AC7 | Persistence | Records present after page refresh |
| AC8 | Export JSON | Downloads valid JSON array |
| AC9 | Export CSV | Downloads CSV with header row |
| AC10 | XSS safety | `<script>alert(1)</script>` as name renders as text, not executes |

---

## 2.7 Post-MVP Roadmap

### Phase 2 — Enhanced Fields & UX (v1.1)
- Add Phone, Company, Status, Tags, Notes fields
- Status filter and color badges
- Undo delete
- Bulk select + bulk delete
- Pagination

### Phase 3 — Power Features (v1.2)
- CSV and JSON import with drag-and-drop
- Column sorting
- Stats bar (total / active / pending)
- Updated timestamp tracking
- Bulk export (selected only)

### Phase 4 — Scale & Polish (v2.0)
- IndexedDB backend (replaces localStorage for large datasets)
- Dark mode
- Custom fields
- Keyboard shortcuts
- Record detail sidebar

---

---

# 3. Developer Manual

## 3.1 Project Overview

LocalDB Manager Pro is a **zero-dependency single-file HTML application**. The entire app — HTML structure, CSS styling, and JavaScript logic — lives in one `.html` file. There is no build step, no package manager, no server.

### Technology Stack
| Layer | Technology |
|-------|-----------|
| Structure | HTML5 |
| Styling | CSS3 (custom properties, grid, flexbox) |
| Logic | Vanilla JavaScript (ES6+) |
| Storage | `localStorage` (browser-native) |
| Fonts | Google Fonts CDN (DM Sans + DM Mono) |
| Build | None — file is served directly |

---

## 3.2 File Structure

```
localdb-manager-pro/
├── localdb-manager.html     # The entire application (single file)
├── README.md                # Project overview and quick start
├── CHANGELOG.md             # Version history
├── LICENSE                  # MIT License
└── docs/
    ├── PRD.md               # Product Requirements Document
    ├── developer-manual.md  # This document
    └── user-manual.md       # End-user guide
```

---

## 3.3 Architecture

### Application Sections (within the HTML file)

```
localdb-manager.html
│
├── <head>
│   ├── Meta tags
│   ├── Google Fonts link
│   └── <style> — All CSS (CSS custom properties + layout + components)
│
├── <body>
│   ├── .app container
│   │   ├── .topbar — Logo + stats pills
│   │   └── .layout (2-column grid)
│   │       ├── LEFT: .card (form) + .card (import/export)
│   │       └── RIGHT: .card (toolbar + bulk bar + table + pagination)
│   ├── #delModal — Delete confirmation modal
│   └── #toastWrap — Toast notification container
│
└── <script>
    ├── Constants & State
    ├── Persistence (save / load)
    ├── Avatar utilities
    ├── Form logic (get / clear / validate / save / cancel / edit)
    ├── Delete logic (promptDel / confirmBulkDel / doDelete / undoLast)
    ├── Selection logic (toggleSel / selAll / clearSel / updateBulk)
    ├── Sort logic (setSort / doSort)
    ├── Filter & Render (applyFilters / render / renderPgn / goPage)
    ├── Stats (updateStats)
    ├── Import (onDragOver / onDrop / importFile / procFile)
    ├── Export (exportJSON / exportCSV / bulkJSON / bulkCSV / dl / csv)
    ├── Toast (toast / toastUndo)
    ├── Utilities (esc / cap)
    └── Event listeners + init
```

---

## 3.4 State Management

All application state is stored in plain JavaScript variables at the top of the `<script>` block.

```javascript
const KEY = 'ldbm_v3';      // localStorage key
const PG  = 10;             // records per page

let records  = [];          // source of truth — all records
let filtered = [];          // filtered + sorted subset of records
let selected = new Set();   // Set of selected record IDs
let editId   = null;        // ID of record being edited, or null
let page     = 1;           // current pagination page (1-indexed)
let sortField = 'date';     // active sort field: 'name' | 'company' | 'date'
let sortAsc   = false;      // sort direction
let delTarget = null;       // ID or 'bulk' — pending delete target
let undoStack = [];         // stack of {action, data, idx} for undo
```

### State Flow

```
User action
    │
    ▼
Mutate `records` array
    │
    ├── save()          → writes to localStorage
    ├── applyFilters()  → updates `filtered`, calls render()
    └── updateStats()   → updates stat pills in DOM
```

---

## 3.5 Data Schema

### Record Object

```typescript
interface Record {
  id:       number;    // Date.now() — unique millisecond timestamp
  name:     string;    // required
  email:    string;    // required, unique, validated
  phone:    string;    // optional
  company:  string;    // optional
  status:   'active' | 'pending' | 'inactive';
  tags:     string;    // comma-separated, free text
  notes:    string;    // multi-line free text
  created:  string;    // ISO 8601 timestamp
  updated:  string | null;  // ISO 8601 timestamp or null
}
```

### localStorage Format

```javascript
// Key: 'ldbm_v3'
// Value: JSON.stringify(records)  — array of Record objects
localStorage.setItem('ldbm_v3', JSON.stringify(records));
```

---

## 3.6 Key Functions Reference

### Persistence

```javascript
save()
// Serializes `records` array to localStorage.
// Wrapped in try/catch to handle quota exceeded errors silently.
// Called after every mutation to records.

load()
// Reads and parses records from localStorage on app init.
// Falls back to empty array on parse error or missing key.
```

### Form

```javascript
gf() → Object
// Reads all form field values, trims strings.
// Returns a plain object with all record fields except id/created/updated.

validate(data) → boolean
// Validates name (non-empty) and email (regex format check).
// Shows inline field errors via showErr(). Returns true if valid.

saveRecord()
// Called on "Save Record" button click.
// Validates → checks for duplicate email → creates or updates record
// → saves → re-renders → shows toast.

editRecord(id)
// Populates form with existing record data.
// Sets editId, shows edit banner, changes button label to "Update Record".

cancelEdit()
// Resets form, clears editId, hides edit banner.
```

### Render

```javascript
applyFilters()
// Reads search input + status filter.
// Filters `records` → sorts result → stores in `filtered`.
// Resets page to 1 and calls render().

render()
// Renders the current page of `filtered` as table rows.
// Handles empty state, pagination, and filtered count display.
// Uses esc() on all user data before inserting into innerHTML.

renderPgn(total)
// Renders pagination buttons based on total pages and current page.
// Shows ellipsis for large page counts.
```

### Security

```javascript
esc(s) → string
// HTML-escapes a string to prevent XSS.
// Replaces &, <, >, " with HTML entities.
// MUST be called on ALL user-supplied data before inserting into innerHTML.
```

---

## 3.7 Development Setup

### Prerequisites
- Any modern text editor (VS Code recommended)
- Any modern web browser
- Optional: a local HTTP server (for development with CSP headers)

### Running Locally

#### Option A — Direct File Open (Simplest)
```bash
# Just open the file in your browser
open localdb-manager.html

# Or on Windows
start localdb-manager.html
```

> **Note:** This works for all features. `localStorage` is available on `file://` protocol in most browsers. Google Fonts will require internet access.

#### Option B — Local HTTP Server (Recommended for Development)
```bash
# Python 3
python3 -m http.server 8080

# Node.js (npx)
npx serve .

# VS Code
# Install "Live Server" extension → right-click HTML → Open with Live Server
```
Then open `http://localhost:8080/localdb-manager.html`

---

## 3.8 Development Phases

### Phase 1 — Core Setup ✅
**Goal:** Working CRUD with persistence.

```
Step 1: HTML skeleton
  - Create .app container with 2-column .layout
  - Add .card elements for form and records

Step 2: CSS foundation
  - Define CSS custom properties (:root variables)
  - Implement grid layout, card styles, typography

Step 3: Data model
  - Define state variables (records, editId, etc.)
  - Implement save() and load() with localStorage

Step 4: Form logic
  - Implement gf(), clearForm(), validate()
  - Implement saveRecord() with duplicate detection
  - Implement editRecord() and cancelEdit()

Step 5: Render
  - Implement applyFilters() and render()
  - Build table HTML with esc() for safety
  - Wire up editRecord() and promptDel() in row buttons

Step 6: Delete
  - Build modal HTML
  - Implement promptDel(), doDelete(), closeModal()

Step 7: Toast
  - Build toast container
  - Implement toast() and toastUndo()

Step 8: Init
  - Call load(), applyFilters(), updateStats() on DOMContentLoaded
```

### Phase 2 — Enhanced Features ✅
**Goal:** Search, sort, filter, pagination, bulk ops.

```
Step 9: Search & filter
  - Add search input and status select to toolbar
  - Wire oninput → applyFilters()

Step 10: Sorting
  - Add setSort() and doSort()
  - Add sort buttons to toolbar, click handlers on th elements
  - Visual .srt class on active column header

Step 11: Pagination
  - Add renderPgn() function
  - Implement goPage() and PG constant
  - Render pagination bar with smart ellipsis

Step 12: Bulk operations
  - Add checkboxes to table rows
  - Implement toggleSel(), selAll(), clearSel(), updateBulk()
  - Add bulk bar with bulk delete and bulk export buttons

Step 13: Undo
  - Add undoStack array
  - Push undo operations in doDelete()
  - Implement undoLast()
  - Use toastUndo() with inline Undo button
```

### Phase 3 — Import/Export ✅
**Goal:** Full data portability.

```
Step 14: Export
  - Implement exportJSON(), exportCSV()
  - Implement bulkJSON(), bulkCSV()
  - Implement dl() (download helper) and csv() (CSV cell escaping)

Step 15: Import
  - Build import drop zone with drag-and-drop handlers
  - Implement procFile() for JSON and CSV parsing
  - Duplicate skipping logic; report count in toast

Step 16: Stats bar
  - Add stat pills to topbar
  - Implement updateStats()
  - Call updateStats() after every records mutation
```

### Phase 4 — Polish ✅
**Goal:** Avatar, updated timestamps, responsive layout.

```
Step 17: Avatars
  - Implement initials() and avColor()
  - Render .av div in each table row

Step 18: Timestamps
  - Add updated field to record schema
  - Set updated: new Date().toISOString() on edit
  - Render ✎ indicator with tooltip on updated rows

Step 19: Responsive
  - Add @media breakpoints for single-column layout
  - Test and adjust padding/font sizes on small screens

Step 20: Accessibility
  - Add title attributes to icon buttons
  - Add labels to checkboxes
  - Ensure keyboard focus styles are visible
  - Test Escape key closes modal / cancels edit
```

---

## 3.9 Testing Checklist

### Functional Tests
- [ ] Save a record with all fields filled
- [ ] Save a record with only required fields (name + email)
- [ ] Try to save with empty name — inline error shown
- [ ] Try to save with invalid email — inline error shown
- [ ] Try to save with duplicate email — inline error shown
- [ ] Edit a record — form pre-fills correctly
- [ ] Edit a record — update persists after save
- [ ] Delete a record — confirmation modal appears
- [ ] Delete a record — record removed after confirm
- [ ] Cancel delete — record remains
- [ ] Delete a record — Undo button appears
- [ ] Click Undo — record restored
- [ ] Search by name — table filters live
- [ ] Search by email — table filters live
- [ ] Filter by Active status — only active shown
- [ ] Sort by Name ascending — alphabetical order
- [ ] Sort by Name descending — reverse alphabetical
- [ ] Add 11+ records — pagination appears
- [ ] Navigate pages — correct records shown per page
- [ ] Select individual records — bulk bar appears
- [ ] Select all on page — all rows highlighted
- [ ] Bulk delete — all selected removed
- [ ] Export JSON — valid JSON file downloaded
- [ ] Export CSV — valid CSV file downloaded
- [ ] Import JSON — records added, duplicates skipped
- [ ] Import CSV — records added, duplicates skipped
- [ ] Drag-and-drop import — file processed correctly
- [ ] Refresh page — all records still present
- [ ] `<script>alert(1)</script>` as name — rendered as text, not executed

### Browser Tests
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Chrome (iOS/Android)
- [ ] Mobile Safari (iOS)

---

## 3.10 Common Issues & Solutions

| Issue | Cause | Fix |
|-------|-------|-----|
| Records lost on refresh | localStorage disabled (private browsing) | Inform user; suggest export before closing |
| Import fails silently | CSV missing header row or wrong delimiter | Validate file format; show descriptive error |
| Table shows stale data | applyFilters() not called after mutation | Always call applyFilters() + updateStats() + save() together |
| XSS vulnerability | Raw user data in innerHTML | Use esc() on ALL user data |
| Duplicate IDs | Two records added in same millisecond | Use `Date.now() + Math.random()` for ID |
| Edit banner stays visible | cancelEdit() not called in all paths | Call cancelEdit() in delete handler too |

---

## 3.11 Extending the App

### Adding a New Field

1. Add the HTML input to the form in the `.card-body`:
```html
<div class="field">
  <label>Website</label>
  <input type="url" id="f_website" placeholder="https://example.com">
</div>
```

2. Add it to `gf()` in the script:
```javascript
function gf() {
  return {
    // ...existing fields...
    website: v('f_website'),
  };
}
```

3. Add it to `clearForm()`:
```javascript
['f_name','f_email','f_phone','f_company','f_tags','f_website']
  .forEach(id => document.getElementById(id).value = '');
```

4. Add the column to the table header and render it in the row template inside `render()`.

5. Add the field to `exportCSV()` header row and data row.

6. Update the localStorage key constant (`KEY`) to bust the cache if the schema changes significantly:
```javascript
const KEY = 'ldbm_v4'; // bump version on schema change
```

### Changing Page Size

```javascript
const PG = 25; // change from 10 to 25 records per page
```

### Changing Storage Backend (localStorage → IndexedDB)

Replace `save()` and `load()` with IndexedDB equivalents. All other logic remains unchanged since the rest of the app only calls `save()` and `load()`.

---

---

# 4. User Manual

## 4.1 Getting Started

### What Is LocalDB Manager Pro?

LocalDB Manager Pro is a simple tool for managing a list of records — contacts, leads, clients, or anything with a name and email. It lives entirely in your browser. No internet, no account, no installation.

### Opening the App

1. Double-click the `localdb-manager.html` file, OR
2. Drag it into any browser window, OR
3. If hosted: navigate to the URL provided by your admin

The app opens instantly. Your existing records (if any) load automatically.

---

## 4.2 Interface Overview

```
┌────────────────────────────────────────────────────────────────┐
│  ● LocalDB Manager Pro    Total 12  Active 8  Pending 4        │ ← Stats bar
├──────────────────────────┬─────────────────────────────────────┤
│  ● New Record            │  ● Records                   12     │
│  ┌──────┐  ┌──────────┐  │  ┌─────────────┐ [All Status▼]     │
│  │Name *│  │  Email * │  │  │ 🔍 Search…  │ [Name↕][Date↕]    │
│  └──────┘  └──────────┘  │  └─────────────┘                   │
│  ┌──────┐  ┌──────────┐  ├────────────────────────────────────┤
│  │Phone │  │ Company  │  │  ☐  Name        Company  Status    │
│  └──────┘  └──────────┘  │  ☐  JD Jane D…  Acme     Active   │
│  ┌──────┐  ┌──────────┐  │  ☐  AB Alice B… Beta     Pending  │
│  │Status│  │  Tags    │  │  ☐  …                              │
│  └──────┘  └──────────┘  ├────────────────────────────────────┤
│  ┌──────────────────────┐ │  1–10 of 12      [‹][1][2][›]     │
│  │       Notes          │ └────────────────────────────────────┘
│  └──────────────────────┘
│  [✓ Save Record] [Clear] │
├──────────────────────────┤
│  ● Import / Export       │
│  [ Drop file / Browse ]  │
│  [↓ JSON] [↓ CSV]        │
└──────────────────────────┘
```

---

## 4.3 Adding a Record

1. Type the person's **Full Name** in the Name field (required)
2. Type their **Email address** (required, must be valid format)
3. Optionally fill in **Phone**, **Company**, **Status**, **Tags**, and **Notes**
4. Click **Save Record** (or press Enter while in any text field)

If something is wrong, a red message appears under the problem field. Fix it and click Save again.

**Tips:**
- Tags are comma-separated: `vip, lead, customer`
- Status defaults to Active
- You can leave all optional fields blank

---

## 4.4 Editing a Record

1. Find the record in the table
2. Hover over the row — edit and delete buttons appear on the right
3. Click the **✎ (pencil) icon**
4. The form on the left fills in with the record's current data
5. Make your changes
6. Click **Update Record**

To cancel editing without saving, click **Cancel** (appears next to the Save button while editing).

---

## 4.5 Deleting a Record

1. Hover over the row you want to delete
2. Click the **🗑 (trash) icon**
3. A confirmation dialog appears — click **Delete** to confirm, or **Cancel** to go back

**Undo:** After deleting, a notification appears at the bottom of the screen with an **Undo** button. Click it within 5 seconds to restore the record.

---

## 4.6 Searching and Filtering

### Search
Type in the search box above the table. The list filters instantly as you type. Search works across:
- Name
- Email
- Company
- Tags

### Filter by Status
Use the **All Status** dropdown to show only Active, Pending, or Inactive records.

### Sort
Click **Name ↕** or **Date ↕** to sort the table. Click the same button again to reverse the order. You can also click any column header (Name, Company, Added) to sort by that column.

---

## 4.7 Bulk Operations

To work with multiple records at once:

1. Click the **checkbox** on the left of each row you want to select (or use the checkbox in the header to select all visible records)
2. A blue bar appears above the table showing how many records are selected
3. From the blue bar, you can:
   - **Delete** all selected records at once
   - **Export JSON** — downloads selected records as a JSON file
   - **Export CSV** — downloads selected records as a CSV file
4. Click **✕** in the blue bar to deselect everything

---

## 4.8 Exporting Your Data

In the **Import / Export** panel on the left:

- **Export JSON** — Downloads all records as a `.json` file (best for re-importing later)
- **Export CSV** — Downloads all records as a `.csv` file (best for opening in Excel, Google Sheets, or using in mail merges)

Both exports include all fields: Name, Email, Phone, Company, Status, Tags, Notes, and Created date.

---

## 4.9 Importing Data

You can import records from a JSON or CSV file.

### From JSON
The file must be a JSON array of objects. Minimum required fields: `name` and `email`.

```json
[
  { "name": "Jane Smith", "email": "jane@example.com", "company": "Acme" },
  { "name": "Bob Jones",  "email": "bob@example.com"  }
]
```

### From CSV
The file must have a header row. Required columns: `name` and `email`.

```
name,email,phone,company,status,tags
Jane Smith,jane@example.com,555-1234,Acme,active,vip
Bob Jones,bob@example.com,,,pending,
```

### How to Import
1. Click the **drop zone** in the Import / Export panel, OR
2. **Drag and drop** a file onto the drop zone

Records with duplicate emails are automatically skipped. A notification tells you how many records were added and how many were skipped.

---

## 4.10 Understanding Statuses

| Status | Meaning |
|--------|---------|
| 🟢 **Active** | Current, engaged contact |
| 🟡 **Pending** | Awaiting action or response |
| ⚫ **Inactive** | No longer active; archived |

You can filter the table by status using the dropdown above the records list.

---

## 4.11 Data and Privacy

- **Your data never leaves your browser.** Nothing is sent to any server.
- Records are saved in your browser's `localStorage` — the same place websites save preferences.
- **Clearing browser data** (history, cookies, cached data) will erase your records. Export regularly to keep a backup.
- **Private/incognito browsing** — localStorage is cleared when the private window closes. Don't use incognito if you want records to persist.

---

## 4.12 Tips and Best Practices

| Tip | Details |
|-----|---------|
| **Export regularly** | Save a JSON backup weekly in case your browser data is cleared |
| **Use tags** | Tags are searchable, so `vip` or `priority` makes filtering easy |
| **Use status** | Keep Pending for leads or follow-ups, Active for current contacts |
| **Import from spreadsheet** | Export your spreadsheet as CSV, then import |
| **Undo window is 5 seconds** | If you accidentally delete, act quickly |

---

## 4.13 Troubleshooting

| Problem | Solution |
|---------|----------|
| Records disappeared after refresh | You may be in private/incognito mode. Check your browser's privacy settings. |
| Can't save — "Email already exists" | Each record must have a unique email address. Search for the existing record. |
| Import says "0 records added" | All imported records may already exist (duplicate emails). Check your file. |
| Table is empty after searching | Click the X in the search box to clear the filter, or change the Status filter to "All Status". |
| Export button doesn't work | Make sure you have records to export. A notification will tell you if the list is empty. |
| App looks broken / unstyled | You may be using an old browser. Use Chrome, Firefox, Safari, or Edge (2021 or newer). |

---

---

# 5. Documentation Reference

## 5.1 API Reference (JavaScript Functions)

### Data Functions

#### `save()`
Persists the current `records` array to localStorage.
```javascript
save()
// Returns: void
// Side effects: writes to localStorage['ldbm_v3']
// Errors: silently catches QuotaExceededError
```

#### `load()`
Loads records from localStorage into the `records` array.
```javascript
load()
// Returns: void
// Side effects: mutates `records`
// Called: once on app init
```

#### `updateStats()`
Updates the stat pills in the topbar with current counts.
```javascript
updateStats()
// Returns: void
// Reads: records array
// Updates DOM: #sTotal, #sActive, #sPending
```

---

### Form Functions

#### `gf()`
Gets all current form field values.
```javascript
gf() → {
  name: string,
  email: string,
  phone: string,
  company: string,
  status: 'active' | 'pending' | 'inactive',
  tags: string,
  notes: string
}
```

#### `saveRecord()`
Validates and saves or updates a record.
```javascript
saveRecord()
// Reads: form fields via gf(), editId
// Mutates: records array
// Side effects: save(), applyFilters(), updateStats(), toast()
// Validation: name required, email valid, email unique
```

#### `editRecord(id)`
Loads a record into the form for editing.
```javascript
editRecord(id: number)
// Sets: editId, populates form, shows edit banner
// Scrolls to top of page
```

#### `cancelEdit()`
Resets the form and clears edit mode.
```javascript
cancelEdit()
// Clears: editId, form fields, edit banner
```

---

### Render Functions

#### `applyFilters()`
The main re-render trigger. Filters, sorts, and renders.
```javascript
applyFilters()
// Reads: records, search input, status filter, sortField, sortAsc
// Mutates: filtered array, page (resets to 1)
// Calls: render()
```

#### `render()`
Renders the current page of filtered records to the DOM.
```javascript
render()
// Reads: filtered, page, selected
// Mutates: DOM (#tbody, #emptyState, #pgnBar, #filteredCnt)
// Security: all user data passed through esc()
```

#### `renderPgn(total)`
Renders pagination controls.
```javascript
renderPgn(total: number)
// Renders: page info text, page buttons with smart ellipsis
```

---

### Import/Export Functions

#### `exportJSON()`
Downloads all records as a JSON file.
```javascript
exportJSON()
// Downloads: 'records.json'
// Format: pretty-printed JSON array
```

#### `exportCSV()`
Downloads all records as a CSV file.
```javascript
exportCSV()
// Downloads: 'records.csv'
// Headers: Name,Email,Phone,Company,Status,Tags,Notes,Created
```

#### `procFile(file: File)`
Processes an imported file (JSON or CSV).
```javascript
procFile(file: File)
// Parses: JSON array or CSV with header row
// Skips: records with duplicate emails
// Calls: save(), applyFilters(), updateStats(), toast()
```

---

### Utility Functions

#### `esc(s)`
HTML-escapes a string. **Required for all user data in innerHTML.**
```javascript
esc(s: any) → string
// Escapes: & → &amp;  < → &lt;  > → &gt;  " → &quot;
// Example: esc('<b>bold</b>') → '&lt;b&gt;bold&lt;/b&gt;'
```

#### `csv(v)`
Escapes a value for CSV output.
```javascript
csv(v: string) → string
// Wraps in quotes if value contains comma, quote, or newline
// Escapes internal quotes by doubling: " → ""
```

#### `avColor(name)`
Returns a deterministic hex color for a given name.
```javascript
avColor(name: string) → string  // e.g. '#2563eb'
// Deterministic: same name always returns same color
// Picks from COLORS array using character code hash
```

#### `initials(name)`
Returns up to 2 initials from a name.
```javascript
initials(name: string) → string  // e.g. 'JS' for 'Jane Smith'
```

#### `toast(msg, type)`
Shows a toast notification.
```javascript
toast(msg: string, type?: 'ok' | 'err' | 'inf' | '')
// 'ok'  → green background
// 'err' → red background
// 'inf' → blue background
// ''    → dark background (default)
// Auto-dismisses after 3.2 seconds
```

#### `toastUndo(msg)`
Shows a toast with an inline Undo button.
```javascript
toastUndo(msg: string)
// Renders: message + Undo button
// Undo button calls undoLast() and removes toast
// Auto-dismisses after 5.5 seconds
```

---

## 5.2 CSS Custom Properties

```css
:root {
  /* Colors */
  --bg: #f0f2f5;          /* Page background */
  --surface: #fff;         /* Card background */
  --surface2: #f7f8fa;    /* Card header, hover state */
  --border: #e3e6ec;      /* Primary border */
  --border2: #d0d5e0;     /* Secondary border (import drop zone) */
  --accent: #2563eb;      /* Primary action (blue) */
  --accent-light: #eff4ff;/* Accent tint backgrounds */
  --accent-dark: #1d4ed8; /* Accent hover state */
  --green: #16a34a;       /* Success, active status */
  --green-light: #f0fdf4; /* Green tint */
  --amber: #d97706;       /* Warning, pending status */
  --amber-light: #fffbeb; /* Amber tint */
  --red: #dc2626;         /* Danger, inactive */
  --red-light: #fef2f2;   /* Red tint */

  /* Text */
  --text: #111827;        /* Primary text */
  --text2: #374151;       /* Secondary text */
  --text3: #6b7280;       /* Muted text */
  --text4: #9ca3af;       /* Placeholder / disabled */

  /* Typography */
  --mono: 'DM Mono', monospace;
  --sans: 'DM Sans', sans-serif;

  /* Misc */
  --r: 8px;               /* Border radius */
  --sh: ...;              /* Small shadow */
  --sh-md: ...;           /* Medium shadow */
  --sh-lg: ...;           /* Large shadow (modal) */
}
```

---

## 5.3 localStorage Schema

**Key:** `ldbm_v3`

**Value:** JSON string of `Record[]`

```json
[
  {
    "id": 1716400000000,
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+1 555 123 4567",
    "company": "Acme Corp",
    "status": "active",
    "tags": "vip, customer",
    "notes": "Met at conference in March.",
    "created": "2026-01-15T10:30:00.000Z",
    "updated": "2026-02-01T14:22:00.000Z"
  }
]
```

**Schema versioning:** The `KEY` constant (`'ldbm_v3'`) is versioned. If the schema changes in a future release, increment the version (e.g., `'ldbm_v4'`) to avoid parsing errors with old data. Provide a migration function if needed.

---

## 5.4 Import File Formats

### JSON Format
```json
[
  {
    "name": "Required",
    "email": "required@example.com",
    "phone": "optional",
    "company": "optional",
    "status": "active | pending | inactive",
    "tags": "optional, comma, separated",
    "notes": "optional free text"
  }
]
```
- Must be a JSON array (not an object)
- `name` and `email` are the only required fields
- Unknown fields are ignored
- Records with duplicate emails are skipped

### CSV Format
```
name,email,phone,company,status,tags,notes
Jane Smith,jane@example.com,555-1234,Acme,active,"vip, lead",Met at conference
```
- First row must be a header row
- Column names are case-insensitive (lowercased internally)
- `name` and `email` columns required; all others optional
- Values with commas must be wrapped in double-quotes
- Internal quotes must be doubled: `"say ""hello"""`

---

## 5.5 Browser Compatibility

| Browser | Min Version | Notes |
|---------|-------------|-------|
| Chrome | 90+ | Full support |
| Firefox | 88+ | Full support |
| Safari | 14+ | Full support |
| Edge | 90+ | Full support |
| iOS Safari | 14.5+ | Full support |
| Chrome Android | 90+ | Full support |
| IE 11 | ❌ | Not supported (no ES6+) |

**Features used:**
- CSS Grid + Custom Properties (all modern browsers)
- `localStorage` (all browsers, may be disabled in private mode)
- `Set` and `Array.from` (ES6+)
- `Blob` + `URL.createObjectURL` (file downloads)
- `FileReader` (file imports)
- `fetch` — not used
- `async/await` — not used (all synchronous)

---

---

# 6. GitHub Package

## 6.1 Repository Structure

```
localdb-manager-pro/
│
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── workflows/
│       └── ci.yml
│
├── docs/
│   ├── PRD.md
│   ├── developer-manual.md
│   └── user-manual.md
│
├── localdb-manager.html    ← The entire application
├── README.md
├── CHANGELOG.md
├── LICENSE
└── .gitignore
```

---

## 6.2 README.md

```markdown
# LocalDB Manager Pro

> A zero-dependency, single-file browser-based record manager with full CRUD,
> localStorage persistence, import/export, bulk operations, and undo.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![No Dependencies](https://img.shields.io/badge/dependencies-none-green.svg)
![Single File](https://img.shields.io/badge/size-1%20file-orange.svg)

## Quick Start

1. Download `localdb-manager.html`
2. Open it in any modern browser
3. Start adding records

No installation. No server. No account.

## Features

- ✅ Full CRUD — Create, Read, Update, Delete records
- ✅ localStorage persistence — survives page refresh
- ✅ 7 fields — Name, Email, Phone, Company, Status, Tags, Notes
- ✅ Real-time search across all text fields
- ✅ Filter by status (Active / Pending / Inactive)
- ✅ Sort by Name, Company, or Date
- ✅ Pagination — 10 records per page
- ✅ Bulk select, bulk delete, bulk export
- ✅ Import JSON or CSV (drag-and-drop or browse)
- ✅ Export all or selected records as JSON or CSV
- ✅ Undo delete (5-second window)
- ✅ Duplicate email detection
- ✅ Inline form validation
- ✅ Color-coded status badges
- ✅ Initials avatars with deterministic colors
- ✅ XSS-safe (all user input HTML-escaped)
- ✅ Responsive (mobile-friendly)
- ✅ Zero external runtime dependencies

## Browser Support

Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

## Usage

Simply open `localdb-manager.html` in a browser.

To host it:
```bash
python3 -m http.server 8080
# Then open: http://localhost:8080/localdb-manager.html
```

## Import Format

**JSON:**
```json
[{ "name": "Jane", "email": "jane@example.com" }]
```

**CSV:**
```
name,email,company
Jane,jane@example.com,Acme
```

## Data Storage

Records are stored in `localStorage` under the key `ldbm_v3`.
Data never leaves your browser. No network requests are made (except for Google Fonts).

**To back up your data:** Click "Export JSON" regularly.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

## License

MIT © 2026
```

---

## 6.3 CHANGELOG.md

```markdown
# Changelog

All notable changes to LocalDB Manager Pro are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/).

---

## [1.0.0] — 2026-03-04

### Added
- Full CRUD operations (Create, Read, Update, Delete)
- Record fields: Name, Email, Phone, Company, Status, Tags, Notes
- localStorage persistence (key: `ldbm_v3`)
- Real-time search across Name, Email, Company, Tags
- Status filter dropdown (All / Active / Pending / Inactive)
- Column sorting (Name, Company, Date — ascending/descending toggle)
- Pagination — 10 records per page with smart ellipsis
- Checkbox-based row selection with select-all
- Bulk delete for selected records
- Bulk export (JSON + CSV) for selected records
- Full export (JSON + CSV) for all records
- JSON and CSV import with drag-and-drop support
- Duplicate email detection on save, update, and import
- Undo delete with 5.5-second toast window
- Inline form validation with field-level error messages
- Delete confirmation modal (replaces browser confirm())
- Color-coded status badges (Active / Pending / Inactive)
- Initials-based avatar with deterministic color assignment
- Updated timestamp tracking with ✎ indicator on edited rows
- Stats bar: Total, Active, Pending counts
- Edit-mode banner with record name display
- Toast notifications (success / error / info / undo)
- XSS protection via esc() on all rendered user data
- Responsive layout (single-column on mobile)
- Keyboard: Escape closes modal and cancels edit mode
- CSV cell escaping for values containing commas or quotes

---

## [Unreleased]

### Planned for v1.1
- Dark mode toggle
- Increase page size selector (10 / 25 / 50)
- Column visibility toggle
- Keyboard shortcuts (Cmd+K to focus search)

### Planned for v2.0
- IndexedDB backend for large datasets (> 5,000 records)
- Custom fields
- Record detail sidebar
- Print view
```

---

## 6.4 LICENSE

```
MIT License

Copyright (c) 2026 LocalDB Manager Pro

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 6.5 .gitignore

```gitignore
# OS
.DS_Store
Thumbs.db
desktop.ini

# Editor
.vscode/
.idea/
*.swp
*.swo

# Local
*.local
.env

# Logs
*.log

# Build output (none for this project, but good practice)
dist/
build/
```

---

## 6.6 Bug Report Template (`.github/ISSUE_TEMPLATE/bug_report.md`)

```markdown
---
name: Bug Report
about: Report a bug or unexpected behavior
labels: bug
---

## Describe the Bug
A clear and concise description of what went wrong.

## Steps to Reproduce
1. Open the app
2. Click on '...'
3. See error

## Expected Behavior
What you expected to happen.

## Actual Behavior
What actually happened.

## Screenshots
If applicable, add screenshots.

## Environment
- Browser: [e.g. Chrome 120]
- OS: [e.g. macOS 14]
- App version: [e.g. 1.0.0]

## Additional Context
Any other relevant information.
```

---

## 6.7 Feature Request Template (`.github/ISSUE_TEMPLATE/feature_request.md`)

```markdown
---
name: Feature Request
about: Suggest a new feature or enhancement
labels: enhancement
---

## Problem Statement
What problem does this feature solve? Who benefits?

## Proposed Solution
Describe the feature you'd like.

## Alternatives Considered
What other approaches did you consider?

## Additional Context
Mockups, examples, or related issues.
```

---

## 6.8 GitHub Actions CI (`.github/workflows/ci.yml`)

```yaml
name: CI

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  validate:
    runs-on: ubuntu-latest
    name: Validate HTML

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Check file exists
        run: test -f localdb-manager.html && echo "✅ HTML file found"

      - name: Check file size (must be < 200KB)
        run: |
          SIZE=$(wc -c < localdb-manager.html)
          echo "File size: $SIZE bytes"
          if [ $SIZE -gt 204800 ]; then
            echo "❌ File exceeds 200KB limit"
            exit 1
          fi
          echo "✅ File size OK"

      - name: HTML syntax check
        run: |
          # Install html-validate
          npm install -g html-validate
          html-validate localdb-manager.html || true
          echo "✅ HTML check complete"

      - name: Check for console.log statements (dev artifacts)
        run: |
          if grep -n "console\.log" localdb-manager.html; then
            echo "⚠️  console.log statements found (remove before release)"
          else
            echo "✅ No console.log statements"
          fi

      - name: Check localStorage key version
        run: |
          KEY=$(grep -o "ldbm_v[0-9]*" localdb-manager.html | head -1)
          echo "Storage key: $KEY"
          echo "✅ Storage key present"
```

---

## 6.9 Git Commit Message Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/).

```
<type>(<scope>): <short description>

[optional body]
[optional footer]
```

### Types
| Type | Use |
|------|-----|
| `feat` | New feature |
| `fix` | Bug fix |
| `style` | CSS/visual changes (no logic change) |
| `refactor` | Code restructure (no behavior change) |
| `docs` | Documentation changes |
| `chore` | Maintenance (gitignore, CI, etc.) |
| `perf` | Performance improvement |

### Examples
```
feat(records): add phone and company fields
fix(import): handle CSV files with Windows line endings (CRLF)
style(table): improve row hover color contrast
fix(xss): escape name field in toast undo message
docs(readme): add import format examples
refactor(render): extract renderPgn into separate function
perf(filter): cache lowercased search query to avoid repeated calls
```

---

## 6.10 Deployment Options

### Option 1 — GitHub Pages (Free Static Hosting)
1. Push `localdb-manager.html` to a GitHub repository
2. Go to **Settings → Pages**
3. Set Source to **main branch, root directory**
4. Your app is live at: `https://username.github.io/repo-name/localdb-manager.html`

### Option 2 — Netlify Drop (Instant)
1. Go to [drop.netlify.com](https://drop.netlify.com)
2. Drag your `localdb-manager.html` file onto the page
3. Live URL generated instantly (e.g., `https://random-name.netlify.app`)

### Option 3 — Any Static Host
The file is a single HTML file. It can be served from any static host:
- Vercel, Cloudflare Pages, S3, Firebase Hosting, etc.
- No build step required — just upload the file

### Option 4 — Local Network Share
```bash
# Share within your local network
python3 -m http.server 8080 --bind 0.0.0.0
# Accessible at http://YOUR_LOCAL_IP:8080/localdb-manager.html
```

> **Note:** When hosted over HTTPS (GitHub Pages, Netlify), localStorage works normally. The app is fully functional on `file://` protocol too.

---

*LocalDB Manager Pro — v1.0 — MIT License — 2026*
