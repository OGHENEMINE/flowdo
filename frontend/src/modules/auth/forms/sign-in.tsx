import FormCheckbox from '@/components/form/form-checkbox';
import FormInput from '@/components/form/form-input';
import { Button } from '@/components/ui/button';
import { FieldGroup } from '@/components/ui/field';
import { ScrollArea } from '@/components/ui/scroll-area';
import { SignInSchema, type SignInSchemaType } from '@/schema/auth/sign-in';
import { useLogin } from '@/services/auth/auth.query';
import { useAuthStore } from '@/stores/auth.store';
import { toastError } from '@/utils/toast-error';
import { zodResolver } from '@hookform/resolvers/zod';
import { LockKeyholeIcon, MailIcon } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { useShallow } from 'zustand/react/shallow';

const SignInForm = () => {
  const { setUser, setAccessToken } = useAuthStore(
    useShallow((state) => ({
      setUser: state.setUser,
      setAccessToken: state.setAccessToken,
    }))
  );
  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<SignInSchemaType>({
    // mode: "all",
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    resolver: zodResolver(SignInSchema),
  });

  const { mutate: login, isPending: isLoggingIn } = useLogin({
    onSuccess: (data) => {
      toast.success('Login successful');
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

          <div className="flex w-full items-center justify-between">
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
              className="text-primary w-full text-right text-sm underline"
              to="#"
            >
              Forgot password
            </Link>
          </div>
        </FieldGroup>

        <Button
          size="lg"
          disabled={isLoggingIn}
          className="bg-primary my-5 flex w-full items-center text-white"
        >
          {isLoggingIn ? 'Signing in...' : 'Sign In'}
        </Button>
        <p className="text-muted-foreground flex items-center justify-center gap-1 text-sm">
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
