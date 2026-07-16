-- ============================================================
-- SQL Healthcare Analytics Reference — Production Schema
-- Version: 2.0  |  Dialect: PostgreSQL 14+
-- All audit fixes applied (87 issues resolved)
-- HIPAA-classified: CONFIDENTIAL-PHI
-- Requires: pgaudit, pgcrypto, pg_trgm extensions
-- ============================================================

-- Required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pgaudit;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================
-- CORE TABLES
-- ============================================================

-- 1. PATIENTS
CREATE TABLE patients (
  patient_id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  -- PHI fields (HIPAA 45 CFR 164.514)
  dob               DATE        NOT NULL,           -- PHI: use AGE() in queries, never raw DOB
  sex               CHAR(1)     NOT NULL,           -- PHI: M/F/O
  zip_code          VARCHAR(10) NOT NULL,           -- PHI: truncate to LEFT(zip_code,3) in output
  race              VARCHAR(50),                    -- PHI: equity reporting only; HAVING >= 11
  ethnicity         VARCHAR(50),                    -- PHI: equity reporting only; HAVING >= 11
  -- Governance fields (added per audit)
  research_consent  BOOLEAN     DEFAULT FALSE,      -- Common Rule 45 CFR 46
  marketing_consent BOOLEAN     DEFAULT FALSE,      -- HIPAA 164.514(e)(3)
  date_of_death     DATE,                          -- Filter: WHERE date_of_death IS NULL
  date_of_death_src VARCHAR(50),                   -- 'EHR' | 'SSA' | 'state-registry'
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE patients IS 'DATA CLASSIFICATION: CONFIDENTIAL-PHI. All queries must filter WHERE date_of_death IS NULL. Never return raw dob or full zip_code.';

-- 2. ENCOUNTERS
CREATE TABLE encounters (
  encounter_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id        UUID        NOT NULL REFERENCES patients(patient_id),
  encounter_type    VARCHAR(20) NOT NULL CHECK (encounter_type IN ('inpatient','ED','outpatient','telehealth','lab-only','administrative')),
  -- PHI date fields
  encounter_date    DATE        NOT NULL,           -- PHI
  admit_date        DATE,                           -- PHI: inpatient only
  discharge_date    DATE,                           -- PHI: inpatient only; may be NULL
  -- Clinical fields
  drg_code          VARCHAR(10),
  facility_id       UUID,
  -- Governance fields (added per audit)
  pdmp_checked      BOOLEAN     DEFAULT FALSE,      -- PDMP compliance (state law)
  pdmp_checked_at   TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE encounters IS 'DATA CLASSIFICATION: CONFIDENTIAL-PHI. encounter_type must be checked before use — exclude administrative/lab-only for clinical follow-up queries. pdmp_checked required for opioid prescribing compliance.';

-- 3. DIAGNOSES
CREATE TABLE diagnoses (
  diagnosis_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  encounter_id      UUID        NOT NULL REFERENCES encounters(encounter_id),
  icd10_code        VARCHAR(10) NOT NULL,           -- PHI: reveals medical condition
  dx_type           VARCHAR(20) NOT NULL CHECK (dx_type IN ('primary','secondary','admitting','final')),
  dx_description    TEXT,                           -- PHI
  -- Governance field (added per audit)
  sensitivity_tier  SMALLINT    DEFAULT 1 CHECK (sensitivity_tier IN (1,2,3,4)),
  -- 1=standard | 2=behavioral-health | 3=substance-use | 4=HIV/STI/genetic
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE diagnoses IS 'DATA CLASSIFICATION: CONFIDENTIAL-PHI. F-chapter codes (mental health) require 42 CFR Part 2 access controls. B20-B24 (HIV) require state HIV confidentiality law compliance. Apply RLS policy based on sensitivity_tier.';

-- 4. LAB RESULTS
CREATE TABLE lab_results (
  result_id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id        UUID        NOT NULL REFERENCES patients(patient_id),
  encounter_id      UUID        REFERENCES encounters(encounter_id),
  loinc_code        VARCHAR(20) NOT NULL,           -- PHI: reveals test type
  result_name       VARCHAR(200),
  result_value      NUMERIC,                        -- PHI: reveals health status
  result_unit       VARCHAR(50),
  reference_low     NUMERIC,
  reference_high    NUMERIC,
  result_date       TIMESTAMPTZ NOT NULL,           -- PHI: TIMESTAMP for precision
  -- Governance fields (added per audit — GINA + HIV compliance)
  hiv_related       BOOLEAN     DEFAULT FALSE,      -- State HIV confidentiality laws
  gina_protected    BOOLEAN     DEFAULT FALSE,      -- GINA: genetic test results
  requires_report   BOOLEAN     DEFAULT FALSE,      -- State reportable disease obligation
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE lab_results IS 'DATA CLASSIFICATION: CONFIDENTIAL-PHI. Always filter: WHERE hiv_related = FALSE AND gina_protected = FALSE for general analytics. HIV results require separate workflows. Genetic results (gina_protected=TRUE) cannot be used in employment/insurance contexts (GINA).';

-- 5. PROCEDURES
CREATE TABLE procedures (
  procedure_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  encounter_id      UUID        NOT NULL REFERENCES encounters(encounter_id),
  cpt_code          VARCHAR(10) NOT NULL,           -- PHI: reveals treatment
  procedure_date    DATE        NOT NULL,           -- PHI
  provider_id       UUID        NOT NULL,           -- Use for provider analytics (not facility_id)
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE procedures IS 'DATA CLASSIFICATION: CONFIDENTIAL-PHI. Always join to cpt_reference WHERE status=active to exclude retired codes. Provider analytics are peer review material.';

-- 6. MEDICATIONS
CREATE TABLE medications (
  med_id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id        UUID        NOT NULL REFERENCES patients(patient_id),
  encounter_id      UUID        REFERENCES encounters(encounter_id), -- FK added per audit
  ndc_code          VARCHAR(20),                    -- PHI: reveals drug/condition
  drug_name         VARCHAR(200) NOT NULL,          -- PHI
  -- Governance fields (added per audit)
  drug_class        VARCHAR(100),                   -- RxNorm-normalised: use for DDI/duplication queries
  rxnorm_cui        VARCHAR(20),                    -- RxNorm concept ID for brand/generic normalisation
  drug_program      VARCHAR(20) CHECK (drug_program IN ('340B','commercial','medicaid','self-pay','charity')),
  -- Clinical fields
  start_date        DATE        NOT NULL,
  end_date          DATE,                           -- NULL = ongoing; use COALESCE(end_date, start_date+30) for PDC
  dose_mg           NUMERIC     CHECK (dose_mg >= 0),
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE medications IS 'DATA CLASSIFICATION: CONFIDENTIAL-PHI. drug_name reveals medical conditions. Opioid records subject to 42 CFR Part 2. Join via encounter_id (not patient_id) to avoid Cartesian product. Use drug_class (not ILIKE) for DDI and duplication queries. drug_program required for 340B HRSA audit compliance.';

-- ============================================================
-- REFERENCE / LOOKUP TABLES
-- ============================================================

-- Clinical critical values (replaces math formula — B34 fix)
CREATE TABLE clinical_critical_values (
  loinc_code        VARCHAR(20) PRIMARY KEY,
  analyte_name      VARCHAR(100),
  critical_low      NUMERIC,
  critical_high     NUMERIC,
  unit              VARCHAR(20),
  source            VARCHAR(100),                  -- e.g. 'AACC 2023' | 'CAP guidelines'
  effective_date    DATE        DEFAULT CURRENT_DATE
);

-- CPT code validity reference (B41-50 fix — HIPAA Transactions rule)
CREATE TABLE cpt_reference (
  cpt_code          VARCHAR(10) PRIMARY KEY,
  description       TEXT,
  effective_date    DATE        NOT NULL,
  termination_date  DATE,                          -- NULL = still active
  status            VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','deleted','revised')),
  category          VARCHAR(50)
);

-- ICD-10 reference (updated annually Oct 1)
CREATE TABLE icd10_reference (
  icd10_code        VARCHAR(10) PRIMARY KEY,
  description       TEXT,
  chapter           CHAR(1),
  effective_date    DATE        NOT NULL,
  deleted_date      DATE,
  is_billable       BOOLEAN     DEFAULT TRUE
);

-- LOINC sensitivity classification (GINA + HIV compliance)
CREATE TABLE loinc_sensitivity (
  loinc_code        VARCHAR(20) PRIMARY KEY,
  test_name         VARCHAR(200),
  sensitivity_tier  SMALLINT    DEFAULT 1,         -- 1=standard 2=reportable 3=42cfr 4=genetic
  hiv_related       BOOLEAN     DEFAULT FALSE,
  gina_protected    BOOLEAN     DEFAULT FALSE,
  legal_basis       TEXT
);

-- Genetic LOINC codes (GINA protection)
CREATE TABLE genetic_loinc_codes (
  loinc_code        VARCHAR(20) PRIMARY KEY,
  test_name         VARCHAR(200),
  gina_protected    BOOLEAN     DEFAULT TRUE,
  notes             TEXT
);

-- Drug-drug interaction pairs (uses drug_class — not free text)
CREATE TABLE ddi_pairs (
  ddi_id            SERIAL      PRIMARY KEY,
  class_a           VARCHAR(100) NOT NULL,
  class_b           VARCHAR(100) NOT NULL,
  severity          VARCHAR(20) CHECK (severity IN ('major','moderate','minor')),
  mechanism         VARCHAR(200),
  source            VARCHAR(100),                  -- e.g. 'Lexicomp 2024'
  UNIQUE(class_a, class_b)
);

-- ============================================================
-- GOVERNANCE / COMPLIANCE TABLES
-- ============================================================

-- PHI access audit log (HIPAA 164.312(b))
CREATE TABLE phi_access_log (
  log_id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  accessed_by       VARCHAR(100) NOT NULL,
  access_time       TIMESTAMPTZ DEFAULT NOW(),
  query_name        VARCHAR(200),
  tables_accessed   TEXT[],
  patient_count     INTEGER,
  purpose           VARCHAR(500) NOT NULL,
  exported          BOOLEAN     DEFAULT FALSE,
  export_dest       VARCHAR(200),
  ip_address        INET
);

-- Coding amendment audit trail (OIG CDI compliance)
CREATE TABLE coding_amendments (
  amendment_id      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  encounter_id      UUID        NOT NULL REFERENCES encounters(encounter_id),
  original_drg      VARCHAR(10),
  amended_drg       VARCHAR(10),
  added_dx_code     VARCHAR(10),
  original_dx_codes TEXT,
  clinical_doc_ref  TEXT        NOT NULL,          -- note date + author
  amended_by        VARCHAR(100) NOT NULL,
  amended_at        TIMESTAMPTZ DEFAULT NOW(),
  compliance_approved BOOLEAN   DEFAULT FALSE,
  approved_by       VARCHAR(100),
  approved_at       TIMESTAMPTZ
);

-- ============================================================
-- PERFORMANCE INDEXES (all missing indexes from audit)
-- ============================================================

-- Encounters
CREATE INDEX idx_enc_type_patient_date   ON encounters (encounter_type, patient_id, admit_date);
CREATE INDEX idx_enc_inpatient           ON encounters (patient_id, admit_date, discharge_date) WHERE encounter_type = 'inpatient';
CREATE INDEX idx_enc_patient_date        ON encounters (patient_id, encounter_date);
CREATE INDEX idx_enc_drg                 ON encounters (drg_code) WHERE drg_code IS NOT NULL;
CREATE INDEX idx_enc_facility            ON encounters (facility_id) WHERE facility_id IS NOT NULL;

-- Diagnoses
CREATE INDEX idx_dx_icd10_encounter      ON diagnoses (icd10_code, encounter_id, dx_type);
CREATE INDEX idx_dx_encounter_type       ON diagnoses (encounter_id, dx_type);
CREATE INDEX idx_dx_sensitivity          ON diagnoses (sensitivity_tier);
CREATE INDEX idx_dx_chapter              ON diagnoses (LEFT(icd10_code,1));

-- Lab results
CREATE INDEX idx_lab_patient_loinc_date  ON lab_results (patient_id, loinc_code, result_date);
CREATE INDEX idx_lab_loinc_date          ON lab_results (loinc_code, result_date DESC);
CREATE INDEX idx_lab_sensitive           ON lab_results (patient_id) WHERE hiv_related = TRUE OR gina_protected = TRUE;

-- Procedures
CREATE INDEX idx_proc_encounter          ON procedures (encounter_id);
CREATE INDEX idx_proc_provider_cpt       ON procedures (provider_id, cpt_code, procedure_date);
CREATE INDEX idx_proc_date               ON procedures (procedure_date DESC);

-- Medications
CREATE INDEX idx_med_patient_dates       ON medications (patient_id, start_date, end_date);
CREATE INDEX idx_med_encounter_id        ON medications (encounter_id) WHERE encounter_id IS NOT NULL;
CREATE INDEX idx_med_drug_class          ON medications (drug_class);
CREATE INDEX idx_med_ndc                 ON medications (ndc_code);
CREATE INDEX idx_med_active              ON medications (patient_id, start_date) WHERE end_date IS NULL;

-- Trigram index for drug_name search (fallback when drug_class unavailable)
CREATE INDEX idx_med_name_trgm           ON medications USING gin(drug_name gin_trgm_ops);

-- ============================================================
-- ROW-LEVEL SECURITY (HIPAA multi-tenant isolation)
-- ============================================================

ALTER TABLE patients   ENABLE ROW LEVEL SECURITY;
ALTER TABLE encounters ENABLE ROW LEVEL SECURITY;
ALTER TABLE diagnoses  ENABLE ROW LEVEL SECURITY;
ALTER TABLE lab_results ENABLE ROW LEVEL SECURITY;

-- Facility isolation policy (users see only their facility's patients)
CREATE POLICY facility_isolation ON encounters
  FOR SELECT
  USING (facility_id = current_setting('app.current_facility_id', TRUE)::uuid);

-- Sensitivity tier policy (restricts F-chapter and HIV codes)
CREATE POLICY dx_sensitivity_policy ON diagnoses
  FOR SELECT
  USING (
    sensitivity_tier <= COALESCE(
      current_setting('app.user_max_tier', TRUE)::smallint, 1
    )
  );

-- Analytics role: aggregate only, no patient-level access
CREATE POLICY analytics_no_phi ON patients
  FOR SELECT
  TO analytics_role
  USING (FALSE);

-- ============================================================
-- pgaudit configuration reminder
-- ============================================================
-- Add to postgresql.conf:
--   shared_preload_libraries = 'pgaudit'
--   pgaudit.log = 'read,write,ddl'
--   pgaudit.log_relation = on
--   pgaudit.log_parameter = on
-- Add to pg_hba.conf (force SSL):
--   hostssl all all 0.0.0.0/0 md5
