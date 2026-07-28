import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PenLine } from "lucide-react";
import { menuItems } from "./data.tsx/preference";
import { cn } from "@/lib/utils";
import type { Dispatch, SetStateAction } from "react";
import { ScrollArea } from "@radix-ui/react-scroll-area";
import { useAuthStore } from "@/stores/auth.store";

const SettingSidebar = ({
  activePage,
  setActivePage,
}: {
  activePage: string;
  setActivePage: Dispatch<SetStateAction<string>>;
}) => {
  const { user } = useAuthStore();
  return (
    <div className="col-span-2 bg-card border border-slate-200/70 dark:border-neutral-800 p-5 h-full rounded-xl">
      <div className="text-center">
        <div className="relative mx-auto w-fit">
          <Avatar className="size-28 mx-auto border border-slate-200/70 dark:border-neutral-800">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
          <Button
            type="button"
            size="icon-sm"
            className="absolute bottom-1 right-1 rounded-full bg-primary text-white hover:bg-primary"
          >
            <PenLine className="size-4" />
          </Button>
        </div>
        <p className="mt-1 font-medium">
          {user?.firstname || user?.lastname
            ? `${user?.firstname} ${user?.lastname}`
            : "N/A User"}
        </p>
        <p className="text-xs text-muted-foreground">{user?.email ?? "---"}</p>
      </div>
      <ScrollArea>
        <div className="mt-5 space-y-1">
          {menuItems.map((item) => (
            <Button
              key={item.label}
              variant="ghost"
              onClick={() => setActivePage(item.label)}
              className={cn(
                "w-full justify-start cursor-pointer relative overflow-hidden group",
                "transition-all duration-200 ease-in-out",
                {
                  "text-primary hover:bg-transparent! hover:text-primary font-medium rounded-md":
                    item.label === activePage,
                  "text-muted-foreground/70 font-normal hover:text-foreground hover:bg-muted/50":
                    item.label !== activePage,
                },
              )}
            >
              {/* Icon with animation */}
              <item.icon
                className={cn(
                  "size-[18px] mr-2 transition-all duration-200",
                  item.label === activePage
                    ? "scale-110"
                    : "scale-100 group-hover:scale-105",
                )}
              />

              {/* Label with smooth transition */}
              <span className="transition-all duration-200">{item.label}</span>

              {/* Hover effect background */}
              {item.label !== activePage && (
                <span className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 -z-10" />
              )}
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default SettingSidebar;
