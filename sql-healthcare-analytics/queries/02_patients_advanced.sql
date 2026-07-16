-- ============================================================
-- PATIENTS — Advanced Queries (PA-1 through PA-5)
-- SQL Healthcare Analytics Reference v2.0
-- ============================================================

-- PA-1: 12-Month Patient Retention Cohort
-- CRITICAL FIX: EXTRACT(YEAR)*12+MONTH = total months (not DATE_PART component 0-11)
WITH cohorts AS (
  SELECT patient_id,
    DATE_TRUNC('month', MIN(encounter_date)) AS cohort_month
  FROM encounters JOIN patients USING (patient_id)
  WHERE date_of_death IS NULL GROUP BY patient_id
),
activity AS (
  SELECT c.patient_id, c.cohort_month,
    (EXTRACT(YEAR FROM AGE(
        DATE_TRUNC('month', e.encounter_date), c.cohort_month)) * 12
     + EXTRACT(MONTH FROM AGE(
        DATE_TRUNC('month', e.encounter_date), c.cohort_month)))::int AS month_offset
  FROM cohorts c JOIN encounters e USING (patient_id)
)
SELECT
  cohort_month,
  COUNT(DISTINCT patient_id) AS cohort_size,
  COUNT(DISTINCT CASE WHEN month_offset = 12 THEN patient_id END) AS retained_at_12m,
  ROUND(100.0 *
    COUNT(DISTINCT CASE WHEN month_offset = 12 THEN patient_id END)
    / NULLIF(COUNT(DISTINCT patient_id), 0), 1) AS retention_pct
FROM activity
GROUP BY cohort_month ORDER BY cohort_month;

-- PA-2: SDOH Risk Score
WITH freq AS (
  SELECT patient_id,
    COUNT(*) AS total_visits,
    COUNT(*) FILTER (WHERE encounter_type = 'ED') AS ed_visits
  FROM encounters
  WHERE encounter_date >= NOW() - INTERVAL '1 year'
  GROUP BY patient_id
)
SELECT
  p.patient_id,
  LEFT(p.zip_code, 3) AS zip3,
  DATE_PART('year', AGE(p.dob)) AS age,
  COALESCE(f.ed_visits, 0) AS ed_visits,
  (CASE WHEN DATE_PART('year', AGE(p.dob)) > 70 THEN 3 ELSE 0 END)
  + (CASE WHEN COALESCE(f.ed_visits, 0) > 2 THEN 4 ELSE 0 END)
  + (CASE WHEN COALESCE(f.total_visits, 0) = 0 THEN 3 ELSE 0 END)
    AS sdoh_risk_score
FROM patients p LEFT JOIN freq f USING (patient_id)
WHERE p.date_of_death IS NULL
ORDER BY sdoh_risk_score DESC;

-- PA-3: Duplicate MPI Detection (PHI-minimised output)
-- DATA CLASSIFICATION: RESTRICTED-PHI | MPI AUDIT POLICY: log all access
SELECT
  a.patient_id AS id_a,
  b.patient_id AS id_b,
  CASE
    WHEN a.dob = b.dob AND a.sex = b.sex AND a.zip_code = b.zip_code THEN 'HIGH'
    WHEN a.dob = b.dob AND a.sex = b.sex THEN 'MEDIUM'
    ELSE 'LOW'
  END AS dup_confidence
FROM patients a JOIN patients b
  ON a.patient_id < b.patient_id
  AND a.dob = b.dob AND a.sex = b.sex
WHERE a.date_of_death IS NULL AND b.date_of_death IS NULL
ORDER BY dup_confidence, a.patient_id;

-- PA-4: Provider Panel Complexity (FIXED: provider_id not facility_id)
-- COMPLIANCE SENSITIVE: Peer Review Committee only
WITH complexity AS (
  SELECT pr.provider_id, e.patient_id,
    CASE
      WHEN DATE_PART('year', AGE(p.dob)) >= 75 THEN 3
      WHEN DATE_PART('year', AGE(p.dob)) >= 65 THEN 2
      ELSE 1
    END AS weight
  FROM procedures pr
  JOIN encounters e USING (encounter_id)
  JOIN patients p USING (patient_id)
  WHERE e.encounter_type = 'outpatient' AND p.date_of_death IS NULL
)
SELECT provider_id,
  COUNT(DISTINCT patient_id) AS panel_size,
  SUM(weight) AS total_complexity,
  ROUND(SUM(weight)::numeric / NULLIF(COUNT(DISTINCT patient_id), 0), 2) AS adj_load
FROM complexity GROUP BY provider_id ORDER BY adj_load DESC;

-- PA-5: Patient Dropout Profile
WITH pv AS (
  SELECT p.patient_id, p.sex, p.race,
    DATE_PART('year', AGE(p.dob)) AS age,
    COUNT(e.encounter_id) AS total_visits,
    GREATEST(CURRENT_DATE - MAX(e.encounter_date), 0) AS days_dormant
  FROM patients p LEFT JOIN encounters e USING (patient_id)
  WHERE p.date_of_death IS NULL
  GROUP BY p.patient_id, p.sex, p.race, p.dob
)
SELECT sex, race,
  CASE WHEN age < 30 THEN '18-29' WHEN age < 50 THEN '30-49' ELSE '50+' END AS age_band,
  COUNT(*) AS segment_size,
  ROUND(AVG(days_dormant), 0) AS avg_days_dormant,
  COUNT(*) FILTER (WHERE days_dormant > 365) AS dormant_count,
  ROUND(100.0 * COUNT(*) FILTER (WHERE days_dormant > 365)
    / NULLIF(COUNT(*), 0), 1) AS dropout_pct
FROM pv
GROUP BY sex, race, age_band
HAVING COUNT(*) >= 11
ORDER BY dropout_pct DESC;
