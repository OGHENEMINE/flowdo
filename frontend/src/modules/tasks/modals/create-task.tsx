import FormDatePicker from '@/components/form/form-date-picker';
import FormInput from '@/components/form/form-input';
import FormSelect from '@/components/form/form-select';
import FormTextarea from '@/components/form/form-textarea';
import LoadingButton from '@/components/loading-button';
import Modal from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useActiveWorkspace } from '@/hooks/use-active-workspace';
import {
  createTaskSchema,
  TASK_PRIORITIES,
  type CreateTaskSchemaType,
} from '@/schema/tasks/create';
import { PROJECT_ENDPOINT } from '@/services/project/project.endpoint';
import { TASK_ENDPOINT } from '@/services/task/task.endpoint';
import { useCreateTask } from '@/services/task/task.query';
import { toastError } from '@/utils/toast-error';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

// Built once from the schema's own list, so a priority added there shows up here
// rather than the two drifting apart.
const priorityOptions = TASK_PRIORITIES.map((priority) => ({
  // The enum values are lowercase; the label is what the user reads.
  label: priority.charAt(0).toUpperCase() + priority.slice(1),
  value: priority,
}));

const CreateTaskModal = ({
  open,
  onOpenChange,
  projectId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
}) => {
  const queryClient = useQueryClient();
  const activeWorkspace = useActiveWorkspace();
  const {
    handleSubmit,
    control,
    formState: { isValid, errors },
  } = useForm<CreateTaskSchemaType>({
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      priority: undefined,
      dueDate: undefined,
    },
    resolver: zodResolver(createTaskSchema),
  });

  const { mutate: createTask, isPending: isCreatingTask } = useCreateTask(
    activeWorkspace?.id ?? '',
    {
      onSuccess: () => {
        toast.success('Task created successfully');
        queryClient.invalidateQueries({
          queryKey: TASK_ENDPOINT.FETCH_TASKS.QUERY_KEY(
            activeWorkspace?.id ?? ''
          ),
        });
        if (projectId) {
          queryClient.invalidateQueries({
            queryKey: PROJECT_ENDPOINT.FETCH_PROJECT_DETAIL.QUERY_KEY(
              activeWorkspace?.id ?? '',
              projectId
            ),
          });
        }
        onOpenChange(false);
      },
      onError: (error) => toastError(error),
    }
  );

  const onCreateTask = (data: CreateTaskSchemaType) => {
    createTask({
      title: data.title,
      description: data.description?.trim() || undefined,
      projectId,
      priority: data.priority,
      dueDate: data.dueDate?.toISOString(),
    });
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Create a task">
      <form onSubmit={handleSubmit(onCreateTask)}>
        <div className="space-y-4">
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <FormInput
                {...field}
                label="Title"
                id="title"
                error={errors?.title}
                placeholder="Enter task title"
                required
              />
            )}
          />
          <div className="grid grid-cols-2 gap-3">
            <Controller
              name="priority"
              control={control}
              render={({ field }) => (
                <FormSelect
                  label="Priority"
                  options={priorityOptions}
                  value={field.value}
                  onValueChange={field.onChange}
                  placeholder="Select task priority"
                />
              )}
            />
            <Controller
              name="dueDate"
              control={control}
              render={({ field }) => (
                <FormDatePicker
                  label="Due date"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select due date"
                  error={errors?.dueDate}
                  className="hover:text-muted-foreground hover:bg-transparent"
                  // Disable any day before today; today stays selectable.
                  minDate={new Date()}
                />
              )}
            />
          </div>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <FormTextarea
                {...field}
                label="Description"
                id="description"
                placeholder="Enter task description"
                className="resize-none"
                // Matches createTaskSchema and the backend validator. A smaller
                // cap here would stop typing before the schema rule could fire,
                // so the two would silently disagree about the real limit.
                maxLength={2000}
                error={errors?.description}
                showCharacterCount
              />
            )}
          />
        </div>
        <div className="border-t-muted flex items-center gap-2 border-t pt-3">
          <Button
            variant="outline"
            type="button"
            disabled={isCreatingTask}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <LoadingButton
            disabled={!isValid}
            isLoading={isCreatingTask}
            loadingText="Creating..."
            className="text-white"
            type="submit"
          >
            Create
          </LoadingButton>
        </div>
      </form>
    </Modal>
  );
};

export default CreateTaskModal;
