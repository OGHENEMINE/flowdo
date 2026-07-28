import FormDatePicker from "@/components/form/form-date-picker";
import FormInput from "@/components/form/form-input";
import FormTextarea from "@/components/form/form-textarea";
import LoadingButton from "@/components/loading-button";
import Modal from "@/components/modal";
import { Button } from "@/components/ui/button";
import {
  createProjectSchema,
  type CreateProjectSchemaType,
} from "@/schema/projects/create";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

const CreateProjectModal = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const {
    handleSubmit,
    control,
    formState: { isValid, errors },
  } = useForm<CreateProjectSchemaType>({
    mode: "onChange",
    defaultValues: {
      name: "",
      description: "",
      dueDate: undefined,
    },
    resolver: zodResolver(createProjectSchema),
  });

  const createProject = async (data: CreateProjectSchemaType) => {
    console.log(data);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Create a project">
      <form onSubmit={handleSubmit(createProject)}>
        <div className="space-y-4">
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <FormInput
                {...field}
                label="Name"
                id="name"
                error={errors?.name}
                placeholder="Enter project name"
                required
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
                placeholder="Select project date"
                error={errors?.dueDate}
                className="hover:bg-transparent hover:text-muted-foreground"
                // Disable any day before today; today stays selectable.
                minDate={new Date()}
              />
            )}
          />
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <FormTextarea
                {...field}
                label="Description"
                id="description"
                placeholder="Enter project description"
                className="resize-none"
                maxLength={250}
                error={errors?.description}
                showCharacterCount
              />
            )}
          />
        </div>
        <div className="flex items-center gap-2 border-t border-t-muted pt-3">
          <Button
            variant="outline"
            type="button"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <LoadingButton disabled={!isValid} type="submit">
            Save
          </LoadingButton>
        </div>
      </form>
    </Modal>
  );
};

export default CreateProjectModal;
