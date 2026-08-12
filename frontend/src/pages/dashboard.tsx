import { ReusableCard } from "@/components/reusable-card";
import { cn } from "@/lib/utils";
import { useDateFormatter } from "@/utils/format-date";
import { usePreferenceStore } from "@/stores/preference.store";
import { ArrowUpRight } from "lucide-react";
import TimeTrackerCard from "@/modules/dashboard/time-tracker-card";
import ProjectProgressCard from "@/modules/dashboard/project-progress-card";
import ProjectListCard from "@/modules/dashboard/project-list-card";
import TeamCollaborationCard from "@/modules/dashboard/team-collaboration-card";
import RemindersCard from "@/modules/dashboard/reminder-card";
import { Link, Navigate, useLocation } from "react-router";
import { buttonVariants } from "@/components/ui/button-variants";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";
import TaskAnalytics from "@/modules/dashboard/task-analytics";
import {
  ClipboardText,
  CpuSetting,
  Folder,
  Warning2
} from "iconsax-reactjs";
import { iconVariant } from "@/utils/icon-variant";


const projectCardAnalytics = [
  {
    title: "Total projects",
    value: 12,
    // The literal container. Folder2 carries a minus badge, which reads as
    // "remove a project" rather than "all of them".
    icon: iconVariant(Folder),
  },
  {
    title: "Ongoing projects",
    value: 8,
    // A pulse: running right now. The Timer glyphs say the same thing but
    // collide with the Time Tracker card further down the same page.
    icon: iconVariant(CpuSetting),
  },
  {
    title: "Total tasks",
    value: 4,
    icon: iconVariant(ClipboardText),
  },
  {
    title: "Overdue tasks",
    value: 4,
    // A missed date, which is what overdue is. Danger and Warning2 are generic
    // alarms, and an alarm drawn in the primary green reads as a contradiction.
    icon: iconVariant(Warning2),
  },
];

const Dashboard = () => {
  const workspace = useActiveWorkspace();
  const widgets = usePreferenceStore((state) => state.widgets);
  const formatDate = useDateFormatter();
  const isPersonalWorkspace = workspace?.isPersonal;

  const meetingDate = new Date();
  const meetingStart = new Date(meetingDate);
  meetingStart.setHours(14, 0, 0, 0);
  const meetingEnd = new Date(meetingDate);
  meetingEnd.setHours(16, 0, 0, 0);

  const meetingDateLabel = formatDate(meetingDate);
  const meetingStartLabel = formatDate(meetingStart, { display: "time" });
  const meetingEndLabel = formatDate(meetingEnd, { display: "time" });

  const showAnalytics = widgets.analytics;
  const showProjectProgress = widgets.projectProgress;
  const showReminders = widgets.reminders;
  const showTeamCollaboration =
    widgets.teamCollaboration && !isPersonalWorkspace;
  const showProjectList = widgets.projectList;
  const showTimeTracker = widgets.timeTracker;

  const hasTeamandProjectWidgets = showTeamCollaboration || showProjectProgress;

  const hasWidgetGrid =
    showProjectProgress ||
    showReminders ||
    showTimeTracker ||
    showProjectList ||
    showTeamCollaboration;
  const hasAnyWidgets = showAnalytics || hasWidgetGrid;

  return (
    <>
      <div className="flex max-sm:flex-col gap-y-4 max-sm:gap-3 md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your projects, tasks, and team activity in one place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* <Link
            to="/projects"
            className={cn(
              "text-white! rounded-lg flex items-center gap-2",
              buttonVariants({ variant: "default", size: "default" }),
            )}
          >
            <Plus className="size-4" /> Create a Project
          </Link> */}
          {/* <Button size="lg" variant="bulk" className="rounded-lg">
            Import Data
          </Button> */}
        </div>
      </div>

      {showAnalytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:my-3">
          {projectCardAnalytics.map((item) => (
            <ReusableCard
              key={item.title}
              icon={item.icon}
              title={
                <p className="text-sm text-muted-foreground">{item.title}</p>
              }
              action={
                <Link
                  to="/projects"
                  aria-label={`View ${item.title.toLowerCase()}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "icon" }),
                    "rounded-full text-muted-foreground",
                  )}
                >
                  <ArrowUpRight className="size-4" />
                </Link>
              }
            >
              <h2 className="font-bold text-2xl">{item.value}</h2>
            </ReusableCard>
          ))}
        </div>
      )}

      {hasAnyWidgets && (
        <div className="h-full w-full grid grid-cols-1 md:grid-cols-4 md:grid-rows-8 gap-3 my-3">
          {
            <div className="col-span-1 md:col-span-2 md:row-span-4">
              <TaskAnalytics />
            </div>
          }
          {showReminders && (
            <div className="md:row-span-4">
              <RemindersCard
                dateLabel={meetingDateLabel}
                startTime={meetingStartLabel}
                endTime={meetingEndLabel}
              />
            </div>
          )}
          {showProjectList && (
            <div className="md:row-span-5">
              <ProjectListCard />
            </div>
          )}
          {hasTeamandProjectWidgets && (
            // flex-col below md: the two cards share this row on a desktop, but
            // `w-full` on both inside a flex-row just makes them shrink to fit
            // it — at 375px that left Project Progress 110px of the 343 and the
            // gauge collapsed to a 52px radius. Stacking gives each the full
            // width instead.
            <div className="md:col-span-3 md:row-span-4 flex flex-col md:flex-row md:items-center gap-3">
              {showTeamCollaboration && (
                <div
                  className={cn("h-full w-full", {
                    "md:w-[60%]": showProjectProgress,
                  })}
                >
                  <TeamCollaborationCard />
                </div>
              )}
              {showProjectProgress && (
                <div
                  className={cn("h-full w-full", {
                    "md:w-[40%]": showTeamCollaboration,
                  })}
                >
                  <ProjectProgressCard />
                </div>
              )}
            </div>
          )}
          <div className="md:row-span-3 h-full">
            {showTimeTracker && <TimeTrackerCard />}
          </div>
        </div>
      )}

      {!hasAnyWidgets && (
        <div className="mt-6 rounded-xl border border-slate-200/70 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 px-5 py-4 text-sm text-muted-foreground">
          Enable dashboard widgets from Settings → Preferences.
        </div>
      )}
    </>
  );
};

export const DefaultLanding = () => {
  const landingPage = usePreferenceStore((state) => state.landingPage);
  const location = useLocation();
  if (landingPage === "projects" && location.pathname === "/") {
    return <Navigate to="/projects" replace />;
  }
  return <Dashboard />;
};

export default Dashboard;
