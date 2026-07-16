-- ============================================================
-- PATIENTS — Core Queries (P-1 through P-5)
-- SQL Healthcare Analytics Reference v2.0
-- DATA CLASSIFICATION: See individual query headers
-- ============================================================

-- P-1: Age & Sex Distribution
-- DATA CLASSIFICATION: INTERNAL-AGGREGATE | Small-cell suppressed >= 11
SELECT
  CASE
    WHEN DATE_PART('year', AGE(dob)) < 18 THEN '<18'
    WHEN DATE_PART('year', AGE(dob)) < 45 THEN '18-44'
    WHEN DATE_PART('year', AGE(dob)) < 65 THEN '45-64'
    ELSE '65+'
  END AS age_group,
  sex,
  COUNT(*) AS n,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 1) AS pct
FROM patients
WHERE date_of_death IS NULL
GROUP BY age_group, sex
HAVING COUNT(*) >= 11
ORDER BY age_group, sex;

-- P-2: Geographic Density (3-digit ZIP — HIPAA Safe Harbor)
-- DATA CLASSIFICATION: INTERNAL-AGGREGATE | Safe Harbor compliant
SELECT
  LEFT(zip_code, 3) AS zip3,
  COUNT(*) AS patient_count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS pct,
  RANK() OVER (ORDER BY COUNT(*) DESC) AS density_rank
FROM patients
WHERE date_of_death IS NULL
GROUP BY LEFT(zip_code, 3)
HAVING COUNT(*) >= 11
ORDER BY patient_count DESC
LIMIT 25;

-- P-3: Race & Ethnicity Equity
-- DATA CLASSIFICATION: PHI-RACE-ETHNICITY | PURPOSE: Health equity reporting (CMS eCQM)
-- ACCESS: Equity analysts with documented purpose only
SELECT
  race, ethnicity,
  COUNT(*) AS patients,
  ROUND(AVG(DATE_PART('year', AGE(dob))), 1) AS avg_age,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS pct
FROM patients
WHERE date_of_death IS NULL
GROUP BY race, ethnicity
HAVING COUNT(*) >= 11
ORDER BY patients DESC;

-- P-4: New Patient Monthly Trend
-- DATA CLASSIFICATION: INTERNAL-AGGREGATE | No PHI in output
WITH first_visits AS (
  SELECT patient_id, MIN(encounter_date) AS first_seen
  FROM encounters
  JOIN patients USING (patient_id)
  WHERE date_of_death IS NULL
  GROUP BY patient_id
)
SELECT
  DATE_TRUNC('month', first_seen) AS month,
  COUNT(*) AS new_patients,
  SUM(COUNT(*)) OVER (ORDER BY DATE_TRUNC('month', first_seen)) AS cumulative_total
FROM first_visits
GROUP BY 1
ORDER BY month;

-- P-5: High-Risk Elderly Gap (age > 75, no visit in 6+ months)
-- DATA CLASSIFICATION: CONFIDENTIAL-PHI | AUDIT LOG: phi_access_log required
WITH last_visit AS (
  SELECT patient_id, MAX(encounter_date) AS last_enc
  FROM encounters GROUP BY patient_id
)
SELECT
  p.patient_id,
  DATE_PART('year', AGE(p.dob)) AS age,
  p.sex,
  LEFT(p.zip_code, 3) AS zip3,
  lv.last_enc,
  GREATEST(CURRENT_DATE - lv.last_enc, 0) AS days_dormant
FROM patients p
JOIN last_visit lv USING (patient_id)
WHERE DATE_PART('year', AGE(p.dob)) > 75
  AND p.date_of_death IS NULL
  AND lv.last_enc < CURRENT_DATE - INTERVAL '6 months'
ORDER BY days_dormant DESC;
