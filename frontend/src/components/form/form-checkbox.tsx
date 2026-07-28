import type { ComponentProps, ReactNode } from "react";
import { type FieldError as RHFError } from "react-hook-form";

import { Checkbox } from "../ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../ui/field";

const FormCheckbox = ({
  label,
  labelClassName,
  descriptionClassName,
  description,
  id,
  error,
  ...rest
}: ComponentProps<typeof Checkbox> & {
  label?: ReactNode;
  labelClassName?: string;
  descriptionClassName?: string;
  description?: ReactNode;
  error?: RHFError;
  id?: string;
}) => {
  const isInvalid = !!error;

  return (
    <Field orientation="horizontal" className="gap-2 w-full">
      <Checkbox id={id} {...rest} />
      <FieldContent className="gap-0 leading-none">
        <FieldLabel htmlFor={id} className={`cursor-pointer ${labelClassName}`}>
          {label}
        </FieldLabel>
        {description && (
          <FieldDescription className={`${descriptionClassName}`}>
            {description}
          </FieldDescription>
        )}
        {isInvalid && <FieldError errors={[error]} />}
      </FieldContent>
    </Field>
  );
};

export default FormCheckbox;
