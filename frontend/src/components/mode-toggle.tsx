import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { useTheme } from "@/hooks/use-theme";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";

const ModeToggle = ({ className }: { className?: string }) => {
  const { setTheme, theme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={label}
          size="icon-lg"
          variant="ghost"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          className={cn(
            "cursor-pointer rounded-lg text-muted-foreground hover:text-foreground",
            className,
          )}
        >
          {/* 1.8, matching the sidebar's nav icons — Lucide's default 2 reads
              heavy at this size and both themes have to land on one weight so
              the button doesn't change density when it flips. */}
          {isDark ? (
            <Sun aria-hidden="true" className="size-5" strokeWidth={1.8} />
          ) : (
            <Moon aria-hidden="true" className="size-5" strokeWidth={1.8} />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};

export default ModeToggle;
