import {
  Calendar2,
  Chart,
  FolderOpen,
  Icon,
  Profile2User,
  Setting,
  TaskSquare,
} from 'iconsax-reactjs';
import { LogOut, type LucideIcon } from 'lucide-react';

/**
 * A navigable sidebar row. Iconsax specifically, not `Icon | LucideIcon`: the
 * sidebar swaps these between the Bold and Linear weights to mark the active
 * page, and `variant` is a prop only Iconsax has — on the union, passing it is
 * a type error, and at runtime React would forward it to the DOM.
 */
export type SidebarNavItem = {
  label: string;
  href: string | null;
  icon: Icon;
};

/** The footer's action rows, which stay Lucide and carry no weight switch. */
export type SidebarActionItem = {
  label: string;
  href: string | null;
  icon: LucideIcon;
};

export const sidebarMenuItems: SidebarNavItem[] = [
  {
    label: 'Dashboard',
    href: '/',
    icon: Chart,
  },
  {
    label: 'Projects',
    href: '/projects',
    icon: FolderOpen,
  },
  {
    label: 'Tasks',
    href: '/tasks',
    // TaskSquare, not Lucide's FolderKanban this was commented out with:
    // `icon` is Iconsax's `Icon` so the sidebar can swap Linear/Bold to mark the
    // active row, and a Lucide component has no `variant` to swap.
    icon: TaskSquare,
  },
  {
    label: 'Calendar',
    href: '/calendar',
    icon: Calendar2,
  },
  {
    label: 'Team',
    href: '/team',
    icon: Profile2User,
  },
];

export const sidebarGeneralItems: SidebarNavItem[] = [
  {
    label: 'Settings',
    href: '/settings',
    icon: Setting,
  },
];

export const sidebarFooterItems: SidebarActionItem[] = [
  {
    label: 'Log Out',
    href: null,
    icon: LogOut,
  },
];
