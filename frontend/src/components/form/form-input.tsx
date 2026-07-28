import { type ComponentProps, type ReactNode, useState } from "react";
import { type FieldError as RHFError } from "react-hook-form";
import { EyeClosedIcon, EyeIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";

const FormInput = ({
  label,
  type,
  icon,
  passwordRevealClass,
  required,
  error,
  id,
  ref,
  ...rest
}: ComponentProps<typeof Input> & {
  label?: string;
  type?: string;
  icon?: ReactNode;
  id?: string;
  required?: boolean;
  passwordRevealClass?: string;
  error?: RHFError;
}) => {
  const [passwordReveal, setPasswordReveal] = useState(false);
  const isInvalid = !!error;

  if (type === "password") {
    return (
      <Field className="gap-1!" data-invalid={isInvalid}>
        <FieldLabel
          htmlFor={id}
          className={cn("text-sm font-medium relative w-fit!", {
            "after:absolute after:content-['*'] after:-top-1 after:-right-2 after:text-red-500":
              required,
          })}
        >
          {label}
        </FieldLabel>
        <div
          className={cn(
            "flex relative items-center border border-input rounded-md w-full",
            {
              "border-destructive!": error,
            },
          )}
        >
          <span className="absolute left-4 top-1/2 -translate-y-1/2">
            {icon && icon}
          </span>
          <Input
            ref={ref}
            type={passwordReveal ? "text" : type}
            id={id}
            aria-invalid={isInvalid}
            className={cn(
              "w-full bg-white dark:bg-neutral-800/45 rouneded-md border-none outline-none focus-visible:outline-none focus-visible:ring-primary/25",
              {
                "px-10": icon,
              },
            )}
            {...rest}
          />
          <span
            className={cn("cursor-pointer", passwordRevealClass)}
            onClick={() => setPasswordReveal(!passwordReveal)}
          >
            {passwordReveal ? (
              <EyeIcon className="absolute right-4 top-1/2 -translate-y-1/2 size-4" />
            ) : (
              <EyeClosedIcon className="absolute right-4 top-1/2 -translate-y-1/2 size-4" />
            )}
          </span>
        </div>
        {isInvalid && <FieldError errors={[error]} />}
      </Field>
    );
  }

  return (
    <Field className="gap-1!" data-invalid={isInvalid}>
      <FieldLabel
        htmlFor={id}
        className={cn("text-sm font-medium relative w-fit!", {
          "after:absolute after:content-['*'] after:-top-1 after:-right-2 after:text-red-500":
            required,
        })}
      >
        {label}
      </FieldLabel>
      <div
        className={cn(
          "flex relative bg-white dark:bg-neutral-800/45 rouneded-md items-center border border-input rounded-md w-full",
          {
            "border-destructive!": error,
          },
        )}
      >
        <span className="absolute left-4 top-1/2 -translate-y-1/2">
          {icon && icon}
        </span>
        <Input
          ref={ref}
          type={type ? type : "text"}
          id={id}
          aria-invalid={isInvalid}
          className={cn(
            "w-full bg-transparent! border-none outline-none focus-visible:outline-none focus-visible:ring-primary/25",
            {
              "px-10": icon,
            },
          )}
          {...rest}
        />
      </div>
      {isInvalid && <FieldError errors={[error]} />}
    </Field>
  );
};

export default FormInput;
