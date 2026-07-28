import { Bell, LogOut, MoreVertical, Search, User, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../ui/button";
import ModeToggle from "../mode-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Link } from "react-router";
import SwitchWorkspace from "@/modules/navigation/dashboard-top-nav/switch-workspace";

const TopNavigation = () => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isMac = useMemo(() => {
    if (typeof navigator === "undefined") return false;
    return /Mac|iPhone|iPad/.test(navigator.userAgent);
  }, []);
  const shortcutType: "cmd" | "ctrl" = isMac ? "cmd" : "ctrl";
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const isShortcut =
        (isMac && event.metaKey && key === "f") ||
        (!isMac && event.ctrlKey && key === "f");

      if (isShortcut) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMac]);

  return (
    <div className="flex items-center justify-between w-full">
      <div className="flex items-center gap-2 rounded-full bg-white dark:dark:bg-neutral-800/45 p-2.5 w-xs border border-slate-100/70 dark:border-neutral-800">
        <Search className="size-5 text-muted-foreground" />
        <input
          ref={inputRef}
          onChange={(e) => setSearchQuery(e.target.value)}
          name="app-search"
          id="app-search"
          value={searchQuery}
          placeholder="Search task, project, team"
          className="w-full border-none bg-transparent dark:placeholder:text-foreground text-sm outline-none"
        />
        {searchQuery.trim().length > 0 && (
          <button className="cursor-pointer" onClick={() => setSearchQuery("")}>
            <X className="size-3 text-muted-foreground" />
          </button>
        )}
        <kbd className="hidden items-center gap-0.5 rounded bg-slate-100 dark:bg-neutral-800 px-1 py-0.5 text-[10px] font-medium text-gray-500/80 dark:text-foreground sm:flex">
          {shortcutType === "cmd" ? (
            <>
              <span>⌘</span>
              <span>F</span>
            </>
          ) : (
            <>
              <span>Ctrl</span>
              <span>F</span>
            </>
          )}
        </kbd>
      </div>
      <div className="flex items-center gap-2">
        <Button
          title="Notifications"
          variant="outline"
          size="icon-sm"
          className="bg-primary hover:bg-primary/90 hover:dark:bg-primary/90 dark:bg-primary hover:text-white text-white border-slate-100/70 dark:border-neutral-800 cursor-pointer"
        >
          <Bell className="size-4" strokeWidth={2.5} />
        </Button>
        <ModeToggle />
        <SwitchWorkspace />
           <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              title="Account menu"
              variant="ghost"
              size="icon-sm"
              className="cursor-pointer hover:bg-primary/90 text-muted-foreground hover:text-white"
            >
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 p-2 bg-card! border-slate-200/70 dark:border-neutral-800">
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/settings" className="flex items-center gap-2">
                <User className="size-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              className="cursor-pointer"
            >
              <LogOut className="size-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>     
      </div>
    </div>
  );
};

export default TopNavigation;
