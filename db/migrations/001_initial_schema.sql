-- ProConnect Initial Schema
-- Database: PostgreSQL 14+
-- Convention: snake_case for all DB identifiers

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(50)  NOT NULL,
  slug            VARCHAR(50)  NOT NULL UNIQUE,
  description     TEXT,
  icon_name       VARCHAR(50)  NOT NULL,
  display_order   INT          NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);

-- ============================================================
-- STEPS  (Decision-tree nodes)
-- ============================================================
CREATE TABLE IF NOT EXISTS steps (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id      UUID         NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  step_key         VARCHAR(50)  NOT NULL UNIQUE,
  question         VARCHAR(120) NOT NULL,
  options          JSONB        NOT NULL DEFAULT '[]',
  documents_needed JSONB        NOT NULL DEFAULT '[]',
  timeline         VARCHAR(100),
  estimated_cost   JSONB        NOT NULL DEFAULT '{"self": 0, "lawyer": 0, "currency": "INR"}',
  is_terminal      BOOLEAN      NOT NULL DEFAULT FALSE,
  is_entry_point   BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_steps_category   ON steps(category_id);
CREATE INDEX idx_steps_entry      ON steps(is_entry_point) WHERE is_entry_point = TRUE;
CREATE INDEX idx_steps_step_key   ON steps(step_key);

-- ============================================================
-- CASES
-- ============================================================
CREATE TABLE IF NOT EXISTS cases (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL,
  category_id     UUID         NOT NULL REFERENCES categories(id),
  status          VARCHAR(20)  NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active', 'completed', 'abandoned')),
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cases_user     ON cases(user_id);
CREATE INDEX idx_cases_status   ON cases(status);

-- ============================================================
-- USER_PROGRESS  (tracks position in the decision tree)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_progress (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL,
  case_id         UUID         NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  current_step_id UUID         NOT NULL REFERENCES steps(id),
  history         JSONB        NOT NULL DEFAULT '[]',
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_progress_case ON user_progress(case_id);
CREATE INDEX idx_progress_user        ON user_progress(user_id);

-- ============================================================
-- PDF_JOBS
-- ============================================================
CREATE TABLE IF NOT EXISTS pdf_jobs (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID         NOT NULL,
  case_id           UUID         REFERENCES cases(id),
  original_filename VARCHAR(255) NOT NULL,
  file_path         VARCHAR(500) NOT NULL,
  status            VARCHAR(20)  NOT NULL DEFAULT 'processing'
                      CHECK (status IN ('processing', 'completed', 'failed')),
  progress          INT          NOT NULL DEFAULT 0
                      CHECK (progress >= 0 AND progress <= 100),
  result            JSONB,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pdf_jobs_user   ON pdf_jobs(user_id);
CREATE INDEX idx_pdf_jobs_status ON pdf_jobs(status);

-- ============================================================
-- AI_CONSULTATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_consultations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL,
  case_id         UUID         REFERENCES cases(id),
  prompt          TEXT         NOT NULL,
  response        TEXT         NOT NULL,
  simple_mode     BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ai_consult_user ON ai_consultations(user_id);
CREATE INDEX idx_ai_consult_case ON ai_consultations(case_id);

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_cases_updated
  BEFORE UPDATE ON cases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_progress_updated
  BEFORE UPDATE ON user_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_pdf_jobs_updated
  BEFORE UPDATE ON pdf_jobs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
