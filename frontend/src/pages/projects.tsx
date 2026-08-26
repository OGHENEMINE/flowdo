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
import { SortMenu } from "@/components/sort-menu";
import { useFetchProjects } from "@/services/project/project.query";
import type { ProjectSortField } from "@/services/project/project.type";
import type { SortingState } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router";

// The fields the backend will actually order on, in the order the mobile menu
// lists them. Each id is also the table column's id, so the column headers and
// the menu drive one sorting state. Members and Progress are left out: the
// column headers opt out of sorting for the same reason.
const SORT_FIELDS: { id: ProjectSortField; label: string }[] = [
  { id: "name", label: "Name" },
  { id: "status", label: "Status" },
  { id: "totalTasks", label: "Tasks" },
  { id: "dueDate", label: "Due date" },
];

const Projects = () => {
  const navigate = useNavigate();
  const activeWorkspace = useActiveWorkspace();
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleSortingChange = useCallback((next: SortingState) => {
    setSorting(next);
    setPage(1);
  }, []);

  const activeSort = sorting[0];

  const { data, isLoading } = useFetchProjects(activeWorkspace?.id ?? "", {
    page,
    limit,
    search: search || undefined,
    sortBy: activeSort ? (activeSort.id as ProjectSortField) : undefined,
    sortOrder: activeSort ? (activeSort.desc ? "desc" : "asc") : undefined,
  });

  const projects = data?.projects ?? [];
  const pagination = data?.pagination;

  return (
    <>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Manage your projects, tasks, and team activity in one place.
          </p>
        </div>

        <DataTable
          data={projects}
          columns={projectColumns(activeWorkspace?.isPersonal ?? true)}
          usePortalForPaginator={false}
          onRowClick={(row) => navigate(`/projects/${row.id}`)}
          enableRowSelection
          getRowId={(row) => row.id}
          isLoading={isLoading}
          showPagination={true}
          showPreviousNext={true}
          currentPage={pagination?.page ?? page}
          totalPages={pagination?.totalPages ?? 0}
          totalItems={pagination?.total ?? 0}
          pageSize={limit}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setLimit(size);
            setPage(1);
          }}
          sorting={sorting}
          onSortingChange={handleSortingChange}
          filterElement={({ selectedCount, clearSelection }) => (
            <div className="flex max-sm:flex-col max-sm:gap-3 md:items-center md:justify-between">
              <div className="flex flex-wrap max-sm:justify-between items-center gap-3">
                <SearchInput
                  placeholder="Search projects…"
                  containerClassName="w-[300px]"
                  defaultValue={search}
                  onValueChange={handleSearchChange}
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
                {/* No `onDelete` until the backend exposes a DELETE route —
                    the toolbar hides the destructive item when it's omitted,
                    rather than offering a button that does nothing. */}
                <BulkSelectionToolbar
                  selectedCount={selectedCount}
                  onClear={clearSelection}
                />
              </div>

              <div className="flex items-center gap-3">
                <SortMenu
                  className="md:hidden"
                  fields={SORT_FIELDS}
                  sorting={sorting}
                  onSortingChange={handleSortingChange}
                />

                <Button
                  onClick={() => setCreateProjectModalOpen(true)}
                  className="text-white flex items-center gap-2"
                >
                  <Plus className="size-4" /> Create a project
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
