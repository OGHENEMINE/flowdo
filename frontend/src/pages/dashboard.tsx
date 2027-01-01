import { ReusableCard } from '@/components/reusable-card';
import { buttonVariants } from '@/components/ui/button-variants';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { cn } from '@/lib/utils';
import ProjectListCard from '@/modules/dashboard/project-list-card';
import ProjectProgressCard from '@/modules/dashboard/project-progress-card';
import RemindersCard from '@/modules/dashboard/reminder-card';
import TaskAnalytics from '@/modules/dashboard/task-analytics';
import TeamCollaborationCard from '@/modules/dashboard/team-collaboration-card';
import TimeTrackerCard from '@/modules/dashboard/time-tracker-card';
import { usePreferenceStore } from '@/stores/preference.store';
import { useDateFormatter } from '@/utils/format-date';
import { iconVariant } from '@/utils/icon-variant';
import { ClipboardText, CpuSetting, Folder, Warning2 } from 'iconsax-reactjs';
import { ArrowUpRight } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router';

const projectCardAnalytics = [
  {
    title: 'Total projects',
    value: 12,
    icon: iconVariant(Folder),
  },
  {
    title: 'Ongoing projects',
    value: 8,
    icon: iconVariant(CpuSetting),
  },
  {
    title: 'Total tasks',
    value: 4,
    icon: iconVariant(ClipboardText),
  },
  {
    title: 'Overdue tasks',
    value: 4,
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
  const meetingStartLabel = formatDate(meetingStart, { display: 'time' });
  const meetingEndLabel = formatDate(meetingEnd, { display: 'time' });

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
      <div className="flex gap-y-4 max-sm:flex-col max-sm:gap-3 md:items-center md:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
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
        <div className="grid grid-cols-2 gap-3 md:my-3 md:grid-cols-4">
          {projectCardAnalytics.map((item) => (
            <ReusableCard
              key={item.title}
              icon={item.icon}
              title={
                <p className="text-muted-foreground text-sm">{item.title}</p>
              }
              action={
                <Link
                  to="/projects"
                  aria-label={`View ${item.title.toLowerCase()}`}
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'icon' }),
                    'text-muted-foreground rounded-full'
                  )}
                >
                  <ArrowUpRight className="size-4" />
                </Link>
              }
            >
              <h2 className="text-2xl font-bold">{item.value}</h2>
            </ReusableCard>
          ))}
        </div>
      )}

      {hasAnyWidgets && (
        <div className="my-3 grid h-full w-full grid-cols-1 gap-3 md:grid-cols-4 md:grid-rows-8">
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
            <div className="flex flex-col gap-3 md:col-span-3 md:row-span-4 md:flex-row md:items-center">
              {showTeamCollaboration && (
                <div
                  className={cn('h-full w-full', {
                    'md:w-[60%]': showProjectProgress,
                  })}
                >
                  <TeamCollaborationCard />
                </div>
              )}
              {showProjectProgress && (
                <div
                  className={cn('h-full w-full', {
                    'md:w-[40%]': showTeamCollaboration,
                  })}
                >
                  <ProjectProgressCard />
                </div>
              )}
            </div>
          )}
          <div className="h-full md:row-span-3">
            {showTimeTracker && <TimeTrackerCard />}
          </div>
        </div>
      )}

      {!hasAnyWidgets && (
        <div className="text-muted-foreground mt-6 rounded-xl border border-slate-200/70 bg-neutral-50/60 px-5 py-4 text-sm dark:border-neutral-800 dark:bg-neutral-900/40">
          Enable dashboard widgets from Settings → Preferences.
        </div>
      )}
    </>
  );
};

export const DefaultLanding = () => {
  const landingPage = usePreferenceStore((state) => state.landingPage);
  const location = useLocation();
  if (landingPage === 'projects' && location.pathname === '/') {
    return <Navigate to="/projects" replace />;
  }
  return <Dashboard />;
};

export default Dashboard;
