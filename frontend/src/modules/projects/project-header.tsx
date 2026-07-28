import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePickerWithRange } from "@/components/date-range-picker";
import { Label } from "@/components/ui/label";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import ViewToggle from "@/modules/projects/view-toggle";
import { ListFilter, Plus, Search, X } from "lucide-react";
import { useRef, useState } from "react";

const ProjectHeader = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const activeWorkspace = useActiveWorkspace();
  const isPersonal = activeWorkspace?.isPersonal ?? true;

  const handleClearSearch = () => {
    setSearchQuery("");
    searchInputRef.current?.blur();
  };
  return (
    <div className="">
      {/* Project Header */}
      <div className="text-sm space-y-0.5 text-muted-foreground">
        {/* Project Title and Status Badge */}
        <h1 className="font-bold text-base flex items-center gap-2 text-foreground">
          Portfolio Website{" "}
          <Badge variant="outline" className="border-green-500 text-green-500 bg-green-600/10">Active</Badge>
        </h1>
        {/* Project Description */}
        <p className="">Build and deploy my personal developer portfolio</p>
        <p className="text-xs">
          12 Tasks <span className="text-foreground mx-1">•</span> 7 Completed{" "}
          <span className="text-foreground mx-1">•</span> Due Feb 20, 2026{" "}
          <span className="text-foreground mx-1">•</span> 58% Complete
        </p>
      </div>
      {/* Search and Tabs Section */}
      <div className="flex w-full max-sm:flex-col max-sm:gap-4 items-center justify-between my-3">
        <div className="flex items-center max-sm:justify-between md:gap-3 w-full">
          <ViewToggle />
          <DatePickerWithRange className="text-primary!"/>
          {!isPersonal && (
            <div className="flex items-center gap-2">
              <Button variant="outline" className="flex items-center gap-2">
                <ListFilter className="size-4" />
                Filter
              </Button>
            </div>
          )}
        </div>

        {/* Tabs for Kanban and List views */}
        <div className="flex max-sm:flex-col items-center max-sm:justify-between max-sm:w-full gap-3">
          {/* Search Input */}
          <div className="flex items-center md:gap-2 rounded-full bg-white dark:bg-neutral-800/45 p-3 w-full md:w-72 border border-slate-100/70 dark:border-neutral-800">
            <Search className="size-4 text-muted-foreground" />
            <Label className="sr-only">Search</Label>
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks..."
              className="w-full border-none bg-transparent dark:placeholder:text-foreground text-sm outline-none"
            />
            {searchQuery.trim().length > 0 && (
              <button className="cursor-pointer" onClick={handleClearSearch}>
                <X className="size-4 text-muted-foreground" />
              </button>
            )}
          </div>
          <Button className="max-sm:ml-auto cursor-pointer text-white">
            <Plus />
            New task
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectHeader;
