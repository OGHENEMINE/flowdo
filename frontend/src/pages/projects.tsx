import { BulkSelectionToolbar } from "@/components/bulk-selection-toolbar";
import { DataTable } from "@/components/data-table";
import SearchInput from "@/components/form/search-input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { projectColumns } from "@/modules/projects/data/column";
import CreateProjectModal from "@/modules/projects/modals/create-project";
import { CirclePlus } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

type Project = {
  id: string;
  name: string;
  status: string;
  totalTasks: number;
  completedTasks: number;
  dueDate: string;
};

const personalProjects: Project[] = [
  {
    id: "proj_101",
    name: "Portfolio Website",
    status: "Active",
    totalTasks: 12,
    completedTasks: 7,
    dueDate: "2026-02-20",
  },
  {
    id: "proj_102",
    name: "React Certification Prep",
    status: "Active",
    totalTasks: 30,
    completedTasks: 14,
    dueDate: "2026-03-30",
  },
  {
    id: "proj_103",
    name: "Fitness Routine Plan",
    status: "Completed",
    totalTasks: 8,
    completedTasks: 8,
    dueDate: "2026-01-25",
  },
];

const Projects = () => {
  const navigate = useNavigate();
  const activeWorkspace = useActiveWorkspace();
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>(personalProjects);

  const handleBulkDelete = (rows: Project[]) => {
    const selectedIds = new Set(rows.map((project) => project.id));
    setProjects((prev) =>
      prev.filter((project) => !selectedIds.has(project.id)),
    );
  };

  return (
    <>
      <div className="space-y-4">
        <div>
          <h1 className="font-semibold">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Manage your projects, tasks, and team activity in one place.
          </p>
        </div>

        <DataTable
          data={projects || []}
          columns={projectColumns(activeWorkspace?.isPersonal ?? true)}
          usePortalForPaginator={false}
          onRowClick={(row) => navigate(`/projects/${row.id}`)}
          enableRowSelection
          getRowId={(row) => (row as Project).id}
          showPagination={true}
          showPreviousNext={true}
          filterElement={({ selectedCount, selectedRows, clearSelection }) => (
            <div className="flex max-sm:flex-col max-sm:gap-3 md:items-center md:justify-between">
              <div className="flex max-sm:justify-between items-center gap-3">
                <SearchInput
                  placeholder="Search projects..."
                  containerClassName="w-[300px]"
                />
                <Select>
                  <SelectTrigger className="md:w-fit bg-white dark:bg-neutral-800/45 border-none shadow-none">
                    <div className="flex items-center gap-2">
                      <SelectValue placeholder="Filter" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                    <SelectItem value="onHold">On Hold</SelectItem>
                  </SelectContent>
                </Select>
                <BulkSelectionToolbar
                  selectedCount={selectedCount}
                  onClear={clearSelection}
                  onDelete={() => handleBulkDelete(selectedRows)}
                />
              </div>

              <div className="flex max-sm:justify-between items-center gap-3">
                <Button
                  onClick={() => setCreateProjectModalOpen(true)}
                  className="text-white flex items-center gap-2"
                >
                  <CirclePlus className="size-4" /> Create a project
                </Button>
              </div>
            </div>
          )}
          // pageSizeOptions={[5, 10, 25, 50, 100]}
          emptyStateTitle="No projects found"
          emptyStateSubtitle="Create a new project to get started."
        />
      </div>

      {createProjectModalOpen && (
        <CreateProjectModal
          open={createProjectModalOpen}
          onOpenChange={setCreateProjectModalOpen}
        />
      )}
    </>
  );
};

export default Projects;
