import { Field, FieldError, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import { cn } from '@/lib/utils';
import { EyeClosedIcon, EyeIcon } from 'lucide-react';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { type FieldError as RHFError } from 'react-hook-form';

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

  if (type === 'password') {
    return (
      <Field className="gap-1!" data-invalid={isInvalid}>
        <FieldLabel
          htmlFor={id}
          className={cn('relative w-fit! text-sm font-medium', {
            "after:absolute after:-top-1 after:-right-2 after:text-red-500 after:content-['*']":
              required,
          })}
        >
          {label}
        </FieldLabel>
        <div
          className={cn(
            'border-input relative flex w-full items-center rounded-md border',
            {
              'border-destructive!': error,
            }
          )}
        >
          <span className="absolute top-1/2 left-4 -translate-y-1/2">
            {icon && icon}
          </span>
          <Input
            ref={ref}
            type={passwordReveal ? 'text' : type}
            id={id}
            aria-invalid={isInvalid}
            className={cn(
              'rouneded-md focus-visible:ring-primary/25 w-full border-none bg-white outline-none focus-visible:outline-none dark:bg-neutral-800/45',
              {
                'px-10': icon,
              }
            )}
            {...rest}
          />
          <span
            className={cn('cursor-pointer', passwordRevealClass)}
            onClick={() => setPasswordReveal(!passwordReveal)}
          >
            {passwordReveal ? (
              <EyeIcon className="absolute top-1/2 right-4 size-4 -translate-y-1/2" />
            ) : (
              <EyeClosedIcon className="absolute top-1/2 right-4 size-4 -translate-y-1/2" />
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
        className={cn('relative w-fit! text-sm font-medium', {
          "after:absolute after:-top-1 after:-right-2 after:text-red-500 after:content-['*']":
            required,
        })}
      >
        {label}
      </FieldLabel>
      <div
        className={cn(
          'rouneded-md border-input relative flex w-full items-center rounded-md border bg-white dark:bg-neutral-800/45',
          {
            'border-destructive!': error,
          }
        )}
      >
        <span className="absolute top-1/2 left-4 -translate-y-1/2">
          {icon && icon}
        </span>
        <Input
          ref={ref}
          type={type ? type : 'text'}
          id={id}
          aria-invalid={isInvalid}
          className={cn(
            'focus-visible:ring-primary/25 w-full border-none bg-transparent! outline-none focus-visible:outline-none',
            {
              'px-10': icon,
            }
          )}
          {...rest}
        />
      </div>
      {isInvalid && <FieldError errors={[error]} />}
    </Field>
  );
};

export default FormInput;
