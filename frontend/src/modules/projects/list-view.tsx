import { DataTable } from "@/components/data-table";
import { ListViewColumn } from "./data/list-view-column";
import { fakeTasks } from "./data/task";

const ListView = () => {
  return (
    <div>
      <DataTable
        data={fakeTasks || []}
        columns={ListViewColumn}
        usePortalForPaginator={false}
        // onRowClick={(row) => navigate(`/projects/${row.id}`)}
        showPagination={true}
        showPreviousNext={true}
        // filterElement={
        //   <div className="flex items-center justify-between">
        //     <div className="w-80 flex items-center relative border rounded-md gap-2 bg-muted px-3">
        //       <Search className="size-4" />
        //       <div className="w-full">
        //         <Label className="sr-only">Search</Label>
        //         <Input
        //           className="border-none outline-none bg-transparent! px-0 py-0"
        //           placeholder="Search project..."
        //         />
        //       </div>
        //     </div>

        //     <div className="flex items-center gap-3">
        //       <Select>
        //         <SelectTrigger className="w-full">
        //           <div className="flex items-center gap-2">
        //             <ListFilter className="size-4" />
        //             <SelectValue placeholder="Filter" />
        //           </div>
        //         </SelectTrigger>
        //         <SelectContent>
        //           <SelectItem value="active">Active</SelectItem>
        //           <SelectItem value="completed">Completed</SelectItem>
        //           <SelectItem value="archived">Archived</SelectItem>
        //           <SelectItem value="onHold">On Hold</SelectItem>
        //         </SelectContent>
        //       </Select>
        //       <Button className="text-white flex items-center gap-1">
        //         <Plus className="size-5" /> Create a project
        //       </Button>
        //     </div>
        //   </div>
        // }
        // pageSizeOptions={[5, 10, 25, 50, 100]}
        emptyStateTitle="No tasks found"
        emptyStateSubtitle="Add a new task to get started."
      />
    </div>
  );
};

export default ListView;
