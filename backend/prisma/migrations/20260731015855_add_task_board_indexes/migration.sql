-- CreateIndex
CREATE INDEX "Task_projectId_status_id_idx" ON "Task"("projectId", "status", "id");

-- CreateIndex
CREATE INDEX "Task_workspaceId_status_id_idx" ON "Task"("workspaceId", "status", "id");
