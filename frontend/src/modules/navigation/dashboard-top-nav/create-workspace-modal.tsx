import FormInput from '@/components/form/form-input';
import FormTextarea from '@/components/form/form-textarea';
import Modal from '@/components/modal';
import { Button } from '@/components/ui/button';

const CreateWorkspaceModal = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) => {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Create workspace"
      dir="center"
      className=""
    >
      <form className="space-y-4">
        <FormInput
          label="Name"
          name="name"
          placeholder="Enter workspace name"
          required
        />
        <FormTextarea
          label="Description"
          name="description"
          placeholder="Enter workspace description"
          showCharacterCount
        />
      </form>
      <div className="mt-3 flex items-center justify-between">
        <Button variant="outline">Cancel</Button>
        <Button className="text-white">
          {/* <CheckCircle2 className="size-4" /> */}
          Save
        </Button>
      </div>
    </Modal>
  );
};

export default CreateWorkspaceModal;
