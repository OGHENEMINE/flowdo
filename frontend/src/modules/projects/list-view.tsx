import { DataTable } from "@/components/data-table";
import type { OnChangeFn, RowSelectionState } from "@tanstack/react-table";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import { useFetchTaskList } from "@/services/task/task.query";
import type { Task } from "@/services/task/task.type";
import { parseAsString, useQueryState } from "nuqs";
import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { listViewColumns } from "./data/list-view-column";
import TaskDetailModal from "../tasks/modals/task-detail";

const ListView = ({
  rowSelection,
  onRowSelectionChange,
}: {
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
}) => {
  const { projectId } = useParams();
  const activeWorkspace = useActiveWorkspace();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [openedTask, setOpenedTask] = useState<Task | null>(null);
  const [search] = useQueryState("search", parseAsString.withDefault(""));

  // The header owns the search box and writes ?search=; a new term has to send
  // the table back to page one, or you can land past the last page of results.
  // Done during render by comparing against the term the current page belongs to
  // — React's recommended alternative to a setState-in-effect.
  const [pagedSearch, setPagedSearch] = useState(search);
  if (search !== pagedSearch) {
    setPagedSearch(search);
    setPage(1);
  }

  // Memoized because react-table takes `columns` as a stable reference — rebuilt
  // every render, it tears down and remounts the table on each keystroke above.
  const columns = useMemo(() => listViewColumns({ onViewTask: setOpenedTask }), []);

  const { data, isLoading } = useFetchTaskList(activeWorkspace?.id ?? "", {
    projectId,
    page,
    limit,
    // Omitted when empty so the query key and request match "no search" exactly.
    search: search || undefined,
  });

  const tasks = data?.tasks ?? [];
  const pagination = data?.pagination;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <DataTable
        data={tasks}
        columns={columns}
        fillHeight
        onRowClick={setOpenedTask}
        usePortalForPaginator={false}
        isLoading={isLoading}
        enableRowSelection
        getRowId={(row) => row.id}
        rowSelection={rowSelection}
        onRowSelectionChange={onRowSelectionChange}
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
        emptyStateTitle="No tasks found"
        emptyStateSubtitle="Add a new task to get started."
      />

      {openedTask && (
        <TaskDetailModal
          open
          onOpenChange={(next) => !next && setOpenedTask(null)}
          task={openedTask}
        />
      )}
    </div>
  );
};

export default ListView;
