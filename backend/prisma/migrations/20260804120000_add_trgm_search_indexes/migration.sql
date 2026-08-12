-- Enable trigram matching so the list endpoints' `ILIKE '%term%'` search can use
-- a GIN index instead of a sequential scan. Idempotent so it is a no-op where
-- the extension already exists.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- GIN trigram indexes backing the case-insensitive substring search on the
-- project and task list endpoints. One index per searchable column on purpose:
-- the predicate is `col_a ILIKE x OR col_b ILIKE x`, and Postgres serves an OR
-- across two columns with a BitmapOr of two single-column scans, not with one
-- multicolumn GIN.
--
-- Plain CREATE INDEX (not CONCURRENTLY) because Prisma runs each migration in a
-- transaction, which CONCURRENTLY cannot join. These tables are small; on a
-- large production table, build the same indexes CONCURRENTLY out-of-band first
-- so this migration finds them already present (IF NOT EXISTS) and skips.
CREATE INDEX IF NOT EXISTS "Project_name_trgm_idx" ON "Project" USING GIN ("name" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Project_description_trgm_idx" ON "Project" USING GIN ("description" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Task_title_trgm_idx" ON "Task" USING GIN ("title" gin_trgm_ops);
CREATE INDEX IF NOT EXISTS "Task_description_trgm_idx" ON "Task" USING GIN ("description" gin_trgm_ops);
