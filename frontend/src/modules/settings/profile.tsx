import FormInput from '@/components/form/form-input';
import LoadingButton from '@/components/loading-button';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ProfileSchema,
  type ProfileSchemaType,
} from '@/schema/settings/profile';
import { useUpdateProfile } from '@/services/auth/auth.query';
import { useAuthStore } from '@/stores/auth.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash } from 'iconsax-reactjs';
import {
  CheckCircle2,
  MailIcon,
  ShieldCheckIcon,
  User2Icon,
} from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';

const Profile = () => {
  const user = useAuthStore((state) => state.user);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileSchemaType>({
    mode: 'onChange',
    defaultValues: {
      firstname: user?.firstname ?? '',
      lastname: user?.lastname ?? '',
    },
    resolver: zodResolver(ProfileSchema),
  });

  const { mutate: updateProfile, isPending: profileIsUpdating } =
    useUpdateProfile();

  const onProfileUpdate = (data: ProfileSchemaType) => {
    updateProfile(data);
    reset(data);
  };

  return (
    <div className="w-full max-w-2xl space-y-5">
      <Card className="bg-card border-slate-200/70 shadow-none dark:border-neutral-800">
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Manage your personal details and account identity.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit(onProfileUpdate)}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Controller
                name="firstname"
                control={control}
                render={({ field }) => (
                  <FormInput
                    {...field}
                    label="Firstname"
                    id="firstname"
                    disabled={profileIsUpdating}
                    error={errors.firstname}
                    icon={<User2Icon size={16} />}
                    placeholder="Enter firstname"
                    // autoComplete="first-name"
                  />
                )}
              />
              <Controller
                name="lastname"
                control={control}
                render={({ field }) => (
                  <FormInput
                    {...field}
                    label="Lastname"
                    id="lastname"
                    error={errors.lastname}
                    disabled={profileIsUpdating}
                    icon={<User2Icon size={16} />}
                    placeholder="Enter lastname"
                    // autoComplete="family-name"
                  />
                )}
              />
            </div>

            <div className="border-t-muted flex gap-2 border-t pt-3">
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || profileIsUpdating}
                onClick={() => reset()}
                className="gap-2"
              >
                <Trash aria-hidden="true" size={24} className="-mt-1" />
                Discard changes
              </Button>
              <LoadingButton
                type="submit"
                isLoading={profileIsUpdating}
                loadingText="Saving change"
                disabled={!isDirty}
                icon={<CheckCircle2 size={24} className="-mt-1" />}
                className="flex cursor-pointer gap-2 text-white"
              >
                Save Changes
              </LoadingButton>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-card gap-4 border-slate-200/70 shadow-none dark:border-neutral-800">
        <CardHeader>
          <CardTitle>Email Address</CardTitle>
          <CardDescription>
            Email change requires verification, and a confirmation link will be
            sent to new mail.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="bg-card flex flex-col justify-between gap-4 rounded-lg border border-slate-200/70 p-4 sm:flex-row sm:items-center dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-full">
                <MailIcon size={20} aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium">
                  {user?.email ?? 'No email provided'}
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <ShieldCheckIcon
                    className="size-4 text-green-600"
                    aria-hidden="true"
                  />
                  <span className="text-muted-foreground text-xs">
                    Verified and active
                  </span>
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              className="w-full cursor-pointer sm:w-auto"
            >
              Change Email
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Profile;
