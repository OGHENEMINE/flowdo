import type {
  DashboardWidgetId,
  Preferences,
} from "@/types/preference.type";
import { createWithEqualityFn } from "zustand/traditional";
import { persist, createJSONStorage } from "zustand/middleware";
import { shallow } from "zustand/shallow";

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

export const usePreferenceStore = createWithEqualityFn<PreferenceStore>()(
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
    }
  ),
  shallow
);
