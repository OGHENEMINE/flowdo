import type { Theme } from "@/hooks/use-theme";

export type LandingPagePreference = "dashboard" | "projects";
export type TimeFormatPreference = "12h" | "24h";
export type DateFormatPreference = "mdy" | "dmy" | "ymd";
export type DashboardWidgetId =
  | "analytics"
  // The four summary cards along the top. Distinct from `projectAnalytics`,
  // which is the weekly completion chart below them.
  | "projectAnalytics"
  | "projectProgress"
  | "reminders"
  | "teamCollaboration"
  | "projectList"
  | "timeTracker";

export type AccentColorPreference =
  | "default"
  | "blue"
  | "emerald"
  | "orange"
  | "red"
  | "custom";

export type Preferences = {
  landingPage: LandingPagePreference;
  theme: Theme;
  accentColor: AccentColorPreference;
  customAccentColor: string;
  timeFormat: TimeFormatPreference;
  dateFormat: DateFormatPreference;
  widgets: Record<DashboardWidgetId, boolean>;
};
