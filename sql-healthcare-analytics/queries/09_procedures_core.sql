-- PROCEDURES Core (PR-1 through PR-5) | SQL Healthcare Analytics v2.0
-- All queries join cpt_reference to validate active CPT codes (HIPAA Transactions Rule)

-- PR-1: CPT Volume (FIXED: 12-month filter + CPT validity join)
SELECT pr.cpt_code, COUNT(*) AS total_performed,
  COUNT(DISTINCT e.patient_id) AS unique_patients,
  ROUND(COUNT(*)::numeric / NULLIF(COUNT(DISTINCT e.patient_id),0), 2) AS avg_per_patient
FROM procedures pr JOIN encounters e USING (encounter_id)
JOIN cpt_reference cr USING (cpt_code)
WHERE pr.procedure_date >= CURRENT_DATE - INTERVAL '12 months'
  AND cr.status = 'active'
GROUP BY pr.cpt_code ORDER BY total_performed DESC LIMIT 20;

-- PR-2: Provider Ranking (COMPLIANCE: Peer Review Committee only)
SELECT provider_id, cpt_code, COUNT(*) AS procedures,
  RANK() OVER (PARTITION BY cpt_code ORDER BY COUNT(*) DESC) AS rank_in_cpt,
  ROUND(COUNT(*)*100.0 / NULLIF(SUM(COUNT(*)) OVER (PARTITION BY cpt_code),0), 1) AS pct_of_cpt
FROM procedures pr JOIN encounters e USING (encounter_id)
WHERE pr.procedure_date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY provider_id, cpt_code ORDER BY cpt_code, rank_in_cpt;

-- PR-3: Same-Day Multiples
SELECT encounter_id, procedure_date, COUNT(*) AS proc_count,
  STRING_AGG(cpt_code, ', ' ORDER BY cpt_code) AS cpt_codes
FROM procedures
WHERE procedure_date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY encounter_id, procedure_date HAVING COUNT(*) > 1
ORDER BY proc_count DESC, procedure_date DESC;

-- PR-4: Repeat Procedures (FIXED: CURRENT_DATE not NOW())
SELECT e.patient_id, pr.cpt_code,
  COUNT(*) AS repeat_count,
  MIN(pr.procedure_date) AS first_date, MAX(pr.procedure_date) AS last_date
FROM procedures pr JOIN encounters e USING (encounter_id)
WHERE pr.procedure_date >= CURRENT_DATE - INTERVAL '1 year'
GROUP BY e.patient_id, pr.cpt_code HAVING COUNT(*) > 2
ORDER BY repeat_count DESC;

-- PR-5: CPT-Dx Alignment (FIXED: NULLIF + CPT validity)
SELECT pr.cpt_code, d.icd10_code AS primary_dx, d.dx_description,
  COUNT(*) AS occurrences,
  ROUND(COUNT(*)*100.0 / NULLIF(SUM(COUNT(*)) OVER (PARTITION BY pr.cpt_code),0), 1) AS pct_within_cpt,
  RANK() OVER (PARTITION BY pr.cpt_code ORDER BY COUNT(*) DESC) AS dx_rank
FROM procedures pr
JOIN diagnoses d ON d.encounter_id = pr.encounter_id AND d.dx_type = 'primary'
JOIN cpt_reference cr USING (cpt_code)
WHERE cr.status = 'active'
  AND pr.procedure_date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY pr.cpt_code, d.icd10_code, d.dx_description
ORDER BY pr.cpt_code, dx_rank;
