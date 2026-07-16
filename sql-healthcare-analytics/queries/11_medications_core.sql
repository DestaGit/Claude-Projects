-- MEDICATIONS Core (M-1 through M-5) | SQL Healthcare Analytics v2.0
-- NOTE: drug_name reveals medical conditions — PHI. Use drug_class for DDI/duplication.
-- OPIOID QUERIES: Subject to 42 CFR Part 2 — compliance review required.

-- M-1: Polypharmacy (FIXED: O(n) point-in-time count replaces O(n^2) self-join)
SELECT patient_id,
  COUNT(*) AS active_med_count,
  ARRAY_AGG(drug_name ORDER BY drug_name) AS drug_list
FROM medications
WHERE start_date <= CURRENT_DATE
  AND COALESCE(end_date, CURRENT_DATE) >= CURRENT_DATE
GROUP BY patient_id HAVING COUNT(*) >= 5
ORDER BY active_med_count DESC;

-- M-2: Most Prescribed Drugs (FIXED: 30-day default, not 90)
SELECT drug_name, ndc_code, drug_class,
  COUNT(DISTINCT patient_id) AS patients, COUNT(*) AS prescriptions,
  ROUND(AVG(dose_mg), 1) AS avg_dose_mg,
  ROUND(AVG(COALESCE(end_date, start_date+30) - start_date), 0) AS avg_duration_days
FROM medications GROUP BY drug_name, ndc_code, drug_class
ORDER BY patients DESC LIMIT 20;

-- M-3: Refill Gap Detection (FIXED: QUALIFY not supported in PostgreSQL — use subquery)
SELECT * FROM (
  SELECT patient_id, drug_name, end_date AS rx_end,
    LEAD(start_date) OVER (PARTITION BY patient_id, drug_name ORDER BY start_date) AS next_rx_start,
    LEAD(start_date) OVER (PARTITION BY patient_id, drug_name ORDER BY start_date) - end_date AS gap_days
  FROM medications WHERE end_date IS NOT NULL
) gaps
WHERE gap_days > 7  -- NULL gap_days (last Rx per patient) intentionally excluded
ORDER BY gap_days DESC;

-- M-4: Dose Escalation (FIXED: NULLIF(prior_dose,0) prevents division by zero)
WITH rx_ord AS (
  SELECT patient_id, drug_name, drug_class, start_date, dose_mg,
    LAG(dose_mg) OVER (PARTITION BY patient_id, drug_name ORDER BY start_date) AS prior_dose
  FROM medications WHERE dose_mg > 0
)
SELECT patient_id, drug_name, drug_class, start_date, prior_dose, dose_mg AS new_dose,
  dose_mg - prior_dose AS dose_increase,
  ROUND((dose_mg - prior_dose) * 100.0 / NULLIF(prior_dose, 0), 1) AS pct_increase
FROM rx_ord WHERE prior_dose IS NOT NULL AND dose_mg > prior_dose
ORDER BY pct_increase DESC;

-- M-5: Drug-Condition Coverage (FIXED: ROW_NUMBER portable replaces DISTINCT ON PostgreSQL-only)
WITH current_meds AS (
  SELECT patient_id, drug_name, drug_class, dose_mg FROM medications
  WHERE start_date <= CURRENT_DATE AND COALESCE(end_date, CURRENT_DATE) >= CURRENT_DATE
),
latest_dx AS (
  SELECT e.patient_id, d.icd10_code, d.dx_description,
    ROW_NUMBER() OVER (PARTITION BY e.patient_id, d.icd10_code ORDER BY e.encounter_date DESC) AS rn
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  WHERE d.sensitivity_tier <= 2
)
SELECT cm.patient_id, cm.drug_name, cm.drug_class, cm.dose_mg,
  ld.icd10_code, ld.dx_description,
  COUNT(ld.icd10_code) OVER (PARTITION BY cm.patient_id) AS total_conditions
FROM current_meds cm LEFT JOIN latest_dx ld ON ld.patient_id = cm.patient_id AND ld.rn = 1
ORDER BY cm.patient_id, cm.drug_name;
