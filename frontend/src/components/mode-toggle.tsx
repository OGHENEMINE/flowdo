import { Button } from "./ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

const ModeToggle = ({ className }: { className?: string }) => {
  const { setTheme, theme } = useTheme();

  return (
    <Button
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      size="icon-sm"
      variant="outline"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className={`bg-primary hover:bg-primary/90 hover:dark:bg-primary/90 dark:bg-primary hover:text-white text-white border-slate-100/70 dark:border-neutral-800 cursor-pointer ${className}`}
    >
      {theme === "dark" ? (
        <Sun className="size-4" strokeWidth={2.5} />
      ) : (
        <Moon className="size-4" strokeWidth={2.5} />
      )}
    </Button>
  );
};

export default ModeToggle;
