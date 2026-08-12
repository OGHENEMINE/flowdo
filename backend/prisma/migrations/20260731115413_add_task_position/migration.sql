-- DropIndex
DROP INDEX "Task_projectId_status_id_idx";

-- DropIndex
DROP INDEX "Task_workspaceId_status_id_idx";

-- AlterTable
ALTER TABLE "Task" ADD COLUMN     "position" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "Task_projectId_status_position_id_idx" ON "Task"("projectId", "status", "position", "id");

-- CreateIndex
CREATE INDEX "Task_workspaceId_status_position_id_idx" ON "Task"("workspaceId", "status", "position", "id");
