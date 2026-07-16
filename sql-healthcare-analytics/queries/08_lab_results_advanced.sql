-- LAB RESULTS Advanced (LA-1 through LA-5) | SQL Healthcare Analytics v2.0

-- LA-1: Lab-to-Action Latency (FIXED: clinical encounter types only)
WITH abn AS (
  SELECT patient_id, loinc_code, result_name, result_date::date AS lab_date
  FROM lab_results
  WHERE reference_low IS NOT NULL
    AND (result_value < reference_low OR result_value > reference_high)
    AND hiv_related = FALSE
),
nv AS (
  SELECT a.patient_id, a.loinc_code, a.lab_date,
    MIN(e.encounter_date) AS next_enc
  FROM abn a JOIN encounters e
    ON e.patient_id = a.patient_id AND e.encounter_date > a.lab_date
    AND e.encounter_type IN ('inpatient','ED','outpatient')
  GROUP BY a.patient_id, a.loinc_code, a.lab_date
)
SELECT patient_id, loinc_code, lab_date, next_enc,
  next_enc - lab_date AS days_to_followup,
  CASE WHEN next_enc-lab_date <= 7  THEN 'timely'
       WHEN next_enc-lab_date <= 30 THEN 'delayed'
       ELSE 'critically-delayed' END AS response_tier
FROM nv ORDER BY days_to_followup DESC;

-- LA-2: eGFR Decline Trajectory (FIXED: NULLIF obs_days, result_id tiebreaker, 5yr window)
WITH egfr AS (
  SELECT patient_id, result_date, result_value,
    FIRST_VALUE(result_value) OVER (PARTITION BY patient_id
      ORDER BY result_date, result_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS baseline,
    LAST_VALUE(result_value)  OVER (PARTITION BY patient_id
      ORDER BY result_date, result_id ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS latest,
    MAX(result_date) OVER (PARTITION BY patient_id)
      - MIN(result_date) OVER (PARTITION BY patient_id) AS obs_days
  FROM lab_results
  WHERE loinc_code = '33914-3'
    AND result_date >= CURRENT_DATE - INTERVAL '5 years'
)
SELECT DISTINCT patient_id, baseline, latest,
  baseline - latest AS total_decline, obs_days,
  ROUND((baseline - latest) * 365.0 / NULLIF(obs_days, 0), 2) AS decline_per_yr,
  CASE WHEN (baseline-latest)*365.0/NULLIF(obs_days,0) > 5 THEN 'rapid-progressor'
       WHEN (baseline-latest)*365.0/NULLIF(obs_days,0) > 2 THEN 'moderate-decline'
       ELSE 'stable' END AS ckd_trajectory
FROM egfr WHERE obs_days > 90
ORDER BY decline_per_yr DESC;

-- LA-3: Lab-Medication Interaction (FIXED: drug_class not ILIKE)
SELECT lr.patient_id, lr.loinc_code, lr.result_name, lr.result_value,
  lr.result_date::date AS lab_date, m.drug_name, m.start_date,
  COALESCE(m.end_date, CURRENT_DATE) AS med_end,
  (lr.result_date::date BETWEEN m.start_date AND COALESCE(m.end_date, CURRENT_DATE)) AS on_med_at_lab
FROM lab_results lr JOIN medications m USING (patient_id)
WHERE (lr.result_value < lr.reference_low OR lr.result_value > lr.reference_high)
  AND lr.reference_low IS NOT NULL AND lr.hiv_related = FALSE
  AND m.drug_class IN ('diuretic','ACE-inhibitor','biguanide','anticoagulant')
ORDER BY lr.patient_id, lr.result_date;

-- LA-4: Screening Gap Matrix
WITH rl AS (
  SELECT patient_id, loinc_code, MAX(result_date) AS last_date
  FROM lab_results WHERE loinc_code IN ('4548-4','2093-3','33914-3')
    AND hiv_related = FALSE AND gina_protected = FALSE
  GROUP BY patient_id, loinc_code
)
SELECT p.patient_id, DATE_PART('year',AGE(p.dob)) AS age, p.sex,
  MAX(CASE WHEN loinc_code='4548-4' AND last_date >= CURRENT_DATE-365 THEN '✓' ELSE '✗' END) AS a1c,
  MAX(CASE WHEN loinc_code='2093-3' AND last_date >= CURRENT_DATE-365 THEN '✓' ELSE '✗' END) AS cholesterol,
  MAX(CASE WHEN loinc_code='33914-3' AND last_date >= CURRENT_DATE-365 THEN '✓' ELSE '✗' END) AS egfr,
  COUNT(CASE WHEN last_date < CURRENT_DATE-365 OR last_date IS NULL THEN 1 END) AS gaps_count
FROM patients p LEFT JOIN rl USING (patient_id)
WHERE p.date_of_death IS NULL
GROUP BY p.patient_id, p.dob, p.sex
HAVING COUNT(CASE WHEN last_date < CURRENT_DATE-365 OR last_date IS NULL THEN 1 END) > 1
ORDER BY gaps_count DESC;

-- LA-5: Lab Velocity Alert (FIXED: NULLIF oldest, result_id tiebreaker)
WITH win AS (
  SELECT patient_id, loinc_code, result_name, result_value, result_date,
    ROW_NUMBER() OVER (PARTITION BY patient_id, loinc_code
      ORDER BY result_date DESC, result_id DESC) AS rn  -- rn=1 is MOST RECENT
  FROM lab_results WHERE result_value > 0 AND hiv_related = FALSE AND gina_protected = FALSE
),
v AS (
  SELECT patient_id, loinc_code, result_name,
    MAX(CASE WHEN rn=1 THEN result_value END) AS latest,
    MAX(CASE WHEN rn=3 THEN result_value END) AS oldest
  FROM win WHERE rn <= 3 GROUP BY patient_id, loinc_code, result_name
)
SELECT patient_id, loinc_code, result_name, oldest, latest,
  ROUND((latest-oldest)*100.0 / NULLIF(oldest,0), 1) AS pct_change,
  CASE WHEN (latest-oldest)*100.0/NULLIF(oldest,0) < -20 THEN 'rapid-decline'
       WHEN (latest-oldest)*100.0/NULLIF(oldest,0) >  20 THEN 'rapid-rise'
       ELSE 'stable' END AS velocity_flag
FROM v WHERE oldest IS NOT NULL
  AND ABS((latest-oldest)*100.0/NULLIF(oldest,0)) > 20
ORDER BY ABS((latest-oldest)*100.0/NULLIF(oldest,0)) DESC;
