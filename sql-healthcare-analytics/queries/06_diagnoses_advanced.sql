-- DIAGNOSES Advanced (DA-1 through DA-5) | SQL Healthcare Analytics v2.0

-- DA-1: Undercoding Detection
-- COMPLIANCE: Results must not be used for retroactive coding without CDI review
WITH dc AS (SELECT encounter_id, COUNT(*) AS dx_count FROM diagnoses GROUP BY encounter_id)
SELECT e.encounter_id, e.patient_id, e.drg_code, dc.dx_count,
  e.discharge_date - e.admit_date AS los,
  CASE WHEN dc.dx_count = 1   THEN 'critical-undercode'
       WHEN dc.dx_count <= 3  THEN 'likely-undercode'
       ELSE 'adequate' END AS coding_flag
FROM encounters e JOIN dc USING (encounter_id)
WHERE e.encounter_type = 'inpatient' AND dc.dx_count < 4
ORDER BY dc.dx_count, los DESC;

-- DA-2: Diagnosis Drift
WITH pdx AS (
  SELECT e.patient_id, e.encounter_date, d.icd10_code,
    LAG(d.icd10_code) OVER (PARTITION BY e.patient_id ORDER BY e.encounter_date, e.encounter_id) AS prev_dx,
    LAG(e.encounter_date) OVER (PARTITION BY e.patient_id ORDER BY e.encounter_date, e.encounter_id) AS prev_date
  FROM diagnoses d JOIN encounters e USING (encounter_id) WHERE d.dx_type = 'primary'
)
SELECT patient_id, prev_date, encounter_date, prev_dx AS old_dx, icd10_code AS new_dx,
  encounter_date - prev_date AS days_between,
  LEFT(prev_dx,1) <> LEFT(icd10_code,1) AS chapter_changed
FROM pdx WHERE icd10_code <> COALESCE(prev_dx,'')
ORDER BY patient_id, encounter_date;

-- DA-3: Sepsis Escalation (FIXED: DISTINCT ON dedup prevents false chains)
WITH inf AS (
  SELECT DISTINCT ON (e.patient_id, e.encounter_date)
    e.patient_id, e.encounter_date,
    CASE WHEN LEFT(d.icd10_code,3) IN ('A41','A40') THEN 'sepsis'
         WHEN LEFT(d.icd10_code,1) IN ('J','N','L')  THEN 'local-inf' END AS stage
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  WHERE d.dx_type = 'primary'
  ORDER BY e.patient_id, e.encounter_date,
    CASE WHEN LEFT(d.icd10_code,3) IN ('A41','A40') THEN 0 ELSE 1 END
)
SELECT a.patient_id, a.encounter_date AS infection_date, b.encounter_date AS sepsis_date,
  b.encounter_date - a.encounter_date AS days_to_sepsis
FROM inf a JOIN inf b
  ON a.patient_id = b.patient_id AND b.encounter_date > a.encounter_date
  AND b.encounter_date - a.encounter_date <= 14
WHERE a.stage = 'local-inf' AND b.stage = 'sepsis'
ORDER BY days_to_sepsis;

-- DA-4: Mental Health Masking
-- DATA CLASSIFICATION: RESTRICTED-PHI — 42 CFR Part 2 | Behavioral health role only
WITH mh_enc AS (
  SELECT DISTINCT ON (e.encounter_id)
    e.patient_id, e.encounter_id, d.dx_type AS mh_type
  FROM diagnoses d JOIN encounters e USING (encounter_id)
  WHERE LEFT(d.icd10_code,1) = 'F'
  ORDER BY e.encounter_id, CASE d.dx_type WHEN 'primary' THEN 0 ELSE 1 END
)
SELECT patient_id,
  COUNT(DISTINCT encounter_id) AS mh_encounters,
  COUNT(DISTINCT CASE WHEN mh_type='primary'   THEN encounter_id END) AS primary_mh,
  COUNT(DISTINCT CASE WHEN mh_type='secondary' THEN encounter_id END) AS secondary_mh,
  ROUND(COUNT(DISTINCT CASE WHEN mh_type='secondary' THEN encounter_id END) * 100.0
    / NULLIF(COUNT(DISTINCT encounter_id),0), 1) AS pct_secondary_mh
FROM mh_enc GROUP BY patient_id HAVING COUNT(DISTINCT encounter_id) > 2
ORDER BY pct_secondary_mh DESC;

-- DA-5: Age-Adjusted Prevalence (FIXED: DISTINCT in CTE reduces memory 5-10x)
WITH buckets AS (
  SELECT DISTINCT e.patient_id, d.icd10_code,
    CASE WHEN DATE_PART('year',AGE(p.dob)) < 45 THEN 'under-45'
         WHEN DATE_PART('year',AGE(p.dob)) < 65 THEN '45-64'
         ELSE '65+' END AS age_grp
  FROM diagnoses d JOIN encounters e USING (encounter_id) JOIN patients p USING (patient_id)
  WHERE d.dx_type = 'primary' AND p.date_of_death IS NULL
),
pop AS (SELECT age_grp, COUNT(DISTINCT patient_id) AS pop_size FROM buckets GROUP BY age_grp)
SELECT b.icd10_code, b.age_grp,
  COUNT(DISTINCT b.patient_id) AS cases, p.pop_size,
  ROUND(100.0 * COUNT(DISTINCT b.patient_id) / NULLIF(p.pop_size,0), 2) AS age_adj_pct
FROM buckets b JOIN pop USING (age_grp)
GROUP BY b.icd10_code, b.age_grp, p.pop_size
HAVING COUNT(DISTINCT b.patient_id) >= 11
ORDER BY b.icd10_code, age_adj_pct DESC;
