import FormInput from "@/components/form/form-input";
import LoadingButton from "@/components/loading-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ProfileSchema,
  type ProfileSchemaType,
} from "@/schema/settings/profile";
import { useUpdateProfile } from "@/services/auth/auth.query";
import { useAuthStore } from "@/stores/auth.store";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  MailIcon,
  ShieldCheckIcon,
  Trash2,
  User2Icon,
} from "lucide-react";
import { Controller, useForm } from "react-hook-form";

const Profile = () => {
  const user = useAuthStore((state) => state.user);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileSchemaType>({
    mode: "onChange",
    defaultValues: {
      firstname: user?.firstname ?? "",
      lastname: user?.lastname ?? "",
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
      <Card className="bg-card border-slate-200/70 dark:border-neutral-800 shadow-none">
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

            <div className="flex gap-2 pt-3 border-t border-t-muted">
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || profileIsUpdating}
                onClick={() => reset()}
                className="gap-2"
              >
                <Trash2 size={16} aria-hidden="true" />
                Discard
              </Button>
              <LoadingButton
                type="submit"
                isLoading={profileIsUpdating}
                loadingText="Saving change"
                disabled={!isDirty}
                icon={<CheckCircle2 size={16} aria-hidden="true" />}
                className="text-white cursor-pointer"
              >
                Save Changes
              </LoadingButton>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="gap-4 bg-card border-slate-200/70 dark:border-neutral-800 shadow-none">
        <CardHeader>
          <CardTitle>Email Address</CardTitle>
          <CardDescription>
            Email change requires verification, and a confirmation link will be
            sent to new mail.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-lg border border-slate-200/70 bg-card p-4 dark:border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary">
                <MailIcon size={20} aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-sm">
                  {user?.email ?? "No email provided"}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <ShieldCheckIcon
                    className="text-green-600 size-4"
                    aria-hidden="true"
                  />
                  <span className="text-xs text-muted-foreground">
                    Verified and active
                  </span>
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              className="cursor-pointer w-full sm:w-auto"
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
