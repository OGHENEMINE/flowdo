import { Field, FieldError, FieldLabel } from '../ui/field';
import { Textarea } from '../ui/textarea';
import { cn } from '@/lib/utils';
import {
  type ChangeEvent,
  type ComponentProps,
  useMemo,
  useState,
} from 'react';
import { type FieldError as RHFError } from 'react-hook-form';

type FormTextareaProps = ComponentProps<typeof Textarea> & {
  label?: string;
  error?: RHFError;
  required?: boolean;
  showCharacterCount?: boolean;
  maxLength?: number;
};

const getInitialLength = (
  value: FormTextareaProps['value'],
  defaultValue: FormTextareaProps['defaultValue']
) => {
  if (typeof value === 'string') {
    return value.length;
  }

  if (typeof defaultValue === 'string') {
    return defaultValue.length;
  }

  return 0;
};

const FormTextarea = ({
  label,
  error,
  required,
  id,
  className,
  onChange,
  value,
  defaultValue,
  showCharacterCount = false,
  maxLength = 250,
  ...rest
}: FormTextareaProps) => {
  const isInvalid = !!error;
  const [uncontrolledLength, setUncontrolledLength] = useState(() =>
    getInitialLength(value, defaultValue)
  );

  const currentLength = useMemo(() => {
    if (typeof value === 'string') {
      return value.length;
    }

    return uncontrolledLength;
  }, [uncontrolledLength, value]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) {
      setUncontrolledLength(event.target.value.length);
    }

    onChange?.(event);
  };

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
      <div className="relative">
        <Textarea
          id={id}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          aria-invalid={isInvalid}
          onChange={handleChange}
          className={cn(
            'focus-visible:ring-primary/25 min-h-36 bg-white pb-8 dark:bg-neutral-800/45',
            className
          )}
          {...rest}
        />
        {showCharacterCount && (
          <p
            className={cn(
              'pointer-events-none absolute right-3 bottom-3 text-xs tabular-nums',
              {
                'text-muted-foreground': currentLength < maxLength,
                'text-destructive': currentLength >= maxLength,
              }
            )}
          >
            {currentLength}/{maxLength}
          </p>
        )}
      </div>
      {isInvalid && <FieldError errors={[error]} />}
    </Field>
  );
};

export default FormTextarea;
