import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardAction,
} from "@/components/ui/card";
import { cn, formatDate, formatTimeOfDay } from "@/lib/utils";
import { usePreferenceStore } from "@/stores/preference.store";
import { ArrowUpRight, CirclePlus } from "lucide-react";
import TimeTrackerCard from "@/modules/dashboard/time-tracker-card";
import ProjectProgressCard from "@/modules/dashboard/project-progress-card";
import ProjectListCard from "@/modules/dashboard/project-list-card";
import TeamCollaborationCard from "@/modules/dashboard/team-collaboration-card";
import RemindersCard from "@/modules/dashboard/reminder-card";
import { Link, Navigate, useLocation } from "react-router";
import { shallow } from "zustand/shallow";
import { buttonVariants } from "@/components/ui/button-variants";
import { useActiveWorkspace } from "@/hooks/use-active-workspace";

const projectCardAnalytics = [
  {
    title: "Total projects",
    value: 12,
    // icon: Plus,
  },
  {
    title: "Ongoing projects",
    value: 8,
  },
  {
    title: "Completed projects",
    value: 4,
  },
  {
    title: "Pending projects",
    value: 4,
  },
];

const Dashboard = () => {
  const workspace = useActiveWorkspace();
  const { dateFormat, timeFormat, widgets } = usePreferenceStore(
    (state) => ({
      dateFormat: state.dateFormat,
      timeFormat: state.timeFormat,
      widgets: state.widgets,
    }),
    shallow,
  );
  const isPersonalWorkspace = workspace?.isPersonal;

  const meetingDate = new Date();
  const meetingStart = new Date(meetingDate);
  meetingStart.setHours(14, 0, 0, 0);
  const meetingEnd = new Date(meetingDate);
  meetingEnd.setHours(16, 0, 0, 0);

  const meetingDateLabel = formatDate(meetingDate, dateFormat);
  const meetingStartLabel = formatTimeOfDay(meetingStart, timeFormat);
  const meetingEndLabel = formatTimeOfDay(meetingEnd, timeFormat);

  const showAnalytics = widgets.analytics;
  const showProjectProgress = widgets.projectProgress;
  const showReminders = widgets.reminders;
  const showTeamCollaboration = widgets.teamCollaboration && !isPersonalWorkspace;
  const showProjectList = widgets.projectList;
  const showTimeTracker = widgets.timeTracker;

  const hasLeftColumn =
    showProjectProgress || showReminders || showTeamCollaboration;
  const hasRightColumn = showProjectList || showTimeTracker;
  const hasAnyWidgets = showAnalytics || hasLeftColumn || hasRightColumn;

  // The Project Progress + Reminders sub-row. When `fill` is true the row (and
  // the cards inside it) stretch to the full height of their grid cell — used
  // when the row shares a grid row with the Projects card so their heights match.
  const renderProgressReminders = (fill: boolean) =>
    (showProjectProgress || showReminders) && (
      <div
        className={cn(
          "grid grid-cols-1 md:grid-cols-3 max-sm:gap-y-4 md:gap-3",
          fill ? "md:h-full md:auto-rows-fr" : "shrink-0",
        )}
      >
        {showProjectProgress && (
          <div
            className={cn(
              "md:h-full",
              showReminders ? "md:col-span-2" : "md:col-span-3",
            )}
          >
            <ProjectProgressCard showTeamCollaboration={showTeamCollaboration} />
          </div>
        )}
        {showReminders && (
          <div
            className={cn(
              "md:h-full",
              showProjectProgress ? "md:col-span-1" : "md:col-span-3",
            )}
          >
            <RemindersCard
              dateLabel={meetingDateLabel}
              startTime={meetingStartLabel}
              endTime={meetingEndLabel}
              showTeamCollaboration={showTeamCollaboration}
            />
          </div>
        )}
      </div>
    );

  return (
    <>
      <div className="flex max-sm:flex-col gap-y-4 max-sm:gap-3 md:items-center md:justify-between">
        <div>
          <h1 className="font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your projects, tasks, and team activity in one place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/projects"
            className={cn(
              "text-white rounded-lg flex items-center gap-2",
              buttonVariants({ variant: "default", size: "default" }),
            )}
          >
            <CirclePlus className="size-4" /> Create a Project
          </Link>
          {/* <Button size="lg" variant="outline" className="rounded-lg">
            Import Data
          </Button> */}
        </div>
      </div>

      {showAnalytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-y-4 md:gap-3 my-4 md:my-3">
          {projectCardAnalytics.map((item) => (
            <Card
              key={item.title}
              className="gap-3 shadow-none border-slate-200/70 dark:border-neutral-800"
            >
              <CardHeader className="flex items-center justify-between">
                <CardTitle>
                  <h2 className="text-muted-foreground font-normal">{item.title}</h2>
                </CardTitle>
                <CardAction>
                   <Link
                    to="/projects"
                    className={cn(
                      "rounded-full! flex items-center gap-2 text-muted-foreground",
                      buttonVariants({ variant: "outline", size: "icon" }),
                    )}
                  >
                    <ArrowUpRight className="size-4" />
                  </Link>
                </CardAction>
              </CardHeader>
              <CardContent>
                <p className="font-bold text-2xl">{item.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {(hasLeftColumn || hasRightColumn) &&
        (showTeamCollaboration ? (
          // Team collaboration ON: left column stacks the Progress/Reminders
          // row above the Team Collaboration card; right column stacks Projects
          // above the Time Tracker.
          <div className="grid grid-cols-1 md:grid-cols-4 gap-y-4 md:gap-3">
            {hasLeftColumn && (
              <div
                className={cn(
                  "space-y-4 md:space-y-3 flex flex-col",
                  hasRightColumn ? "md:col-span-3" : "md:col-span-4",
                )}
              >
                {renderProgressReminders(false)}
                <TeamCollaborationCard />
              </div>
            )}

            {hasRightColumn && (
              <div
                className={cn(
                  "flex flex-col gap-3",
                  hasLeftColumn ? "col-span-1" : "col-span-4",
                )}
              >
                {showProjectList && <ProjectListCard />}
                {showTimeTracker && <TimeTrackerCard />}
              </div>
            )}
          </div>
        ) : (
          // Team collaboration OFF: the Progress/Reminders row shares the first
          // grid row with the Projects card so their heights match; the Time
          // Tracker flows into the second row beneath the Projects card.
          <div className="grid grid-cols-1 md:grid-cols-4 gap-y-4 md:gap-3">
            {hasLeftColumn && (
              <div
                className={cn(
                  "md:row-start-1",
                  hasRightColumn ? "md:col-span-3" : "md:col-span-4",
                )}
              >
                {renderProgressReminders(hasRightColumn)}
              </div>
            )}

            {hasRightColumn &&
              (hasLeftColumn ? (
                <>
                  {showProjectList && (
                    <div className="md:col-start-4 md:row-start-1">
                      <ProjectListCard />
                    </div>
                  )}
                  {showTimeTracker && (
                    <div
                      className={cn(
                        "md:col-start-4",
                        showProjectList ? "md:row-start-2" : "md:row-start-1",
                      )}
                    >
                      <TimeTrackerCard />
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col gap-3 md:col-span-4">
                  {showProjectList && <ProjectListCard />}
                  {showTimeTracker && <TimeTrackerCard />}
                </div>
              ))}
          </div>
        ))}

      {!hasAnyWidgets && (
        <div className="mt-6 rounded-xl border border-slate-200/70 dark:border-neutral-800 bg-neutral-50/60 dark:bg-neutral-900/40 px-5 py-4 text-sm text-muted-foreground">
          Enable dashboard widgets from Settings → Preferences.
        </div>
      )}
    </>
  );
};

export const DefaultLanding = () => {
  const { landingPage } = usePreferenceStore(
    (state) => ({ landingPage: state.landingPage }),
    shallow,
  );
  const location = useLocation();
  if (landingPage === "projects" && location.pathname === "/") {
    return <Navigate to="/projects" replace />;
  }
  return <Dashboard />;
};

export default Dashboard;
