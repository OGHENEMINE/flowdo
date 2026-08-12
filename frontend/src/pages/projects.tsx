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
import { useFetchProjects } from "@/services/project/project.query";
import { Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { useNavigate } from "react-router";

const Projects = () => {
  const navigate = useNavigate();
  const activeWorkspace = useActiveWorkspace();
  const [createProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState("");

  // Stable so SearchInput's debounce effect doesn't re-fire every render — and a
  // new term resets to page one in the same update, so no stale-page request
  // slips out before the reset. SearchInput debounces these calls for us.
  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const { data, isLoading } = useFetchProjects(activeWorkspace?.id ?? "", {
    page,
    limit,
    // Omitted when empty so the query key and request match "no search" exactly.
    search: search || undefined,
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
          filterElement={({ selectedCount, clearSelection }) => (
            <div className="flex max-sm:flex-col max-sm:gap-3 md:items-center md:justify-between">
              <div className="flex max-sm:justify-between items-center gap-3">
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

              <div className="flex max-sm:justify-between items-center gap-3">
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
