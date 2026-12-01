import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  optionalLabel,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#1C1E1C] leading-snug"
        >
          {label}
          {required && (
            <span className="ml-1 text-[#1E4D3B]" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {optionalLabel && (
          <span className="text-xs text-[#6B706B]">{optionalLabel}</span>
        )}
      </div>

      {children}

      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#6B706B] leading-relaxed">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs font-medium text-[#B42318] leading-relaxed"
        >
          {error}
        </p>
      )}
    </div>
  );
}
