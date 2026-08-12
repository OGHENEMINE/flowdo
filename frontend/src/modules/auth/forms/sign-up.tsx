import FormCheckbox from "@/components/form/form-checkbox";
import FormInput from "@/components/form/form-input";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { SignUpSchema, type SignUpSchemaType } from "@/schema/auth/sign-up";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { CheckCircle2Icon, XCircleIcon } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Link } from "react-router";
import { useState } from "react";

const passwordRules = [
  { label: "Minimum 8 characters", test: (v: string) => v.length >= 8 },
  {
    label: "At least one uppercase letter",
    test: (v: string) => /[A-Z]/.test(v),
  },
  {
    label: "At least one lowercase letter",
    test: (v: string) => /[a-z]/.test(v),
  },
  { label: "At least one number", test: (v: string) => /[0-9]/.test(v) },
  { label: "At least one symbol", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

const SignUpForm = () => {
  const [terms, setTerms] = useState(false);
  const {
    handleSubmit,
    formState: { errors, isValid },
    control,
  } = useForm<SignUpSchemaType>({
    mode: "onChange",
    defaultValues: {
      firstname: "",
      lastname: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    resolver: zodResolver(SignUpSchema),
  });

  const password = useWatch({ control, name: "password" });

  const SignUpSubmit = async (data: SignUpSchemaType) => {
    console.log(data);
  };
  return (
    <ScrollArea>
      <div className="max-h-[calc(100dvh-5rem)] pr-2">
        {/* noValidate: type="email" would otherwise let the browser's native
            bubble preempt the zod messages rendered under each field. */}
        <form onSubmit={handleSubmit(SignUpSubmit)} noValidate>
          <FieldGroup className="gap-5">
            <Controller
              name="firstname"
              control={control}
              render={({ field }) => (
                <FormInput
                  {...field}
                  label="Firstname"
                  placeholder="Enter firstname"
                  id="firstname"
                  autoComplete="given-name"
                  error={errors.firstname}
                  required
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
                  autoComplete="family-name"
                  error={errors.lastname}
                  placeholder="Enter lastname"
                  required
                />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <FormInput
                  {...field}
                  label="Email"
                  id="email"
                  type="email"
                  autoComplete="username"
                  error={errors.email}
                  placeholder="Enter email"
                  required
                />
              )}
            />

            <HoverCard openDelay={0} closeDelay={100}>
              <HoverCardTrigger asChild>
                <div className="relative">
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <FormInput
                        {...field}
                        label="Password"
                        id="password"
                        type="password"
                        // new-password on both fields: it stops managers
                        // offering the saved password and is what prompts
                        // Chrome's suggest-a-strong-password flow.
                        autoComplete="new-password"
                        error={errors.password}
                        placeholder="Enter password"
                        required
                      />
                    )}
                  />
                </div>
              </HoverCardTrigger>
              <HoverCardContent
                side="right"
                align="start"
                className="ml-5 mt-3 w-64 text-sm space-y-2 relative before:absolute before:w-3 before:h-3 before:top-3.5 before:-left-[7px] before:rotate-45 before:bg-popover before:border-b before:border-l before:border-border"
              >
                <p className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">
                  Password rules
                </p>
                <ul className="space-y-1.5">
                  {passwordRules.map((rule) => {
                    const passed = rule.test(password || "");
                    return (
                      <li key={rule.label} className="flex items-center gap-2">
                        {passed ? (
                          <CheckCircle2Icon className="size-4 text-green-500 shrink-0" />
                        ) : (
                          <XCircleIcon className="size-4 text-muted-foreground shrink-0" />
                        )}
                        <span
                          className={
                            passed ? "text-green-500" : "text-muted-foreground"
                          }
                        >
                          {rule.label}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </HoverCardContent>
            </HoverCard>
            <Controller
              name="confirmPassword"
              control={control}
              render={({ field }) => (
                <FormInput
                  {...field}
                  label="Confirm password"
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  error={errors.confirmPassword}
                  placeholder="Confirm password"
                  required
                />
              )}
            />
            <FormCheckbox
              id="terms"
              labelClassName="text-muted-foreground font-normal!"
              label={
                <p className="flex items-center gap-1">
                  <span>I agree to the</span>
                  <Link to="/terms" className="text-primary underline">
                    <span>Terms</span>
                  </Link>
                  <span>and</span>
                  <Link to="/privacy" className="text-primary underline">
                    <span>Privacy Policy</span>
                  </Link>
                </p>
              }
              checked={terms}
              onCheckedChange={(val) => setTerms(val as boolean)}
            />
          </FieldGroup>
          <Button
            size="lg"
            disabled={!isValid || !terms}
            className="w-full bg-primary text-white my-5 flex items-center"
          >
            Sign Up
          </Button>
          <p className="flex items-center justify-center text-sm text-muted-foreground gap-1">
            <span>Already have an account?</span>
            <Link className="text-primary underline" to="/auth/sign-in">
              <span className="">Sign In</span>
            </Link>
          </p>
        </form>
      </div>
    </ScrollArea>
  );
};

export default SignUpForm;
