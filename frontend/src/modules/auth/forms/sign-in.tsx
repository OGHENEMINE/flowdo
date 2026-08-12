import FormCheckbox from "@/components/form/form-checkbox";
import FormInput from "@/components/form/form-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { LockKeyholeIcon, MailIcon } from "lucide-react";
import { SignInSchema, type SignInSchemaType } from "@/schema/auth/sign-in";
import { Link } from "react-router";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLogin } from "@/services/auth/auth.query";
import { toast } from "sonner";
import { toastError } from "@/utils/toast-error";
import { useAuthStore } from "@/stores/auth.store";
import { useShallow } from "zustand/react/shallow";

const SignInForm = () => {
  const { setUser, setAccessToken } = useAuthStore(
    useShallow((state) => ({
      setUser: state.setUser,
      setAccessToken: state.setAccessToken,
    })),
  );
  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<SignInSchemaType>({
    // mode: "all",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
    resolver: zodResolver(SignInSchema),
  });

  const { mutate: login, isPending: isLoggingIn } = useLogin({
    onSuccess: (data) => {
      toast.success("Login successful");
      setUser(data.user);
      setAccessToken(data.accessToken);
      // No navigate() here: AuthLayout owns the redirect and restores the route
      // the user was on before their session ended, falling back to "/".
    },
    onError: (error) => {
      toastError(error);
    },
  });

  const signInSubmit = async (data: SignInSchemaType) => {
    login(data);
  };

  return (
    <ScrollArea className="max-h-[calc(100dvh-4rem)]">
      <form onSubmit={handleSubmit(signInSubmit)} noValidate>
        <FieldGroup className="gap-5">
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <FormInput
                {...field}
                label="Email"
                id="email"
                type="email"
                error={errors.email}
                icon={<MailIcon size={16} />}
                placeholder="Enter email"
                // "username", not "email": password managers pair the
                // identifier field with current-password to fill credentials.
                autoComplete="username"
                disabled={isLoggingIn}
                required
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <FormInput
                {...field}
                label="Password"
                id="password"
                type="password"
                placeholder="Enter password"
                autoComplete="current-password"
                error={errors.password}
                icon={<LockKeyholeIcon size={16} />}
                disabled={isLoggingIn}
                required
              />
            )}
          />

          <div className="flex items-center justify-between w-full">
            <Controller
              name="rememberMe"
              control={control}
              render={({ field }) => (
                <FormCheckbox
                  id="remember"
                  label="Remember me"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoggingIn}
                />
              )}
            />
            <Link
              className="w-full text-right text-primary text-sm underline"
              to="#"
            >
              Forgot password
            </Link>
          </div>
        </FieldGroup>

        <Button
          size="lg"
          disabled={isLoggingIn}
          className="w-full bg-primary text-white flex items-center my-5"
        >
          {isLoggingIn ? "Signing in..." : "Sign In"}
        </Button>
        <p className="flex items-center justify-center text-sm text-muted-foreground gap-1">
          <span>Don't have an account?</span>
          <Link className="text-primary underline" to="/auth/sign-up">
            <span>Sign Up</span>
          </Link>
        </p>
      </form>
    </ScrollArea>
  );
};

export default SignInForm;
