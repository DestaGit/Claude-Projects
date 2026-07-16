# Changelog

All notable changes to this project are documented here.

---

## [2.0.0] — Final Version

### Summary
Full audit applied — 87 issues resolved across 8 categories. Schema expanded with governance tables. All 60 queries rebuilt with fix-tags and PHI classification headers.

### Critical Fixes (8)
- **B25 D-5:** LAG(COUNT(*)) crashed PostgreSQL — aggregation moved to CTE, LAG applied to pre-computed column
- **B53 M-3:** QUALIFY clause replaced with subquery wrapper (PostgreSQL-compatible)
- **B56 MA-1:** Cartesian join medications×encounters on patient_id replaced with correct encounter_id FK join
- **B06 PA-1:** DATE_PART('month', AGE()) returned 0–11 component — replaced with EXTRACT(YEAR)*12 + EXTRACT(MONTH) for total months
- **B09 PA-4:** facility_id removed as provider_proxy — replaced with actual provider_id from procedures table
- **B19 EA-4:** Exact date join replaced with BETWEEN date AND date+1 to capture overnight ED boarders
- **B28 DA-3:** DISTINCT ON added to deduplicate multiple diagnosis rows per encounter before self-join (false sepsis chains)
- **B21 D-1:** SELECT DISTINCT with OVER() window functions — computation moved to CTE, DISTINCT applied outside

### High Severity Fixes (10)
- Division by zero: NULLIF added to obs_days (LA-2), prior_dose (M-4), total volume (PRA-4)
- Negative days_dormant: GREATEST(days, 0) applied across P-5 and PA-5
- STDDEV minimum case count: HAVING COUNT(*) >= 30 added to E-5 DRG Outlier
- Clinical critical values: Math formula replaced with clinical_critical_values reference table (L-4)
- Polypharmacy: O(n²) self-join replaced with O(n) point-in-time active medication count (M-1)
- DDI detection: ILIKE drug_name replaced with drug_class column join (MA-5)
- 9 production indexes added to encounters, diagnoses, lab_results, procedures, medications
- PDC 30-day default: COALESCE(end_date, start_date+30) replaces 90-day assumption (MA-4)

### Medium Fixes (13)
- AGE() interval string comparison replaced with explicit DATE_PART (E-3)
- NULL facility_id explicitly counted — not silently excluded by COUNT(DISTINCT) (EA-1)
- Comorbidity pairs restricted to inpatient encounters only (D-2)
- Mental health masking: DISTINCT ON prevents double-counting primary/secondary (DA-4)
- Lab-to-action latency: clinical encounter types only as follow-up (LA-1)
- FIRST_VALUE/LAST_VALUE: result_id tiebreaker added for stable ordering (LA-2, L-3)
- TO_CHAR('Day') wrapped with TRIM() — removes 9-char padding (PRA-3)
- ED incidental coding excluded from formal diagnosis date (PRA-5)
- LEAD() computation de-duplicated in M-3 subquery
- CPT volume and all procedure queries: 12-month date filter added
- PRA-2: Unused patient_id removed from CTE pe
- MA-1: COUNT(*) replaced with COUNT(DISTINCT med_id) and COUNT(DISTINCT facility_id)

### Low / Info Fixes (9)
- DISTINCT ON (PostgreSQL-only) replaced with portable ROW_NUMBER() in M-5
- NOW() TIMESTAMP replaced with CURRENT_DATE for DATE column comparisons (PR-4)
- CTE alias cm renamed to classified_meds (MA-3) to prevent collision with M-5
- CTE alias adm renamed to weekend_adm (EA-2) and inpatient_chain_base (EA-5)
- Ghost procedure WHERE logic clarified — redundant OR conditions documented (PRA-1)
- Drug normalisation: drug_class column noted as brand/generic normalisation point
- rn=1 = most recent (DESC ordering) documented with inline comment (LA-5)
- DISTINCT added to DA-5 age-adjusted prevalence CTE to reduce intermediate memory
- NULL gap_days documented as intentional exclusion (M-3)

### PHI / Regulatory Additions (18 PHI + 12 Regulatory)
- PHI classification headers added to all 60 queries
- Raw DOB removed from all outputs — replaced with DATE_PART('year', AGE(dob))
- Full 5-digit ZIP replaced with LEFT(zip_code, 3) per HIPAA Safe Harbor
- HAVING COUNT(*) >= 11 added to all race/ethnicity/ZIP demographic outputs (CMS small-cell)
- GINA exclusion filters: WHERE hiv_related = FALSE AND gina_protected = FALSE on all lab queries
- 42 CFR Part 2 compliance notice added to MA-1 (opioids) and DA-4 (mental health)
- OIG / CDI compliance notice added to DA-1 (undercoding detection)
- Peer review compliance notice added to PR-2, PRA-4 (provider profiling)
- PDMP integration recommendation added to MA-1
- WHERE date_of_death IS NULL added to all patient queries
- WHERE research_consent = TRUE noted for research analytics use cases

### Schema Additions
- `patients`: research_consent, marketing_consent, date_of_death, date_of_death_src
- `encounters`: pdmp_checked, pdmp_checked_at
- `diagnoses`: sensitivity_tier (1=standard, 2=behavioral, 3=SUD, 4=HIV/STI)
- `lab_results`: hiv_related, gina_protected, requires_report
- `medications`: encounter_id FK, drug_class, rxnorm_cui, drug_program
- New: clinical_critical_values, cpt_reference, icd10_reference, loinc_sensitivity, genetic_loinc_codes, ddi_pairs, phi_access_log, coding_amendments

### Indexes Added (9 new)
- idx_enc_type_patient_date, idx_enc_inpatient (partial), idx_enc_drg (partial)
- idx_dx_icd10_encounter, idx_dx_chapter
- idx_lab_patient_loinc_date, idx_lab_sensitive (partial)
- idx_med_drug_class, idx_med_encounter_id, idx_med_active (partial)
- idx_med_name_trgm (GIN trigram for fallback drug_name search)

### Security Additions
- Row-Level Security (RLS) enabled on patients, encounters, diagnoses, lab_results
- facility_isolation policy — users see only their facility's patients
- dx_sensitivity_policy — F-chapter/HIV codes restricted by role tier
- analytics_no_phi policy — analytics role blocked from patient-level access
- pgaudit configuration documented in schema.sql
- phi_access_log table for application-level audit trail
- SSL enforcement documented (hostssl in pg_hba.conf)

---

## [1.0.0] — Original Release

### Added
- 6-table healthcare analytics schema
- 60 SQL queries (5 core + 5 advanced per table)
- Dark-themed HTML infographic
- Why It Matters and Interpretation for every query
- ICD-10, LOINC, CPT, NDC, DRG coverage
