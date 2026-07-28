-- Rename WorkspaceRole enum labels from UPPERCASE to lowercase, IN PLACE.
-- Postgres keeps each value's internal identity and only changes its label, so
-- existing rows (e.g. 'OWNER') automatically become the new label ('owner').
-- No cast, no type recreation, no data loss. RENAME VALUE is transaction-safe.
ALTER TYPE "WorkspaceRole" RENAME VALUE 'OWNER' TO 'owner';
ALTER TYPE "WorkspaceRole" RENAME VALUE 'ADMIN' TO 'admin';
ALTER TYPE "WorkspaceRole" RENAME VALUE 'MEMBER' TO 'member';

-- Point the column default at the renamed lowercase value (was 'MEMBER').
ALTER TABLE "WorkspaceMember" ALTER COLUMN "role" SET DEFAULT 'member';
