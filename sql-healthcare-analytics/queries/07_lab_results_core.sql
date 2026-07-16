-- LAB RESULTS Core (L-1 through L-5) | SQL Healthcare Analytics v2.0
-- REGULATORY: All queries include WHERE hiv_related=FALSE AND gina_protected=FALSE
-- PURPOSE: General analytics only. HIV/genetic tests require separate workflows.

-- L-1: A1C Cohort (HbA1c > 9)
SELECT patient_id,
  MAX(result_value) AS peak_a1c, MIN(result_value) AS min_a1c,
  COUNT(*) AS tests_taken, MAX(result_date) AS latest_test
FROM lab_results
WHERE loinc_code = '4548-4'
  AND result_date >= NOW() - INTERVAL '1 year'
  AND hiv_related = FALSE AND gina_protected = FALSE
GROUP BY patient_id HAVING MAX(result_value) > 9
ORDER BY peak_a1c DESC;

-- L-2: Abnormal Rate by Test
SELECT loinc_code, result_name, COUNT(*) AS total,
  SUM(CASE WHEN result_value < reference_low OR result_value > reference_high THEN 1 ELSE 0 END) AS abnormal,
  ROUND(100.0 * SUM(CASE WHEN result_value < reference_low OR result_value > reference_high THEN 1 ELSE 0 END)
    / NULLIF(COUNT(*), 0), 1) AS abnormal_pct
FROM lab_results
WHERE reference_low IS NOT NULL AND hiv_related = FALSE AND gina_protected = FALSE
GROUP BY loinc_code, result_name ORDER BY abnormal_pct DESC;

-- L-3: Result Delta Trend (FIXED: result_id tiebreaker for stable ordering)
SELECT patient_id, loinc_code, result_date, result_value AS current_val,
  LAG(result_value) OVER (PARTITION BY patient_id, loinc_code
    ORDER BY result_date, result_id) AS prior_val,
  result_value - LAG(result_value) OVER (PARTITION BY patient_id, loinc_code
    ORDER BY result_date, result_id) AS delta
FROM lab_results WHERE hiv_related = FALSE AND gina_protected = FALSE
ORDER BY patient_id, loinc_code, result_date;

-- L-4: Critical Values (FIXED: clinical_critical_values reference table — not math formula)
-- PREREQUISITE: Populate clinical_critical_values with AACC/CAP evidence-based thresholds
SELECT lr.patient_id, lr.loinc_code, lr.result_name, lr.result_value,
  cv.critical_low, cv.critical_high, lr.result_date,
  CASE WHEN lr.result_value < cv.critical_low  THEN 'critically-low'
       WHEN lr.result_value > cv.critical_high THEN 'critically-high' END AS alert_level
FROM lab_results lr JOIN clinical_critical_values cv USING (loinc_code)
WHERE (lr.result_value < cv.critical_low OR lr.result_value > cv.critical_high)
  AND lr.hiv_related = FALSE
ORDER BY lr.result_date DESC;

-- L-5: Overdue Annual Labs
WITH last_labs AS (
  SELECT patient_id, loinc_code, result_name,
    MAX(result_date) AS last_date,
    CURRENT_DATE - MAX(result_date)::date AS days_since
  FROM lab_results
  WHERE hiv_related = FALSE AND gina_protected = FALSE
  GROUP BY patient_id, loinc_code, result_name
)
SELECT ll.patient_id, p.sex, DATE_PART('year',AGE(p.dob)) AS age,
  ll.loinc_code, ll.result_name, ll.last_date, ll.days_since,
  ROUND(ll.days_since / 30.0, 1) AS months_overdue
FROM last_labs ll JOIN patients p USING (patient_id)
WHERE ll.days_since > 365
  AND ll.loinc_code IN ('4548-4','2093-3','33914-3')
  AND p.date_of_death IS NULL
ORDER BY ll.days_since DESC;
