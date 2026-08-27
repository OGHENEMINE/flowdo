import { TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, List } from 'lucide-react';

const ViewToggle = () => {
  return (
    <TabsList>
      <TabsTrigger
        className="dark:data-[state=active]:border-primary data-[state=active]:bg-primary! cursor-pointer px-3 data-[state=active]:text-white!"
        value="kanban"
        aria-label="Kanban view"
      >
        <LayoutDashboard className="size-4.5" aria-hidden="true" />
      </TabsTrigger>
      <TabsTrigger
        className="dark:data-[state=active]:border-primary data-[state=active]:bg-primary! cursor-pointer px-3 data-[state=active]:text-white!"
        value="list"
        aria-label="List view"
      >
        <List className="size-4.5" aria-hidden="true" />
      </TabsTrigger>
    </TabsList>
  );
};

export default ViewToggle;
