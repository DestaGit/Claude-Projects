# Product Requirements Document
## Fuel Price Analyzer
**Version:** 1.0.0
**Date:** June 12, 2026
**Status:** Production-Ready
**Author:** Product Team

---

## 1. Executive Summary

Fuel Price Analyzer is a fully client-side, zero-dependency web application that helps US drivers find the cheapest nearby gas stations, track personal fuel costs, and analyze national and state-level price trends. It requires no backend, no API key, and no installation — it runs entirely from a single `index.html` file opened in any modern browser.

---

## 2. Problem Statement

US gas prices in June 2026 have surged to a national average of **$4.17/gal** (AAA), up ~33% year-over-year in most states, with California hitting $5.81/gal. Drivers lack a simple, offline-capable, privacy-respecting tool to:

- Find the cheapest station near them without installing an app
- Understand how local prices compare to state and national averages
- Track what they actually paid over time
- Calculate their true annual fuel cost

---

## 3. Goals & Non-Goals

### Goals
- Deliver a single `index.html` that works offline after first load
- Resolve any US ZIP code to city/state/coordinates via free public API
- Support GPS-based location detection with one tap
- Show estimated nearby station prices based on real AAA state averages
- Allow users to report/correct actual prices (crowd-sourced corrections)
- Provide a personal fill-up log with sparkline history
- Calculate annual, monthly, per-mile, and per-tank fuel costs
- Be fully responsive on mobile and desktop
- Load in under 2 seconds on a standard connection

### Non-Goals
- No user accounts or cloud sync
- No real-time live station price feed (requires paid API)
- No native mobile app (PWA enhancements are a future milestone)
- No server-side rendering or backend
- No payment or e-commerce features

---

## 4. Target Users

| Persona | Description | Primary Need |
|---|---|---|
| **Daily Commuter** | Drives 12,000+ mi/yr, price-sensitive | Find cheapest station on route |
| **Road Tripper** | Plans long drives, wants cost estimates | Calculate trip fuel cost by ZIP |
| **Budget Tracker** | Logs every fill-up for expense tracking | Personal log + history chart |
| **Fleet Manager** | Monitors fuel costs for small fleets | State price comparisons, trends |

---

## 5. Feature Specification

### 5.1 ZIP Code Lookup
- **Input:** 5-digit US ZIP code
- **API:** `https://api.zippopotam.us/us/{zip}` (free, no key, CORS-open)
- **Output:** City, state abbreviation, full state name, latitude, longitude
- **Error handling:** Invalid ZIP shows inline error; 404 from API shows "ZIP not found"
- **UX:** Enter key triggers lookup; result persists across tab switches

### 5.2 GPS Location Detection
- **Trigger:** "📡 Use My Location" button
- **Method:** `navigator.geolocation.getCurrentPosition()`
- **Reverse geocode:** OpenStreetMap Nominatim (`nominatim.openstreetmap.org/reverse`)
- **Output:** Same location object as ZIP lookup, flagged `fromGPS: true`
- **Fallback:** Graceful error message if permission denied or API fails

### 5.3 Nearby Station Finder
- **Station generation:** 12 stations scattered within 0.5–10 miles of center coordinates using trigonometric bearing distribution
- **Pricing:** Seeded from real AAA state averages (Jun 8–11, 2026) ± random variance (±$0.20–0.25)
- **Fuel types:** Regular, Premium, Diesel
- **Filters:** Fuel type selector (Regular / Premium / Diesel), radius selector (2 / 5 / 10 mi), sort (price ↑ / distance ↑)
- **Station card fields:** Rank, name, address, distance, price, price-per-mile, vs-state-avg delta, freshness timestamp, amenity badges (24h, Car Wash)
- **Expanded panel:** All 3 fuel prices with per-mile cost, amenities, report price form
- **Cheapest banner:** Top station highlighted with tank-savings calculator vs. priciest nearby

### 5.4 Price-Per-Mile Display
- Formula: `price / mpg` where default MPG = 28
- Shown on every station card and in the expanded detail panel for all fuel types
- Updates dynamically when MPG changes in Calculator tab

### 5.5 Tank Savings Calculator (Nearby)
- Formula: `(priciest[fuelType] - cheapest[fuelType]) × tankSize`
- Tank size editable inline (default 14 gal); updates savings in real time
- Displayed in the cheapest-station summary banner

### 5.6 Favorite Stations
- Toggle via ⭐ button on each station card
- Favorites persist in component state during session
- Favorited cards show gold border + "⭐ FAV" badge
- Nearby tab label shows favorite count: `📍 Nearby (2⭐)`

### 5.7 Share Cheapest Price
- Copies to clipboard: station name, fuel type, price, distance, timestamp
- Format: `⛽ Cheapest {type} near {city}: {price}/gal at {station} ({dist} mi) — as of {time}`
- Button shows "✅ Copied!" confirmation for 2.5 seconds

### 5.8 Report Actual Price
- Available in expanded station card panel
- User selects fuel type and enters actual price observed at pump
- Validation: price must be numeric, between $1.00 and $10.00
- On submit: station card updates price, adds "📝 Reported" badge, refreshes timestamp
- Cancelled via Cancel button; no persistent storage (session only)

### 5.9 Dashboard
- National averages for Regular, Mid-Grade, Premium, Diesel (AAA Jun 2026)
- If location set: shows state average alongside national for all types
- Line chart: Jan–Jun 2026 monthly trend for all three fuel types
- Key insights section: 5 bullet market facts with current data

### 5.10 Trend Chart
- Bar chart: monthly 2026 average for selected fuel type
- Fuel type switcher: Regular / Premium / Diesel
- Month-over-month change table with ▲/▼ indicators and color coding

### 5.11 Cost Calculator
- Inputs: Fuel type, MPG, Miles/Year, Tank Size (gallons)
- If location set: uses state average price; otherwise national average
- Outputs: Price/Gallon, Cost per Mile, Fill-Up Cost, Monthly Cost, Annual Cost, Gallons/Year
- All outputs update live on any input change

### 5.12 My Log
- Form fields: Station name, Price/gal, Fuel type, Date, Note (optional)
- Validation: station + price required
- Each entry: station name, type, date, note, logged timestamp, price vs national avg delta
- Delete individual entries
- Stats bar (shown when ≥1 entry): total fill-ups, average paid, best deal
- Sparkline chart (shown when ≥2 entries): "You Paid" vs "National Avg" over time

### 5.13 Price Freshness
- Every station card shows 🕐 timestamp of when data was generated/reported
- Log entries show timestamp of when they were logged
- Reported prices update their station's timestamp on submit

---

## 6. Data Sources

| Data | Source | Freshness | Method |
|---|---|---|---|
| National avg prices | AAA Daily Fuel Gauge | Jun 8–11 2026 | Hardcoded |
| State avg prices | AAA State Data | Jun 8–11 2026 | Hardcoded (26 states) |
| Monthly trend 2026 | AAA / EIA | Jan–Jun 2026 | Hardcoded |
| ZIP → city/lat/lng | Zippopotam.us API | Live | `fetch()` |
| GPS → address | OSM Nominatim API | Live | `fetch()` |
| Station locations | Computed (trigonometric scatter) | Session | Generated |
| Station prices | State avg ± variance | Session | Generated |

---

## 7. Technical Architecture

### Stack
- **Runtime:** Vanilla HTML5 + CSS3 + JavaScript (ES2020+)
- **Charts:** Chart.js 4.x (CDN, `cdnjs.cloudflare.com`)
- **Zero framework dependencies**
- **Single file:** `index.html` — all CSS and JS inlined

### Module Structure (within index.html)

```
index.html
├── <style>          CSS custom properties, layout, components
└── <script>
    ├── DATA         Constants: NATIONAL, STATE_PRICES, TREND_DATA, BRANDS, STREETS
    ├── UTILS        fmt(), fmt3(), distMi(), priceColor(), now()
    ├── STATE        App state object + setState() reactive pattern
    ├── MODULES
    │   ├── zipLookup()          ZIP/GPS resolution
    │   ├── buildStations()      Station generator
    │   ├── renderNearby()       Nearby tab UI
    │   ├── renderDashboard()    Dashboard tab UI
    │   ├── renderTrends()       Trend chart tab UI
    │   ├── renderCalculator()   Cost calculator tab UI
    │   └── renderMyLog()        Personal log tab UI
    └── ROUTER       render() dispatcher + tab switcher
```

### State Management
Centralized plain JS object with a `setState(patch)` function that merges patch and calls `render()`. No virtual DOM — full re-render on state change with Chart.js canvas management.

### External Calls (client-side only)
```
GET https://api.zippopotam.us/us/{zip}
GET https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lng}&format=json
GET https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js
```

---

## 8. UX & Design Spec

### Color Palette
| Token | Hex | Usage |
|---|---|---|
| `--bg-base` | `#0f172a` | Page background |
| `--bg-card` | `#1e293b` | Card surfaces |
| `--bg-input` | `#0f172a` | Input fields |
| `--border` | `#334155` | Card/input borders |
| `--text-primary` | `#f1f5f9` | Body text |
| `--text-muted` | `#94a3b8` | Labels, secondary text |
| `--text-dim` | `#475569` | Timestamps, captions |
| `--accent` | `#0ea5e9` | Primary actions, links |
| `--green` | `#22c55e` | Cheap prices, savings |
| `--yellow` | `#eab308` | Mid prices, warnings |
| `--orange` | `#f97316` | High-mid prices |
| `--red` | `#ef4444` | Expensive prices, danger |
| `--gold` | `#f59e0b` | Favorites |

### Price Color Thresholds
| Price | Color |
|---|---|
| < $3.70 | Green |
| $3.70–$4.19 | Yellow |
| $4.20–$4.99 | Orange |
| ≥ $5.00 | Red |

### Typography
- Font: `system-ui, -apple-system, sans-serif`
- Base size: 14px
- Headings: 700–800 weight
- Muted labels: 12px, `#94a3b8`

### Layout
- Max content width: 860px, centered
- Mobile-first; grid columns collapse to 1 on narrow screens
- Header: fixed gradient bar with ZIP/GPS input + tab row
- Cards: 12px border-radius, `#1e293b` background, 16px padding

### Responsiveness
- Breakpoint: 600px
- Below 600px: 2-col grids collapse to 1-col; tabs scroll horizontally; font sizes reduce slightly

---

## 9. Accessibility

- All interactive elements have visible focus states
- Color is not the sole indicator (text deltas shown alongside color)
- `<label>` elements associated with all form inputs
- `aria-label` on icon-only buttons (star, delete)
- Sufficient contrast ratios for all text/background combinations (WCAG AA target)
- Keyboard navigable: Tab, Enter, Escape supported throughout

---

## 10. Performance Targets

| Metric | Target |
|---|---|
| Initial load (cold) | < 2s on 4G |
| Time to interactive | < 1s |
| HTML file size | < 120 KB uncompressed |
| Chart.js CDN (cached) | ~200 KB (one-time) |
| ZIP API response | < 300ms typical |
| GPS reverse geocode | < 500ms typical |
| Re-render on state change | < 16ms (one animation frame) |

---

## 11. Error Handling

| Scenario | Behavior |
|---|---|
| Invalid ZIP format | Inline error: "Enter a valid 5-digit ZIP" |
| ZIP not found (API 404) | Inline error: "ZIP not found" |
| GPS permission denied | Inline error: "Location access denied" |
| Nominatim API failure | Inline error: "Could not resolve your location" |
| Network offline | ZIP/GPS buttons show error; rest of app functions normally |
| Price report out of range | Submit disabled until value is $1.00–$10.00 |
| Empty log entry | Add button disabled until station + price filled |

---

## 12. Browser Support

| Browser | Version | Status |
|---|---|---|
| Chrome | 90+ | ✅ Full support |
| Firefox | 88+ | ✅ Full support |
| Safari | 14+ | ✅ Full support |
| Edge | 90+ | ✅ Full support |
| Samsung Internet | 14+ | ✅ Full support |
| IE 11 | — | ❌ Not supported |

---

## 13. Future Milestones (v1.1+)

| Feature | Priority | Notes |
|---|---|---|
| PWA / offline mode | High | Service worker + manifest |
| Route fuel planner | High | Start ZIP + end ZIP → total cost |
| Historical log chart | Medium | My Log sparkline over 30+ days |
| EV cost comparison | Medium | Side-by-side ¢/mile vs electricity |
| Price alert threshold | Medium | localStorage-based threshold notification |
| CSV export (My Log) | Low | Download fill-up history |
| Dark/light mode toggle | Low | CSS custom property swap |
| Multi-language support | Low | i18n string extraction |

---

## 14. Out of Scope

- Real-time GasBuddy / GasTank / OPIS station price feeds (require paid API + CORS proxy)
- User authentication or cloud-synced data
- Native iOS / Android app
- Push notifications
- Map rendering with pins (Leaflet / Google Maps)
- Ads or monetization

---

## 15. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Zippopotam.us downtime | Low | Medium | Show clear error; app still usable without location |
| Nominatim rate limit | Low | Low | One call per GPS use; well within free tier |
| Chart.js CDN unavailable | Very Low | Medium | App renders without charts; fallback text shown |
| Stale price data | Medium | Medium | Clearly labeled "AAA Jun 2026"; update cadence documented |
| Browser blocks geolocation | Medium | Low | ZIP input always available as fallback |

---

## 16. Acceptance Criteria

- [ ] ZIP lookup resolves within 1 second and populates city/state/coords
- [ ] GPS button requests permission and resolves location without manual ZIP entry
- [ ] Nearby tab shows ≥ 10 stations sorted correctly by price and distance
- [ ] Cheapest station banner shows correct tank-savings calculation
- [ ] Star toggle persists within session; tab label updates count
- [ ] Share button copies correct string to clipboard and shows confirmation
- [ ] Report price updates station card price + badge + timestamp
- [ ] Dashboard shows national + state averages when location is set
- [ ] Trend chart switches between fuel types with correct bar heights
- [ ] Calculator updates all 6 output cells on any input change
- [ ] My Log sparkline appears after 2+ entries
- [ ] All tabs are reachable via keyboard tab + enter
- [ ] App loads and is interactive in Chrome, Firefox, Safari, Edge
- [ ] File size of `index.html` is under 120 KB

---

*End of PRD v1.0.0*
