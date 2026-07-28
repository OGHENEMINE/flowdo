import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  Users
} from "lucide-react";

export type SidebarNavItem = {
  label: string;
  href: string | null;
  icon: LucideIcon;
};

export const sidebarMenuItems: SidebarNavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    label: "Calendar",
    href: "/calendar",
    icon: CalendarDays,
  },
  {
    label: "Team",
    href: "/team",
    icon: Users,
  },
];

export const sidebarGeneralItems: SidebarNavItem[] = [
  {
    label: "Settings",    
    href: "/settings",
    icon: Settings,
  },
];

export const sidebarFooterItems: SidebarNavItem[] = [
  {
    label: "Log Out",
    href: null,
    icon: LogOut,
  },
];
