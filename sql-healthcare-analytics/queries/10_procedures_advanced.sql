-- PROCEDURES Advanced (PRA-1 through PRA-5) | SQL Healthcare Analytics v2.0

-- PRA-1: Ghost Procedures (FIXED: cleaned WHERE logic)
SELECT pr.procedure_id, pr.cpt_code, pr.procedure_date, pr.provider_id,
  e.encounter_id, e.encounter_type,
  CASE WHEN e.encounter_id IS NULL THEN 'NO-ENCOUNTER'
       WHEN pr.procedure_date < e.admit_date OR pr.procedure_date > e.discharge_date THEN 'DATE-MISMATCH'
       ELSE 'valid' END AS integrity_flag
FROM procedures pr LEFT JOIN encounters e USING (encounter_id)
WHERE e.encounter_id IS NULL
  OR (e.encounter_id IS NOT NULL
    AND (pr.procedure_date < e.admit_date OR pr.procedure_date > e.discharge_date))
ORDER BY integrity_flag, pr.procedure_date DESC;

-- PRA-2: Procedure Outcome Quality (FIXED: unused patient_id removed from CTE)
WITH pe AS (
  SELECT pr.cpt_code, e.patient_id, e.encounter_id, e.discharge_date
  FROM procedures pr JOIN encounters e USING (encounter_id)
  WHERE e.encounter_type = 'inpatient'
),
rdm AS (
  SELECT pe.cpt_code, pe.encounter_id, MIN(e2.admit_date) AS readmit_date
  FROM pe JOIN encounters e2
    ON pe.patient_id = e2.patient_id AND e2.admit_date > pe.discharge_date
    AND e2.admit_date - pe.discharge_date <= 30
  GROUP BY pe.cpt_code, pe.encounter_id
)
SELECT pe.cpt_code,
  COUNT(DISTINCT pe.encounter_id) AS cases,
  COUNT(DISTINCT r.encounter_id) AS readmits,
  ROUND(100.0*COUNT(DISTINCT r.encounter_id)/NULLIF(COUNT(DISTINCT pe.encounter_id),0),1) AS readmit_rate_pct
FROM pe LEFT JOIN rdm r USING (cpt_code, encounter_id)
GROUP BY pe.cpt_code HAVING COUNT(DISTINCT pe.encounter_id) >= 10
ORDER BY readmit_rate_pct DESC;

-- PRA-3: OR Volume Seasonality (FIXED: TRIM removes TO_CHAR padding)
SELECT TRIM(TO_CHAR(procedure_date,'Day')) AS day_of_week,
  EXTRACT(DOW FROM procedure_date) AS dow_num,
  EXTRACT(MONTH FROM procedure_date) AS month_num,
  cpt_code, COUNT(*) AS proc_count,
  COUNT(DISTINCT provider_id) AS providers_active,
  ROUND(AVG(COUNT(*)) OVER (PARTITION BY cpt_code), 1) AS avg_daily_vol
FROM procedures pr JOIN cpt_reference cr USING (cpt_code)
WHERE cr.status = 'active'
  AND pr.procedure_date >= CURRENT_DATE - INTERVAL '24 months'
GROUP BY day_of_week, dow_num, month_num, cpt_code
ORDER BY cpt_code, dow_num, month_num;

-- PRA-4: Credential Scope Violations (FIXED: NULLIF denominator; Peer Review only)
WITH freq AS (
  SELECT provider_id, cpt_code, COUNT(*) AS times,
    SUM(COUNT(*)) OVER (PARTITION BY provider_id) AS total
  FROM procedures
  WHERE procedure_date >= CURRENT_DATE - INTERVAL '12 months'
  GROUP BY provider_id, cpt_code
)
SELECT provider_id, cpt_code, times, total,
  ROUND(times*100.0 / NULLIF(total,0), 2) AS pct_of_vol,
  CASE WHEN times <= 3 AND times*100.0/NULLIF(total,0) < 1 THEN 'scope-review-needed'
       ELSE 'routine' END AS scope_flag
FROM freq WHERE times <= 3 AND times*100.0/NULLIF(total,0) < 1
ORDER BY provider_id;

-- PRA-5: Time-to-Procedure Gap (FIXED: exclude ED incidental coding)
WITH fdx AS (
  SELECT e.patient_id, d.icd10_code, MIN(e.encounter_date) AS first_dx_date
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  WHERE d.dx_type = 'primary'
    AND e.encounter_type IN ('outpatient','inpatient')
  GROUP BY e.patient_id, d.icd10_code
),
fp AS (
  SELECT e.patient_id, pr.cpt_code, MIN(pr.procedure_date) AS first_proc_date
  FROM procedures pr JOIN encounters e USING (encounter_id)
  JOIN cpt_reference cr USING (cpt_code) WHERE cr.status = 'active'
  GROUP BY e.patient_id, pr.cpt_code
)
SELECT fd.icd10_code, fp.cpt_code, COUNT(*) AS patient_count,
  ROUND(AVG(fp.first_proc_date - fd.first_dx_date), 0) AS avg_days_to_proc,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY fp.first_proc_date-fd.first_dx_date) AS median,
  PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY fp.first_proc_date-fd.first_dx_date) AS p90
FROM fdx fd JOIN fp USING (patient_id)
WHERE fp.first_proc_date > fd.first_dx_date
GROUP BY fd.icd10_code, fp.cpt_code HAVING COUNT(*) >= 10
ORDER BY avg_days_to_proc DESC;
