-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "completedTasks" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "progress" INTEGER,
ADD COLUMN     "totalTasks" INTEGER NOT NULL DEFAULT 0;
