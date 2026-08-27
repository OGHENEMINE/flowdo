import { columns, statusLabel } from '../../projects/data/task';
import FormTextarea from '@/components/form/form-textarea';
import LoadingButton from '@/components/loading-button';
import Modal from '@/components/modal';
import { ReusableBadge } from '@/components/reusable-badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { UserAvatar } from '@/components/user-avatar';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import { cn } from '@/lib/utils';
import { TASK_PRIORITIES } from '@/schema/tasks/create';
import {
  updateTaskSchema,
  type UpdateTaskSchemaType,
} from '@/schema/tasks/update';
import { PROJECT_ENDPOINT } from '@/services/project/project.endpoint';
import { TASK_ENDPOINT } from '@/services/task/task.endpoint';
import { useUpdateTask } from '@/services/task/task.query';
import type {
  Task,
  TaskPriority,
  UpdateTaskPayload,
} from '@/services/task/task.type';
import { useDateFormatter } from '@/utils/format-date';
import { toastError } from '@/utils/toast-error';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNowStrict } from 'date-fns';
import { ArrowDown2 } from 'iconsax-reactjs';
import { CheckCircle2 } from 'lucide-react';
import { Fragment } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

const FORM_ID = 'task-detail-form';
const NO_PRIORITY = 'none';

const PRIORITY_OPTIONS: (TaskPriority | typeof NO_PRIORITY)[] = [
  ...[...TASK_PRIORITIES].reverse(),
  NO_PRIORITY,
];

/** Same colours the tasks table uses for a priority. */
const PRIORITY_TEXT: Record<TaskPriority, string> = {
  urgent: 'text-red-700 dark:text-red-300',
  high: 'text-orange-700 dark:text-orange-300',
  medium: 'text-yellow-700 dark:text-yellow-300',
  low: 'text-green-700 dark:text-green-300',
};

const priorityLabel = (priority: TaskPriority | null) =>
  priority ?? 'No priority';

const buildPayload = (
  values: UpdateTaskSchemaType,
  task: Task
): UpdateTaskPayload => {
  const title = values.title.trim();
  const description = values.description.trim();

  return {
    ...(title !== task.title && { title }),
    ...(values.status !== task.status && { status: values.status }),
    ...(values.priority !== task.priority && { priority: values.priority }),
    ...(description !== (task.description ?? '') && {
      description: description || null,
    }),
  };
};

const formatTimeSpent = (seconds: number) => {
  if (!seconds) return '—';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
};

const formatUpdated = (value: string | null) =>
  value ? formatDistanceToNowStrict(new Date(value), { addSuffix: true }) : '—';

const DetailRow = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex items-baseline justify-between gap-3 py-2">
    <dt className="text-muted-foreground text-xs">{label}</dt>
    <dd className="text-right text-sm">{children}</dd>
  </div>
);

const TaskDetailModal = ({
  open,
  onOpenChange,
  task,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task;
}) => {
  const queryClient = useQueryClient();
  const activeWorkspace = useActiveWorkspace();
  const workspaceId = activeWorkspace?.id ?? '';
  const formatDate = useDateFormatter();

  const {
    control,
    handleSubmit,
    formState: { isValid, errors },
  } = useForm<UpdateTaskSchemaType>({
    mode: 'onChange',
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      title: task.title[0].toUpperCase() + task.title.slice(1).toLowerCase(),
      description: task.description ?? '',
      status: task.status,
      priority: task.priority,
    },
  });

  const title = useWatch({ control, name: 'title' });
  const description = useWatch({ control, name: 'description' });
  const status = useWatch({ control, name: 'status' });
  const priority = useWatch({ control, name: 'priority' });

  const payload = buildPayload({ title, description, status, priority }, task);
  const hasChanges = Object.keys(payload).length > 0;

  const assigneeName = task.assignee
    ? `${task.assignee.firstname} ${task.assignee.lastname}`
    : null;

  const { mutate: updateTask, isPending } = useUpdateTask(workspaceId, {
    onSuccess: () => {
      toast.success('Task updated');
      queryClient.invalidateQueries({
        queryKey: TASK_ENDPOINT.FETCH_TASKS.QUERY_KEY(workspaceId),
      });
      if (task.projectId) {
        queryClient.invalidateQueries({
          queryKey: PROJECT_ENDPOINT.FETCH_PROJECT_DETAIL.QUERY_KEY(
            workspaceId,
            task.projectId
          ),
        });
      }
      onOpenChange(false);
    },
    onError: (error) => toastError(error),
  });

  const onSave = (values: UpdateTaskSchemaType) => {
    updateTask({ taskId: task.id, payload: buildPayload(values, task) });
  };

  const handleOpenChange = (next: boolean) => {
    if (!next && hasChanges && !isPending) {
      const discard = window.confirm(
        'Discard your unsaved changes to this task?'
      );
      if (!discard) return;
    }
    onOpenChange(next);
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      className="sm:max-w-3xl"
      title={
        <Controller
          name="title"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              form={FORM_ID}
              aria-label="Task title"
              aria-invalid={!!errors.title}
              maxLength={200}
              className={cn(
                'mr-10 w-[calc(100%-2.5rem)]',
                'text-left first-letter:uppercase',
                'border-transparent bg-transparent shadow-none dark:bg-transparent',
                'focus-visible:border-ring focus-visible:bg-transparent'
              )}
            />
          )}
        />
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSave)} className="space-y-4">
        <div className="border-muted flex flex-wrap items-center justify-between gap-3 border-b pb-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                <Button
                  type="button"
                  variant="ghost"
                  disabled
                  aria-label={
                    assigneeName
                      ? `Assigned to ${assigneeName}. Changing the assignee is not available yet`
                      : 'No assignee. Changing the assignee is not available yet'
                  }
                  className="disabled:text-foreground h-auto gap-2 px-2 py-1.5 disabled:opacity-100"
                >
                  <UserAvatar
                    firstname={task.assignee?.firstname}
                    lastname={task.assignee?.lastname}
                    className="size-7"
                  />
                  <span
                    className={cn(
                      'text-sm',
                      !assigneeName && 'text-muted-foreground'
                    )}
                  >
                    {assigneeName ?? 'No assignee'}
                  </span>
                  <ArrowDown2
                    className="text-muted-foreground size-4"
                    aria-hidden="true"
                  />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              Assigning isn’t available yet — this workspace has no endpoint
              that lists members.
            </TooltipContent>
          </Tooltip>

          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-auto gap-2 px-2 py-1.5"
                    aria-label={`Status: ${statusLabel(field.value)}. Change status`}
                  >
                    <ReusableBadge
                      status={field.value}
                      badgeClassName="rounded-md py-1 pr-2.5"
                    />
                    <ArrowDown2
                      className="text-muted-foreground size-4"
                      aria-hidden="true"
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-[150px] rounded-none px-1"
                >
                  <DropdownMenuRadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    {columns.map((column, index) => (
                      <Fragment key={column.id}>
                        {index > 0 && (
                          <DropdownMenuSeparator className="bg-muted" />
                        )}
                        <DropdownMenuRadioItem
                          value={column.id}
                          className="cursor-pointer"
                        >
                          {column.title}
                        </DropdownMenuRadioItem>
                      </Fragment>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <FormTextarea
                {...field}
                label="Description"
                id="task-description"
                placeholder="Add a description for this task"
                className="min-h-[173px] resize-none"
                maxLength={2000}
                error={errors.description}
                showCharacterCount
              />
            )}
          />

          <dl className="divide-muted border-muted divide-y self-start rounded-md border px-3 py-1">
            <DetailRow label="Priority">
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        className="-my-1 h-auto gap-1.5 px-2 py-1"
                        aria-label={`Priority: ${priorityLabel(field.value)}. Change priority`}
                      >
                        <span
                          className={cn(
                            'text-sm capitalize',
                            field.value
                              ? PRIORITY_TEXT[field.value]
                              : 'text-muted-foreground'
                          )}
                        >
                          {priorityLabel(field.value)}
                        </span>
                        <ArrowDown2
                          className="text-muted-foreground size-4"
                          aria-hidden="true"
                        />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-[150px] rounded-none px-1"
                    >
                      <DropdownMenuRadioGroup
                        value={field.value ?? NO_PRIORITY}
                        onValueChange={(value) =>
                          field.onChange(value === NO_PRIORITY ? null : value)
                        }
                      >
                        {PRIORITY_OPTIONS.map((option, index) => (
                          <Fragment key={option}>
                            {index > 0 && (
                              <DropdownMenuSeparator className="bg-muted" />
                            )}
                            <DropdownMenuRadioItem
                              value={option}
                              className="cursor-pointer capitalize"
                            >
                              {option === NO_PRIORITY ? 'No priority' : option}
                            </DropdownMenuRadioItem>
                          </Fragment>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              />
            </DetailRow>
            <DetailRow label="Due date">{formatDate(task.dueDate)}</DetailRow>
            <DetailRow label="Time tracked">
              {formatTimeSpent(task.timeSpent)}
            </DetailRow>
            <DetailRow label="Created">
              {formatDate(task.createdAt, { display: 'datetime' })}
            </DetailRow>
            <DetailRow label="Last updated">
              {formatUpdated(task.updatedAt)}
            </DetailRow>
          </dl>
        </div>

        <div className="border-t-muted mt-4 flex items-center gap-2 border-t pt-3">
          <Button
            variant="outline"
            type="button"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            disabled={!hasChanges || !isValid}
            isLoading={isPending}
            className="gap-2 text-white"
            loadingText="Saving..."
          >
            <CheckCircle2 size={24} className="" aria-hidden="true" />
            Save
          </LoadingButton>
        </div>
      </form>
    </Modal>
  );
};

export default TaskDetailModal;
