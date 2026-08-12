import { ReusableTabs } from "@/components/reusable-tabs";
import KanbanView from "@/modules/projects/kanban-view";
import ListView from "@/modules/projects/list-view";
import ProjectHeader from "@/modules/projects/project-header";
import type { RowSelectionState } from "@tanstack/react-table";
import { useState } from "react";

const ProjectDetail = () => {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const selectedCount = Object.values(rowSelection).filter(Boolean).length;
  const clearSelection = () => setRowSelection({});

  const tabs = [
    {
      value: "kanban",
      label: "Kanban",
      content: <KanbanView />,
      contentProps: { className: "min-h-0 flex flex-col" },
    },
    {
      value: "list",
      label: "List",
      content: (
        <ListView
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
        />
      ),
      contentProps: { className: "min-h-0 flex flex-col" },
    },
  ] as const;

  return (
    <div className="flex flex-col h-full min-h-0">
      <ReusableTabs
        tabs={tabs}
        defaultValue="kanban"
        paramName="view"
        showTabsList={false}
        className="flex-1 flex flex-col min-h-0"
      >
        <div className="shrink-0">
          <ProjectHeader
            selectedCount={selectedCount}
            onClearSelection={clearSelection}
          />
        </div>
      </ReusableTabs>
    </div>
  );
};

export default ProjectDetail;
