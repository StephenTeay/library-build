-- ==============================================================================
-- Migration 007: Performance Optimizations for 65,536 Resources Catalog (DOWN)
-- ==============================================================================

DROP INDEX IF EXISTS idx_courses_dept_code;
DROP INDEX IF EXISTS idx_learning_resources_title_trgm;
DROP INDEX IF EXISTS idx_learning_resources_type;
DROP INDEX IF EXISTS idx_learning_resources_course_confirmed_created;
DROP INDEX IF EXISTS idx_learning_resources_course_type;
