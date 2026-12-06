import { AlertCircle } from 'lucide-react';

interface ErrorNoticeProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorNotice({ message, onDismiss }: ErrorNoticeProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="flex flex-col gap-3 rounded-xl border border-[#F0C6C2] bg-[#FEF6F5] p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <AlertCircle
          aria-hidden="true"
          className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]"
        />
        <p className="text-sm font-medium text-[#7A1B14] leading-relaxed">
          {message}
        </p>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="inline-flex min-h-[44px] items-center justify-center self-start rounded-lg border border-[#E6B8B3] bg-white px-4 py-2 text-xs font-medium text-[#7A1B14] transition-colors hover:bg-[#FCECEB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B42318] sm:self-center whitespace-nowrap shrink-0 cursor-pointer"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
