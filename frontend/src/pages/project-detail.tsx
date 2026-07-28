import { ReusableTabs } from "@/components/reusable-tabs";
import KanbanView from "@/modules/projects/kanban-view";
import ListView from "@/modules/projects/list-view";
import ProjectHeader from "@/modules/projects/project-header";

const VIEW_TABS = [
  { value: "kanban", label: "Kanban", content: <KanbanView /> },
  { value: "list", label: "List", content: <ListView /> },
] as const;

const ProjectDetail = () => {
  return (
    <div className="flex flex-col h-full">
      <ReusableTabs
        tabs={VIEW_TABS}
        defaultValue="kanban"
        paramName="view"
        // ProjectHeader renders its own icon-based ViewToggle as the trigger UI.
        showTabsList={false}
        className="flex-1 flex flex-col"
      >
        <ProjectHeader />
      </ReusableTabs>
    </div>
  );
};

export default ProjectDetail;
