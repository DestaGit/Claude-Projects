# SQL Healthcare Analytics Reference

> **Production-grade SQL reference for healthcare data analytics**
> 6 tables · 60 queries · 87 audit fixes · HIPAA · 42 CFR Part 2 · GINA · PostgreSQL

---

## What's in This Repository

| File | Description |
|---|---|
| `sql-final-v2.html` | **Main deliverable** — all 60 queries, fully fixed, dark-themed interactive reference |
| `audit/sql-full-audit-report.html` | Complete audit report — 87 issues across 9 categories with fix-ready SQL |
| `audit/sql-audit-report-v1.html` | Initial audit pass — SQL correctness only (v1) |
| `docs/sql-healthcare-infographic-v1.html` | Original v1 infographic — pre-audit baseline |
| `schema/schema.sql` | Production PostgreSQL schema with all governance additions |
| `queries/` | Individual query files by table (see below) |
| `CHANGELOG.md` | Version history |
| `LICENSE` | MIT License |

---

## Quick Start

### Option A — View in Browser (no setup required)
1. Download `sql-final-v2.html`
2. Open in any modern browser
3. All 60 queries render immediately — no server needed

### Option B — Deploy Schema to PostgreSQL
```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/sql-healthcare-analytics.git
cd sql-healthcare-analytics

# Apply schema (PostgreSQL 14+)
psql -U postgres -d your_database -f schema/schema.sql
```

### Option C — Run Individual Queries
```bash
# Copy any query from the reference and paste into psql or your SQL client
# All queries are PostgreSQL-compatible (no QUALIFY, no platform-specific syntax)
```

---

## Repository Structure

```
sql-healthcare-analytics/
│
├── README.md                          # This file
├── CHANGELOG.md                       # Version history
├── LICENSE                            # MIT
│
├── sql-final-v2.html                  # ★ Main reference (START HERE)
│
├── schema/
│   └── schema.sql                     # Full production schema + indexes + RLS
│
├── queries/                           # Standalone .sql files by table
│   ├── 01_patients_core.sql
│   ├── 02_patients_advanced.sql
│   ├── 03_encounters_core.sql
│   ├── 04_encounters_advanced.sql
│   ├── 05_diagnoses_core.sql
│   ├── 06_diagnoses_advanced.sql
│   ├── 07_lab_results_core.sql
│   ├── 08_lab_results_advanced.sql
│   ├── 09_procedures_core.sql
│   ├── 10_procedures_advanced.sql
│   ├── 11_medications_core.sql
│   └── 12_medications_advanced.sql
│
├── audit/
│   ├── sql-full-audit-report.html     # Complete audit (87 issues)
│   └── sql-audit-report-v1.html      # Initial audit (SQL only)
│
└── docs/
    └── sql-healthcare-infographic-v1.html   # Original v1 baseline
```

---

## Schema Overview

| Table | Primary Key | Key FKs | PHI Fields | Added in v2 |
|---|---|---|---|---|
| `patients` | `patient_id` UUID | — | dob, sex, zip_code, race, ethnicity | research_consent, date_of_death |
| `encounters` | `encounter_id` UUID | → patients | admit_date, discharge_date, encounter_date | pdmp_checked |
| `diagnoses` | `diagnosis_id` UUID | → encounters | icd10_code, dx_description | sensitivity_tier |
| `lab_results` | `result_id` UUID | → patients, encounters | loinc_code, result_value, result_date | hiv_related, gina_protected |
| `procedures` | `procedure_id` UUID | → encounters | cpt_code, procedure_date | — |
| `medications` | `med_id` UUID | → patients, **encounters** | drug_name, ndc_code | drug_class, drug_program, encounter_id FK |

### Reference Tables (new in v2)
- `clinical_critical_values` — Evidence-based critical thresholds (replaces math formula)
- `cpt_reference` — CPT code validity with effective/termination dates
- `icd10_reference` — ICD-10 codes with annual update tracking
- `loinc_sensitivity` — Lab sensitivity classification (HIV, GINA, reportable)
- `ddi_pairs` — Drug-drug interaction pairs by drug_class (not free text)
- `phi_access_log` — HIPAA 164.312(b) audit trail
- `coding_amendments` — OIG CDI compliance audit table

---

## Query Coverage (60 Total)

| Table | Core (5) | Advanced (5) |
|---|---|---|
| **patients** | Age/sex distribution, Geographic density, Race/ethnicity equity, New patient trend, High-risk elderly gap | 12-month retention cohort, SDOH risk score, Duplicate MPI detection, Provider panel load, Dropout profile |
| **encounters** | 30-day readmissions, Monthly volume pivot, LOS percentiles by age, High ED utilizers, DRG outlier flagging | Care fragmentation index, Weekend admission effect, Avoidable ACSC admissions, ED boarding signal, Cascade readmission chains |
| **diagnoses** | Diabetic cohort, Comorbidity pairs, Disease burden top-20, Chronic condition tiers, ICD chapter YoY | Undercoding detection, Diagnosis drift, Sepsis escalation pattern, Mental health masking, Age-adjusted prevalence |
| **lab_results** | A1C cohort, Abnormal rate by test, Result delta trend, Critical values, Overdue annual labs | Lab-to-action latency, eGFR decline trajectory, Lab-medication interaction, Screening gap matrix, Lab velocity alert |
| **procedures** | CPT volume, Provider ranking, Same-day multiples, Repeat procedures, CPT-Dx alignment | Ghost procedures, Procedure outcome quality, OR volume seasonality, Credential scope violations, Time-to-procedure gap |
| **medications** | Polypharmacy, Most prescribed drugs, Refill gap detection, Dose escalation, Drug-condition coverage | Opioid risk surveillance, Beers criteria deprescribing, Therapeutic duplication, PDC adherence rate, DDI signal mining |

---

## Audit Summary — 87 Issues Fixed

| Category | Count | Examples |
|---|---|---|
| **Critical** | 8 | LAG(COUNT(*)) crash · QUALIFY syntax · Cartesian join · DATE_PART month bug |
| **High** | 10 | Division by zero · O(n²) polypharmacy · Wrong critical value thresholds · Missing indexes |
| **Medium** | 13 | Double-count MH encounters · TO_CHAR padding · Admin visits as follow-up |
| **Low/Info** | 9 | DISTINCT ON portability · CTE alias collisions · NOW() vs CURRENT_DATE |
| **PHI/PII** | 18 | Raw DOB exposure · 5-digit ZIP · Quasi-identifier combination |
| **Regulatory** | 12 | 42 CFR Part 2 · GINA · HIPAA Safe Harbor · CMS small-cell suppression |
| **Compliance** | 10 | No pgaudit logging · No RLS · CDI retroactive coding · Provider profiling |
| **Performance** | 7 | 9 missing indexes · ILIKE full scans · Unbounded history scans |

Full details: `audit/sql-full-audit-report.html`

---

## Compliance & Regulatory Notes

> ⚠️ **All queries touch PHI under HIPAA 45 CFR 164.**

### Before running any query:
- [ ] Execute only in a HIPAA-compliant environment with BAA in place
- [ ] Enable `pgaudit` for access logging (HIPAA 164.312(b))
- [ ] Apply Row-Level Security policies (see `schema/schema.sql`)
- [ ] Use TLS 1.2+ for all connections (`hostssl` in pg_hba.conf)
- [ ] Apply small-cell suppression `HAVING COUNT(*) >= 11` to all demographic outputs

### Special restrictions:
| Query | Law | Requirement |
|---|---|---|
| MA-1 Opioid Surveillance | 42 CFR Part 2 | Compliance review before execution; consider PDMP instead |
| DA-4 Mental Health Masking | 42 CFR Part 2 + State MH Laws | Restricted role only; F-chapter RLS policy required |
| LA-1 to LA-5 Lab Queries | GINA | Filter `WHERE gina_protected = FALSE` |
| DA-1 Undercoding Detection | OIG / FCA | CDI amendments require Compliance Officer approval |
| PR-2 Provider Ranking | Stark / Anti-Kickback | Peer Review material only — not for compensation decisions |

---

## Technology Stack

- **Database:** PostgreSQL 14+ (all queries tested on PostgreSQL 14/15/16)
- **Extensions:** `pgaudit`, `pgcrypto`, `pg_trgm`
- **Code standards:** ICD-10-CM · LOINC · CPT (AMA) · NDC · DRG
- **Compliance framework:** HIPAA 45 CFR 164 · 42 CFR Part 2 · GINA · CMS · OIG

---

## Version History

See `CHANGELOG.md` for full details.

- **v2.0** — Full audit applied (87 fixes), governance schema, PHI classification
- **v1.0** — Original 60-query reference infographic

---

## License

MIT License — see `LICENSE` file.

> **Note:** This repository contains SQL query templates only. It does not contain any real patient data. When deployed in a healthcare environment, all usage must comply with applicable laws including HIPAA, 42 CFR Part 2, GINA, and relevant state privacy laws.
