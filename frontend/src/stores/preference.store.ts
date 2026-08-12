import type {
  DashboardWidgetId,
  Preferences,
} from "@/types/preference.type";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// =======================
// 📦 CONSTANTS & DEFAULTS
// =======================

const DEFAULT_PREFERENCES: Preferences = {
  landingPage: "dashboard",
  theme: "system",
  accentColor: "default",
  customAccentColor: "#3b82f6",
  timeFormat: "12h",
  dateFormat: "mdy",
  widgets: {
    analytics: true,
    projectAnalytics: true,
    projectProgress: true,
    reminders: true,
    teamCollaboration: true,
    projectList: true,
    timeTracker: true,
  },
};

// =======================
// 🏪 STORE TYPE
// =======================

type PreferenceStore = Preferences & {
  /** Replace all preferences with new values */
  setPreferences: (preferences: Preferences) => void;

  /** Update specific preferences (deep merge for widgets) */
  updatePreferences: (patch: Partial<Preferences>) => void;

  /** Toggle visibility of a specific dashboard widget */
  toggleWidget: (widgetId: DashboardWidgetId, visible: boolean) => void;

  /** Reset all preferences to default values */
  resetPreferences: () => void;
};

// =======================
// 🎯 ZUSTAND STORE
// =======================

export const usePreferenceStore = create<PreferenceStore>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setPreferences: (preferences) => {
        set(preferences);
      },
      updatePreferences: (patch) => {
        set((state) => ({
          ...state,
          landingPage: patch.landingPage ?? state.landingPage,
          theme: patch.theme ?? state.theme,
          accentColor: patch.accentColor ?? state.accentColor,
          customAccentColor: patch.customAccentColor ?? state.customAccentColor,
          timeFormat: patch.timeFormat ?? state.timeFormat,
          dateFormat: patch.dateFormat ?? state.dateFormat,
          widgets: patch.widgets
            ? {
                ...state.widgets,
                ...patch.widgets,
              }
            : state.widgets,
        }));
      },
      toggleWidget: (widgetId, visible) => {
        set((state) => ({
          widgets: {
            ...state.widgets,
            [widgetId]: visible,
          },
        }));
      },
      resetPreferences: () => {
        set(DEFAULT_PREFERENCES);
      },
    }),
    {
      name: "flowdo-preferences-v1",
      storage: createJSONStorage(() => localStorage),
      // The default merge is shallow, which means a persisted `widgets` object
      // replaces the defaults wholesale rather than filling in around them.
      // Anyone who saved preferences before a widget existed would then read
      // `undefined` for it — off, and an uncontrolled Switch in settings.
      // Merging one level deeper lets a newly added widget fall back to its
      // default while keeping every choice the user has actually made.
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<Preferences>;
        return {
          ...current,
          ...saved,
          widgets: { ...current.widgets, ...saved.widgets },
        };
      },
    }
  )
);
