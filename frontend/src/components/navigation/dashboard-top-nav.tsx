import SearchInput from '@/components/form/search-input';
import ModeToggle from '../mode-toggle';
import UserMenu from '@/modules/navigation/dashboard-top-nav/user-menu';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

// Notifications are parked until there is a service behind them. Restore the
// import, the button below, and the `Notifications` cases in e2e/top-nav.spec.ts
// together with it — a bell that opens nothing, or carries a fabricated count,
// is worse than no bell.
// import { Bell } from "lucide-react";
// import { Button } from "../ui/button";
// import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const TopNavigation = () => {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <SearchInput
        shortcut="mod+k"
        label="Search tasks, projects and teams"
        placeholder="Search tasks, projects, teams…"
        containerClassName="max-sm:hidden h-10 min-w-0 flex-1 py-0 sm:max-w-xs"
      />

      {/* One 40px row: the theme toggle, a rule, then the account trigger. */}
      <div className="flex shrink-0 items-center gap-1 max-sm:flex-1 max-sm:justify-end">
        {/* <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Notifications"
              variant="ghost"
              size="icon-lg"
              className="cursor-pointer rounded-lg text-muted-foreground hover:text-foreground"
            >
              <Bell aria-hidden="true" strokeWidth={1.8} className="size-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Notifications</TooltipContent>
        </Tooltip> */}

        <Button
          aria-label="Search button"
          size="icon-lg"
          variant="ghost"
          // onClick={() => setTheme(isDark ? "light" : "dark")}
          className={cn(
            'text-muted-foreground hover:text-foreground cursor-pointer rounded-lg md:hidden'
            // className,
          )}
        >
          <Search className="size-5" />
        </Button>

        <ModeToggle />
        <div className="bg-border mx-1 h-6 w-px shrink-0" />
        <UserMenu />
      </div>
    </div>
  );
};

export default TopNavigation;
