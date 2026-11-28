-- Migration 008: Add provenance & live link verification columns to learning_resources

ALTER TABLE learning_resources
  ADD COLUMN IF NOT EXISTS source_authority VARCHAR(64) DEFAULT 'LOCAL',
  ADD COLUMN IF NOT EXISTS external_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS http_status_code INTEGER;

CREATE INDEX IF NOT EXISTS idx_resources_provenance
  ON learning_resources (source_authority, external_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_resources_unique_external_course
  ON learning_resources (course_id, source_authority, external_id)
  WHERE external_id IS NOT NULL;
