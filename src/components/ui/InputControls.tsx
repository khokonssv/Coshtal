import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { ChevronDown } from 'lucide-react';

const BASE_CONTROL_CLASSES =
  'w-full rounded-xl bg-white px-4 py-3 text-base sm:text-[15px] text-[#1C1E1C] placeholder:text-[#6B706B] border transition-colors duration-150 focus:outline-none focus:ring-2 disabled:bg-[#F5F4F0] disabled:text-[#525651] disabled:cursor-not-allowed min-h-[48px] sm:min-h-[46px]';

function getBorderClasses(hasError: boolean): string {
  return hasError
    ? 'border-[#B42318] focus:border-[#B42318] focus:ring-[#B42318]/15'
    : 'border-[#DCD9D0] hover:border-[#BEB9AE] focus:border-[#1E4D3B] focus:ring-[#1E4D3B]/15';
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function TextInput({
  hasError = false,
  className = '',
  ...props
}: TextInputProps) {
  return (
    <input
      {...props}
      className={`${BASE_CONTROL_CLASSES} ${getBorderClasses(hasError)} ${className}`}
    />
  );
}

interface DateInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function DateInput({
  hasError = false,
  className = '',
  ...props
}: DateInputProps) {
  return (
    <input
      type="date"
      {...props}
      className={`${BASE_CONTROL_CLASSES} ${getBorderClasses(hasError)} appearance-none tabular-nums [&::-webkit-date-and-time-value]:text-left ${className}`}
    />
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function SelectInput({
  hasError = false,
  className = '',
  children,
  ...props
}: SelectInputProps) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${BASE_CONTROL_CLASSES} ${getBorderClasses(hasError)} appearance-none pr-10 ${className}`}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#525651]"
      />
    </div>
  );
}

interface TextareaInputProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function TextareaInput({
  hasError = false,
  className = '',
  ...props
}: TextareaInputProps) {
  return (
    <textarea
      {...props}
      className={`${BASE_CONTROL_CLASSES} ${getBorderClasses(hasError)} min-h-[112px] resize-y leading-relaxed ${className}`}
    />
  );
}
