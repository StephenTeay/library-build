-- ==============================================================================
-- Migration 007: Performance Optimizations for 65,536 Resources Catalog (UP)
-- ==============================================================================

-- Index for filtering course resources by type and created_at
CREATE INDEX IF NOT EXISTS idx_learning_resources_course_type 
ON learning_resources (course_id, resource_type);

CREATE INDEX IF NOT EXISTS idx_learning_resources_course_confirmed_created 
ON learning_resources (course_id, is_confirmed, created_at DESC);

-- Index for resource type aggregation
CREATE INDEX IF NOT EXISTS idx_learning_resources_type 
ON learning_resources (resource_type);

-- Trigram / Text search support
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS idx_learning_resources_title_trgm 
ON learning_resources USING gin (title gin_trgm_ops);

-- Ensure courses table has fast department lookups
CREATE INDEX IF NOT EXISTS idx_courses_dept_code 
ON courses (department_id, code);
