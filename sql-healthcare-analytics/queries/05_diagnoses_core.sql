-- DIAGNOSES Core (D-1 through D-5) | SQL Healthcare Analytics v2.0

-- D-1: Diabetic Cohort (FIXED: window in CTE, DISTINCT outside)
WITH diabetic_enc AS (
  SELECT e.patient_id,
    COUNT(d.diagnosis_id) OVER (PARTITION BY e.patient_id) AS total_enc,
    MIN(e.encounter_date) OVER (PARTITION BY e.patient_id) AS first_dx_date
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  WHERE d.icd10_code LIKE 'E11%'
)
SELECT DISTINCT patient_id, total_enc, first_dx_date
FROM diabetic_enc ORDER BY total_enc DESC;

-- D-2: Comorbidity Pairs (FIXED: inpatient only — no outpatient convenience coding)
SELECT a.icd10_code AS dx_a, b.icd10_code AS dx_b,
  COUNT(DISTINCT a.encounter_id) AS co_occur
FROM diagnoses a JOIN diagnoses b
  ON a.encounter_id = b.encounter_id AND a.icd10_code < b.icd10_code
JOIN encounters e ON e.encounter_id = a.encounter_id AND e.encounter_type = 'inpatient'
GROUP BY dx_a, dx_b HAVING COUNT(DISTINCT a.encounter_id) >= 5
ORDER BY co_occur DESC LIMIT 10;

-- D-3: Disease Burden Top-20
SELECT icd10_code, dx_description,
  COUNT(*) AS encounter_count,
  COUNT(DISTINCT e.patient_id) AS unique_patients,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS pct
FROM diagnoses d JOIN encounters e USING (encounter_id)
WHERE dx_type = 'primary'
GROUP BY icd10_code, dx_description
ORDER BY encounter_count DESC LIMIT 20;

-- D-4: Chronic Condition Tiers
WITH cx AS (
  SELECT e.patient_id, COUNT(DISTINCT LEFT(d.icd10_code,3)) AS cond_count
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  GROUP BY e.patient_id
)
SELECT patient_id, cond_count,
  CASE WHEN cond_count >= 5 THEN 'complex'
       WHEN cond_count >= 3 THEN 'multi-chronic'
       ELSE 'standard' END AS risk_tier
FROM cx ORDER BY cond_count DESC;

-- D-5: ICD Chapter YoY (FIXED: aggregate in CTE, LAG outside — no runtime crash)
WITH chapter_agg AS (
  SELECT LEFT(d.icd10_code, 1) AS chapter,
    EXTRACT(YEAR FROM e.encounter_date) AS yr,
    COUNT(*) AS dx_count
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  GROUP BY chapter, yr
)
SELECT chapter, yr, dx_count,
  dx_count - LAG(dx_count) OVER (PARTITION BY chapter ORDER BY yr) AS yoy_change
FROM chapter_agg ORDER BY chapter, yr;
