import type { ReactNode } from "react";

interface FormFieldControlProps {
  id?: string;
  describedBy?: string;
  invalid: boolean;
}

interface FormFieldProps {
  id: string;
  label: string;
  description?: ReactNode;
  required?: boolean;
  error?: string | null;
  group?: boolean;
  className?: string;
  children:
    | ReactNode
    | ((props: FormFieldControlProps) => ReactNode);
}

export default function FormField({
  id,
  label,
  description,
  required = false,
  error,
  group = false,
  className = "",
  children,
}: FormFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
  const invalid = Boolean(error);

  const marker = (
    <span className="ml-1.5 text-xs font-normal text-muted">
      {required ? "Required" : "Optional"}
    </span>
  );

  const control =
    typeof children === "function"
      ? children({
          id: group ? undefined : id,
          describedBy,
          invalid,
        })
      : children;

  if (group) {
    return (
      <fieldset
        className={`m-0 min-w-0 border-0 p-0 ${className}`}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
      >
        <legend className="mb-1 p-0 text-sm font-medium text-text">
          {label}
          {marker}
        </legend>
        {description && (
          <div id={descriptionId} className="mb-2 text-sm text-muted">
            {description}
          </div>
        )}
        {control}
        {error && (
          <p
            id={errorId}
            role="alert"
            className="admin-message admin-message-error mt-2"
          >
            {error}
          </p>
        )}
      </fieldset>
    );
  }

  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-text">
        {label}
        {marker}
      </label>
      {description && (
        <div id={descriptionId} className="mt-1 text-sm text-muted">
          {description}
        </div>
      )}
      <div className="mt-2">{control}</div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="admin-message admin-message-error mt-2"
        >
          {error}
        </p>
      )}
    </div>
  );
}
