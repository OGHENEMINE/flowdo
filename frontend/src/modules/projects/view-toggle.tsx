import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutDashboard, List } from "lucide-react";
const ViewToggle = () => {
  return (
    <TabsList>
      <TabsTrigger
        className="dark:data-[state=active]:border-primary cursor-pointer data-[state=active]:bg-primary! data-[state=active]:text-white!"
        value="kanban"
      >
        <LayoutDashboard className="size-[18px]" />
      </TabsTrigger>
      <TabsTrigger
        className="dark:data-[state=active]:border-primary cursor-pointer data-[state=active]:bg-primary! data-[state=active]:text-white!"
        value="list"
      >
        <List className="size-[18px]" />
      </TabsTrigger>
    </TabsList>
  );
};

export default ViewToggle;
