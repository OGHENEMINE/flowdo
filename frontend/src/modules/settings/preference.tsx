import { ReusableTabs } from "@/components/reusable-tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTheme, type Theme } from "@/hooks/use-theme";
import {
  applyAccentColor,
  type AccentColorPreference,
  type DashboardWidgetId,
  type DateFormatPreference,
  type LandingPagePreference,
  type TimeFormatPreference,
} from "@/lib/utils";
import { formatDate } from "@/utils/format-date";
import { usePreferenceStore } from "@/stores/preference.store";
import { CalendarClock, Check, LayoutGrid, SunMoon } from "lucide-react";
import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { ACCENT_COLORS } from "./data.tsx/preference";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";

const PREFERENCE_TABS = [
  {
    value: "dashboard",
    label: (
      <>
        <LayoutGrid className="h-4 w-4" />
        Dashboard
      </>
    ),
    contentProps: { className: "pt-4" },
  },
  {
    value: "dateTime",
    label: (
      <>
        <CalendarClock className="h-4 w-4" />
        Date & time
      </>
    ),
    contentProps: { className: "pt-4" },
  },
  {
    value: "appearance",
    label: (
      <>
        <SunMoon className="h-4 w-4" />
        Appearance
      </>
    ),
    contentProps: { className: "pt-4" },
  },
] as const;

const Preference = () => {
  const { theme, setTheme } = useTheme();
  const { isPersonal } = useActiveWorkspace();
  const {
    landingPage,
    accentColor,
    customAccentColor,
    timeFormat,
    dateFormat,
    widgets,
  } = usePreferenceStore(
    useShallow((state) => ({
      landingPage: state.landingPage,
      accentColor: state.accentColor,
      customAccentColor: state.customAccentColor,
      timeFormat: state.timeFormat,
      dateFormat: state.dateFormat,
      widgets: state.widgets,
    })),
  );
  const updatePreferences = usePreferenceStore(
    (state) => state.updatePreferences,
  );
  const toggleWidget = usePreferenceStore((state) => state.toggleWidget);

  const preview = useMemo(() => {
    const date = new Date();
    const start = new Date(date);
    start.setHours(14, 0, 0, 0);
    const end = new Date(date);
    end.setHours(16, 0, 0, 0);

    const preference = { dateFormat, timeFormat };

    return {
      date: formatDate(date, { preference }),
      start: formatDate(start, { display: "time", preference }),
      end: formatDate(end, { display: "time", preference }),
    };
  }, [dateFormat, timeFormat]);

  const setLandingPage = (value: LandingPagePreference) => {
    updatePreferences({ landingPage: value });
  };

  const setTimeFormat = (value: TimeFormatPreference) => {
    updatePreferences({ timeFormat: value });
  };

  const setDateFormat = (value: DateFormatPreference) => {
    updatePreferences({ dateFormat: value });
  };

  const setWidgetVisible = (widgetId: DashboardWidgetId, visible: boolean) => {
    toggleWidget(widgetId, visible);
  };

  const setThemePreference = (value: Theme) => {
    setTheme(value);
  };

  const setAccentColorPreference = (value: AccentColorPreference) => {
    applyAccentColor(value, customAccentColor);
    updatePreferences({ accentColor: value });
  };

  const setCustomAccentColorPreference = (value: string) => {
    applyAccentColor("custom", value);
    updatePreferences({ accentColor: "custom", customAccentColor: value });
  };

  return (
    <Card className="bg-card border-slate-200/70 dark:border-neutral-800 shadow-none">
      <CardHeader>
        <CardTitle>Preferences</CardTitle>
        <CardDescription>
          Customize your dashboard experience and appearance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReusableTabs
          tabs={[
            {
              ...PREFERENCE_TABS[0],
              content: (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        Default landing page
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Choose what opens first when you load the app.
                      </p>
                    </div>
                    <Select
                      value={landingPage}
                      onValueChange={(value) =>
                        setLandingPage(value as LandingPagePreference)
                      }
                    >
                      <SelectTrigger className="w-[220px]">
                        <SelectValue placeholder="Select a page" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dashboard">Dashboard</SelectItem>
                        <SelectItem value="projects">Projects</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Show/hide widgets</p>
                      <p className="text-sm text-muted-foreground">
                        Fine-tune what appears on your dashboard.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-6">
                        <div className="space-y-0.5">
                          <p className="text-sm">Overview cards</p>
                          <p className="text-xs text-muted-foreground">
                            Top project summary cards.
                          </p>
                        </div>
                        <Switch
                          checked={widgets.analytics}
                          onCheckedChange={(checked) =>
                            setWidgetVisible("analytics", checked)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-6">
                        <div className="space-y-0.5">
                          <p className="text-sm">Project analytics</p>
                          <p className="text-xs text-muted-foreground">
                            Tasks completed each day this week.
                          </p>
                        </div>
                        <Switch
                          checked={widgets.projectAnalytics}
                          onCheckedChange={(checked) =>
                            setWidgetVisible("projectAnalytics", checked)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-6">
                        <div className="space-y-0.5">
                          <p className="text-sm">Project progress</p>
                          <p className="text-xs text-muted-foreground">
                            Progress visualization widget.
                          </p>
                        </div>
                        <Switch
                          checked={widgets.projectProgress}
                          onCheckedChange={(checked) =>
                            setWidgetVisible("projectProgress", checked)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-6">
                        <div className="space-y-0.5">
                          <p className="text-sm">Reminders</p>
                          <p className="text-xs text-muted-foreground">
                            Upcoming meeting and quick actions.
                          </p>
                        </div>
                        <Switch
                          checked={widgets.reminders}
                          onCheckedChange={(checked) =>
                            setWidgetVisible("reminders", checked)
                          }
                        />
                      </div>
                      {!isPersonal && (
                        <div className="flex items-center justify-between gap-6">
                          <div className="space-y-0.5">
                            <p className="text-sm">Team collaboration</p>
                            <p className="text-xs text-muted-foreground">
                              Team activity widget.
                            </p>
                          </div>
                          <Switch
                            disabled={!isPersonal}
                            checked={!isPersonal && widgets.teamCollaboration}
                            onCheckedChange={(checked) =>
                              setWidgetVisible("teamCollaboration", checked)
                            }
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-6">
                        <div className="space-y-0.5">
                          <p className="text-sm">Project list</p>
                          <p className="text-xs text-muted-foreground">
                            Quick access to projects.
                          </p>
                        </div>
                        <Switch
                          checked={widgets.projectList}
                          onCheckedChange={(checked) =>
                            setWidgetVisible("projectList", checked)
                          }
                        />
                      </div>
                      <div className="flex items-center justify-between gap-6">
                        <div className="space-y-0.5">
                          <p className="text-sm">Time tracker</p>
                          <p className="text-xs text-muted-foreground">
                            Timer and countdown widget.
                          </p>
                        </div>
                        <Switch
                          checked={widgets.timeTracker}
                          onCheckedChange={(checked) =>
                            setWidgetVisible("timeTracker", checked)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              ...PREFERENCE_TABS[1],
              content: (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Date format</p>
                      <p className="text-sm text-muted-foreground">
                        Affects date previews and reminders.
                      </p>
                    </div>
                    <Select
                      value={dateFormat}
                      onValueChange={(value) =>
                        setDateFormat(value as DateFormatPreference)
                      }
                    >
                      <SelectTrigger className="w-[220px]">
                        <SelectValue placeholder="Select a date format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mdy">Jan 11, 2026</SelectItem>
                        <SelectItem value="dmy">11 Jan 2026</SelectItem>
                        <SelectItem value="ymd">2026-01-11</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Time format</p>
                      <p className="text-sm text-muted-foreground">
                        Choose 12-hour or 24-hour time.
                      </p>
                    </div>
                    <Select
                      value={timeFormat}
                      onValueChange={(value) =>
                        setTimeFormat(value as TimeFormatPreference)
                      }
                    >
                      <SelectTrigger className="w-[220px]">
                        <SelectValue placeholder="Select a time format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12h">02:00pm</SelectItem>
                        <SelectItem value="24h">14:00</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="rounded-lg border border-slate-200/70 bg-card px-4 py-3 dark:border-neutral-800">
                    <p className="text-sm font-medium">Preview</p>
                    <p className="text-sm text-muted-foreground">
                      {preview.date} · {preview.start} - {preview.end}
                    </p>
                  </div>
                </div>
              ),
            },
            {
              ...PREFERENCE_TABS[2],
              content: (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Theme</p>
                      <p className="text-sm text-muted-foreground">
                        Light, Dark, or follow your system setting.
                      </p>
                    </div>
                    <Select
                      value={theme}
                      onValueChange={(value) =>
                        setThemePreference(value as Theme)
                      }
                    >
                      <SelectTrigger className="w-[220px]">
                        <SelectValue placeholder="Select a theme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Accent color</p>
                      <p className="text-sm text-muted-foreground">
                        Controls primary accents (active text, indicators,
                        buttons).
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {ACCENT_COLORS.map(({ value, label, color }) => (
                        <Button
                          key={value}
                          type="button"
                          onClick={() =>
                            setAccentColorPreference(
                              value as AccentColorPreference,
                            )
                          }
                          title={`${label} color picker`}
                          variant="outline"
                          className="cursor-pointer p-0 group relative h-9 w-9 rounded-full transition-all hover:scale-105 hover:shadow-lg border-none outline-none"
                          style={{
                            backgroundColor: color,
                            border:
                              accentColor === value
                                ? `2px solid hsl(var(--background))`
                                : "2px solid transparent",
                            boxShadow:
                              accentColor === value
                                ? `0 0 0 2px hsl(var(--background)), 0 0 0 4px ${color}`
                                : "none",
                          }}
                        >
                          {accentColor === value && (
                            <Check className="absolute inset-0 m-auto size-5 text-white drop-shadow-md" />
                          )}
                        </Button>
                      ))}
                      <Button
                        type="button"
                        title="Custom color"
                        variant="outline"
                        className="cursor-pointer p-0 group relative h-9 w-9 rounded-full transition-all hover:scale-105 hover:shadow-lg border-none outline-none overflow-hidden"
                        style={{
                          backgroundImage:
                            "conic-gradient(from 180deg, #ff3b30, #ffcc00, #34c759, #00c7be, #007aff, #af52de, #ff3b30)",
                          border:
                            accentColor === "custom"
                              ? `2px solid hsl(var(--background))`
                              : "2px solid transparent",
                          boxShadow:
                            accentColor === "custom"
                              ? `0 0 0 2px hsl(var(--background)), 0 0 0 4px ${customAccentColor}`
                              : "none",
                        }}
                      >
                        <Input
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                          type="color"
                          value={customAccentColor}
                          onChange={(e) =>
                            setCustomAccentColorPreference(e.target.value)
                          }
                        />
                        {accentColor === "custom" && (
                          <Check className="absolute inset-0 m-auto size-5 text-white drop-shadow-md" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ),
            },
          ]}
          defaultValue="dashboard"
          paramName="preferenceTab"
          tabsListVariant="underline"
        />
      </CardContent>
    </Card>
  );
};

export default Preference;
