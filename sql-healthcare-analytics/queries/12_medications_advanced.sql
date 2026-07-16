-- MEDICATIONS Advanced (MA-1 through MA-5) | SQL Healthcare Analytics v2.0

-- MA-1: Opioid Risk Surveillance
-- DATA CLASSIFICATION: RESTRICTED-PHI — 42 CFR Part 2
-- REGULATORY: Opioid/SUD records require compliance review before execution
-- PDMP: Consider state PDMP data for cross-system multi-prescriber detection
SELECT m.patient_id,
  COUNT(DISTINCT e.facility_id) AS facilities,
  COUNT(DISTINCT m.drug_class)  AS opioid_types,
  COUNT(DISTINCT m.med_id)      AS total_rx,
  STRING_AGG(DISTINCT m.drug_name, ', ') AS drugs,
  CASE WHEN COUNT(DISTINCT e.facility_id) >= 3 THEN 'high-risk'
       WHEN COUNT(DISTINCT e.facility_id) = 2  THEN 'monitor'
       ELSE 'routine' END AS risk_flag
FROM medications m
JOIN encounters e ON e.encounter_id = m.encounter_id  -- FIXED: FK join not patient_id Cartesian
WHERE m.drug_class = 'opioid'
  AND m.start_date >= NOW() - INTERVAL '90 days'
GROUP BY m.patient_id HAVING COUNT(DISTINCT e.facility_id) > 1
ORDER BY facilities DESC;

-- MA-2: Beers Criteria Deprescribing (no raw DOB; drug_class not ILIKE)
SELECT m.patient_id, DATE_PART('year', AGE(p.dob)) AS age,
  m.drug_name, m.drug_class, m.dose_mg, m.start_date,
  CURRENT_DATE - m.start_date AS days_on_drug,
  CASE WHEN m.drug_class = 'antihistamine-1st-gen' THEN 'fall+cognitive risk'
       WHEN m.drug_class = 'benzodiazepine'        THEN 'benzo-fall risk'
       WHEN m.drug_class = 'TCA'                   THEN 'TCA-anticholinergic'
       WHEN m.drug_class = 'sulfonylurea-1st-gen'  THEN 'hypoglycemia risk'
       WHEN m.drug_class = 'NSAID'                 THEN 'GI bleed risk' END AS beers_risk
FROM medications m JOIN patients p USING (patient_id)
WHERE DATE_PART('year', AGE(p.dob)) >= 65
  AND COALESCE(m.end_date, CURRENT_DATE) >= CURRENT_DATE
  AND p.date_of_death IS NULL
  AND m.drug_class IN ('antihistamine-1st-gen','benzodiazepine','TCA','sulfonylurea-1st-gen','NSAID')
ORDER BY age DESC, days_on_drug DESC;

-- MA-3: Therapeutic Duplication (FIXED: CTE renamed from 'cm' to avoid alias collision)
WITH classified_meds AS (
  SELECT patient_id, drug_name, drug_class, start_date,
    COALESCE(end_date, CURRENT_DATE) AS eff_end
  FROM medications
  WHERE start_date <= CURRENT_DATE AND COALESCE(end_date, CURRENT_DATE) >= CURRENT_DATE
    AND drug_class IS NOT NULL
)
SELECT a.patient_id, a.drug_class,
  a.drug_name AS drug_1, b.drug_name AS drug_2,
  a.start_date AS d1_start, b.start_date AS d2_start
FROM classified_meds a JOIN classified_meds b
  ON a.patient_id = b.patient_id AND a.drug_class = b.drug_class
  AND a.drug_name < b.drug_name
  AND a.start_date <= b.eff_end AND a.eff_end >= b.start_date
ORDER BY a.drug_class, a.patient_id;

-- MA-4: PDC Adherence Rate (FIXED: 30-day default replaces 90-day inflated assumption)
WITH rx AS (
  SELECT patient_id, drug_name, drug_class,
    LEAST(COALESCE(end_date, start_date+30), CURRENT_DATE)
      - GREATEST(start_date, CURRENT_DATE-365) AS covered_days
  FROM medications
  WHERE start_date <= CURRENT_DATE
    AND COALESCE(end_date, start_date+30) >= CURRENT_DATE-365
)
SELECT patient_id, drug_name, drug_class,
  SUM(GREATEST(covered_days,0)) AS covered,
  ROUND(SUM(GREATEST(covered_days,0))*100.0/365, 1) AS pdc_pct,
  CASE WHEN SUM(GREATEST(covered_days,0))*100.0/365 >= 80 THEN 'adherent' ELSE 'non-adherent' END AS adherence_status
FROM rx
GROUP BY patient_id, drug_name, drug_class
HAVING drug_class IN ('statin','ACE-inhibitor','biguanide')
ORDER BY pdc_pct;

-- MA-5: DDI Signal Mining (FIXED: drug_class column — not ILIKE free text — index-friendly)
-- PREREQUISITE: Populate ddi_pairs table from Lexicomp/Clinical Pharmacology
-- CREATE INDEX idx_med_drug_class ON medications(drug_class);
WITH act AS (
  SELECT patient_id, drug_name, drug_class, start_date
  FROM medications
  WHERE start_date <= CURRENT_DATE AND COALESCE(end_date, CURRENT_DATE) >= CURRENT_DATE
    AND drug_class IS NOT NULL
)
SELECT a.patient_id,
  a.drug_name AS drug_a, b.drug_name AS drug_b,
  dp.severity, dp.mechanism,
  GREATEST(a.start_date, b.start_date) AS overlap_start,
  CURRENT_DATE - GREATEST(a.start_date, b.start_date) AS days_co_prescribed
FROM act a JOIN act b ON a.patient_id = b.patient_id AND a.drug_name < b.drug_name
JOIN ddi_pairs dp
  ON (a.drug_class = dp.class_a AND b.drug_class = dp.class_b)
  OR (b.drug_class = dp.class_a AND a.drug_class = dp.class_b)
WHERE dp.severity = 'major'
ORDER BY days_co_prescribed DESC;
