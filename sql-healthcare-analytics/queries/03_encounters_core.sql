-- ENCOUNTERS Core (E-1 through E-5) | SQL Healthcare Analytics v2.0

-- E-1: 30-Day Readmissions
WITH stays AS (
  SELECT patient_id, encounter_id, discharge_date,
    LEAD(admit_date) OVER (PARTITION BY patient_id ORDER BY admit_date) AS next_admit
  FROM encounters WHERE encounter_type = 'inpatient'
)
SELECT *, next_admit - discharge_date AS days_to_readmit
FROM stays WHERE next_admit - discharge_date <= 30;

-- E-2: Monthly Volume Pivot
SELECT
  DATE_TRUNC('month', encounter_date) AS month,
  COUNT(*) FILTER (WHERE encounter_type='inpatient')  AS inpatient,
  COUNT(*) FILTER (WHERE encounter_type='ED')         AS ed,
  COUNT(*) FILTER (WHERE encounter_type='outpatient') AS outpatient,
  ROUND(AVG(discharge_date - admit_date), 1)          AS avg_los
FROM encounters GROUP BY 1 ORDER BY month;

-- E-3: LOS Percentiles by Age Group (FIXED: explicit DATE_PART)
SELECT
  CASE
    WHEN DATE_PART('year', AGE(admit_date, p.dob)) < 18 THEN 'pediatric'
    WHEN DATE_PART('year', AGE(admit_date, p.dob)) < 65 THEN 'adult'
    ELSE 'geriatric'
  END AS age_group,
  COUNT(*) AS encounters,
  PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY discharge_date-admit_date) AS p25,
  PERCENTILE_CONT(0.5)  WITHIN GROUP (ORDER BY discharge_date-admit_date) AS median_los,
  PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY discharge_date-admit_date) AS p75
FROM encounters e JOIN patients p USING (patient_id)
WHERE encounter_type = 'inpatient' AND p.date_of_death IS NULL
GROUP BY age_group;

-- E-4: High ED Utilizers (4+ visits in 12 months)
SELECT patient_id, COUNT(*) AS ed_visits,
  MIN(encounter_date) AS first_visit, MAX(encounter_date) AS last_visit,
  GREATEST(MAX(encounter_date) - MIN(encounter_date), 0) AS span_days
FROM encounters
WHERE encounter_type = 'ED'
  AND encounter_date >= CURRENT_DATE - INTERVAL '1 year'
GROUP BY patient_id HAVING COUNT(*) >= 4
ORDER BY ed_visits DESC;

-- E-5: DRG Outlier Flagging (FIXED: HAVING COUNT >= 30 for STDDEV validity)
WITH drg_stats AS (
  SELECT drg_code,
    COUNT(*) AS cases,
    ROUND(AVG(discharge_date-admit_date), 2)    AS avg_los,
    ROUND(STDDEV(discharge_date-admit_date), 2) AS sd_los,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY discharge_date-admit_date) AS med_los
  FROM encounters
  WHERE encounter_type = 'inpatient' AND drg_code IS NOT NULL
  GROUP BY drg_code
  HAVING COUNT(*) >= 30
)
SELECT *, CASE WHEN avg_los > med_los + (2*sd_los) THEN 'outlier-high' ELSE 'normal' END AS los_flag
FROM drg_stats ORDER BY avg_los DESC;
