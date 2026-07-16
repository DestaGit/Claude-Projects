-- ENCOUNTERS Advanced (EA-1 through EA-5) | SQL Healthcare Analytics v2.0

-- EA-1: Care Fragmentation Index (FIXED: explicit NULL facility count)
SELECT patient_id,
  COUNT(DISTINCT facility_id)                              AS known_facilities,
  COUNT(*) FILTER (WHERE facility_id IS NULL)              AS null_facility_encounters,
  COUNT(*)                                                 AS total_encounters,
  CASE WHEN COUNT(DISTINCT facility_id) >= 4 THEN 'high'
       WHEN COUNT(DISTINCT facility_id) = 2  THEN 'moderate'
       ELSE 'low' END AS fragmentation_tier
FROM encounters
GROUP BY patient_id HAVING COUNT(DISTINCT facility_id) > 1
ORDER BY known_facilities DESC;

-- EA-2: Weekend Admission Effect (FIXED: CTE renamed from 'adm')
WITH weekend_adm AS (
  SELECT encounter_id, patient_id, admit_date, discharge_date,
    discharge_date - admit_date AS los,
    CASE WHEN EXTRACT(DOW FROM admit_date) IN (0,6) THEN 'weekend' ELSE 'weekday' END AS adm_type
  FROM encounters WHERE encounter_type = 'inpatient'
),
rdm AS (
  SELECT a.encounter_id,
    CASE WHEN b.admit_date - a.discharge_date <= 30 THEN 1 ELSE 0 END AS readmitted
  FROM weekend_adm a LEFT JOIN weekend_adm b
    ON a.patient_id = b.patient_id AND b.admit_date > a.discharge_date
    AND b.admit_date - a.discharge_date <= 30
)
SELECT wa.adm_type, COUNT(*) AS admissions,
  ROUND(AVG(wa.los), 2) AS avg_los,
  ROUND(100.0 * AVG(COALESCE(r.readmitted, 0)), 1) AS readmit_pct
FROM weekend_adm wa LEFT JOIN rdm r USING (encounter_id)
GROUP BY wa.adm_type;

-- EA-3: Avoidable ACSC Admissions (review ICD-10 list each October 1)
SELECT d.icd10_code, d.dx_description,
  COUNT(DISTINCT e.encounter_id) AS admissions,
  COUNT(DISTINCT e.patient_id)   AS unique_patients,
  ROUND(AVG(e.discharge_date - e.admit_date), 1) AS avg_los
FROM encounters e JOIN diagnoses d ON d.encounter_id = e.encounter_id AND d.dx_type = 'primary'
WHERE e.encounter_type = 'inpatient'
  AND LEFT(d.icd10_code, 3) IN ('E11','J44','I10','J18','N18')
GROUP BY d.icd10_code, d.dx_description ORDER BY admissions DESC;

-- EA-4: ED Boarding Signal (FIXED: BETWEEN captures overnight admits)
WITH sdip AS (
  SELECT ed.patient_id, ed.encounter_id AS ed_enc, ip.encounter_id AS ip_enc, ed.encounter_date
  FROM encounters ed JOIN encounters ip
    ON ip.patient_id = ed.patient_id AND ip.encounter_type = 'inpatient'
    AND ip.admit_date BETWEEN ed.encounter_date AND ed.encounter_date + INTERVAL '1 day'
  WHERE ed.encounter_type = 'ED'
)
SELECT DATE_TRUNC('month', encounter_date) AS month,
  COUNT(DISTINCT ed_enc) AS ed_visits,
  COUNT(DISTINCT ip_enc) AS admitted,
  ROUND(100.0 * COUNT(DISTINCT ip_enc) / NULLIF(COUNT(DISTINCT ed_enc), 0), 1) AS conversion_pct
FROM sdip GROUP BY 1 ORDER BY month;

-- EA-5: Cascade Readmission Chains (FIXED: CTE renamed from 'adm')
WITH inpatient_chain_base AS (
  SELECT patient_id, encounter_id, admit_date, discharge_date,
    LAG(discharge_date) OVER (PARTITION BY patient_id ORDER BY admit_date) AS prev_discharge
  FROM encounters WHERE encounter_type = 'inpatient'
),
chains AS (
  SELECT *,
    SUM(CASE WHEN admit_date - prev_discharge > 90 OR prev_discharge IS NULL THEN 1 ELSE 0 END)
    OVER (PARTITION BY patient_id ORDER BY admit_date) AS chain_id
  FROM inpatient_chain_base
)
SELECT patient_id, chain_id,
  COUNT(*) AS admissions_in_chain,
  MIN(admit_date) AS chain_start, MAX(discharge_date) AS chain_end,
  SUM(discharge_date - admit_date) AS total_ip_days
FROM chains
GROUP BY patient_id, chain_id HAVING COUNT(*) >= 3
ORDER BY admissions_in_chain DESC, total_ip_days DESC;
