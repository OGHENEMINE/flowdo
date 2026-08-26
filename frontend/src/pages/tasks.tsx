import { BulkSelectionToolbar } from '@/components/bulk-selection-toolbar';
import { DataTable } from '@/components/data-table';
import SearchInput from '@/components/form/search-input';
import { Button } from '@/components/ui/button';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { taskColumns } from '@/modules/tasks/data/column';
import CreateTaskModal from '@/modules/tasks/modals/create-task';
import TaskDetailModal from '@/modules/tasks/modals/task-detail';
import { useFetchTaskList } from '@/services/task/task.query';
import type { Task } from '@/services/task/task.type';
import { Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

const Tasks = () => {
  const activeWorkspace = useActiveWorkspace();
  const [createTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  const [openedTask, setOpenedTask] = useState<Task | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState('');

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  // Memoized because react-table takes `columns` as a stable reference — rebuilt
  // every render, it tears down and remounts the table on each keystroke above.
  const columns = useMemo(() => taskColumns({ onViewTask: setOpenedTask }), []);

  const { data, isLoading } = useFetchTaskList(activeWorkspace?.id ?? '', {
    page,
    limit,
    search: search || undefined,
  });

  const tasks = data?.tasks ?? [];
  const pagination = data?.pagination;

  return (
    <>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground text-sm">
            Every task across your workspace, whether or not it belongs to a
            project.
          </p>
        </div>

        <DataTable
          data={tasks}
          columns={columns}
          usePortalForPaginator={false}
          onRowClick={setOpenedTask}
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
              <div className="flex items-center gap-3 max-sm:justify-between">
                <SearchInput
                  placeholder="Search tasks…"
                  containerClassName="w-[300px]"
                  defaultValue={search}
                  onValueChange={handleSearchChange}
                />
                {/* No `onDelete` until the backend exposes a DELETE route —
                    the toolbar hides the destructive item when it's omitted,
                    rather than offering a button that does nothing. */}
                <BulkSelectionToolbar
                  selectedCount={selectedCount}
                  onClear={clearSelection}
                />
              </div>

              <div className="flex items-center gap-3 max-sm:justify-between">
                <Button
                  onClick={() => setCreateTaskModalOpen(true)}
                  className="flex items-center gap-2 text-white"
                >
                  <Plus className="size-4" /> Create a task
                </Button>
              </div>
            </div>
          )}
          emptyStateTitle="No tasks found"
          emptyStateSubtitle="Add a new task to get started."
        />
      </div>

      {createTaskModalOpen && (
        <CreateTaskModal
          open={createTaskModalOpen}
          onOpenChange={setCreateTaskModalOpen}
        />
      )}

      {openedTask && (
        <TaskDetailModal
          open
          onOpenChange={(next) => !next && setOpenedTask(null)}
          task={openedTask}
        />
      )}
    </>
  );
};

export default Tasks;
