import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_SMOOTH } from '../../lib/motion';

interface CustomDatePickerProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  min?: string;
  max?: string;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  ariaLabel?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  size?: 'sm' | 'md';
  triggerSurface?: 'white' | 'canvas';
  align?: 'left' | 'right';
  rangeStart?: string;
  rangeEnd?: string;
  initialViewDate?: string;
  quickStayBaseDate?: string;
  required?: boolean;
  className?: string;
}

const WEEKDAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;
const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoParts(
  iso?: string
): { year: number; month: number; day: number } | null {
  if (!iso || !ISO_DATE_RE.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m - 1, day: d };
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const dt = new Date(Date.UTC(year, monthIndex, day));
  return dt.toISOString().slice(0, 10);
}

function addDaysIso(iso: string, days: number): string {
  const parsed = parseIsoParts(iso);
  if (!parsed) return '';
  const dt = new Date(Date.UTC(parsed.year, parsed.month, parsed.day + days));
  return dt.toISOString().slice(0, 10);
}

function diffNights(startIso?: string, endIso?: string): number | null {
  if (!startIso || !endIso || !ISO_DATE_RE.test(startIso) || !ISO_DATE_RE.test(endIso)) {
    return null;
  }
  const start = Date.parse(`${startIso}T00:00:00Z`);
  const end = Date.parse(`${endIso}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return Math.round((end - start) / 86_400_000);
}

function formatTriggerDate(iso: string, compact: boolean): string {
  const parsed = parseIsoParts(iso);
  if (!parsed) return iso;
  const dt = new Date(Date.UTC(parsed.year, parsed.month, parsed.day));
  return dt.toLocaleDateString('en-US', {
    weekday: compact ? undefined : 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
  isDisabled: boolean;
  isToday: boolean;
}

function buildCalendarCells(
  viewYear: number,
  viewMonth: number,
  todayIso: string,
  min?: string,
  max?: string
): CalendarCell[] {
  const firstDayOfWeek = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i++) {
    const dayOffset = 1 - firstDayOfWeek + i;
    const cellDate = new Date(Date.UTC(viewYear, viewMonth, dayOffset));
    const cellYear = cellDate.getUTCFullYear();
    const cellMonth = cellDate.getUTCMonth();
    const cellDay = cellDate.getUTCDate();
    const iso = toIsoDate(cellYear, cellMonth, cellDay);

    const isBeforeMin = Boolean(min && ISO_DATE_RE.test(min) && iso < min);
    const isAfterMax = Boolean(max && ISO_DATE_RE.test(max) && iso > max);

    cells.push({
      iso,
      day: cellDay,
      inCurrentMonth: cellYear === viewYear && cellMonth === viewMonth,
      isDisabled: isBeforeMin || isAfterMax,
      isToday: iso === todayIso,
    });
  }

  return cells;
}

export function CustomDatePicker({
  id,
  name,
  value,
  onChange,
  onBlur,
  min,
  max,
  placeholder = 'Select date...',
  disabled = false,
  hasError = false,
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  size = 'md',
  triggerSurface = 'white',
  align = 'left',
  rangeStart,
  rangeEnd,
  initialViewDate,
  quickStayBaseDate,
  required = false,
  className = '',
}: CustomDatePickerProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const dialogId = `${triggerId}-calendar`;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const todayIso = useMemo(() => getTodayIso(), []);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [viewMode, setViewMode] = useState<'days' | 'months'>('days');
  const [monthSlideDir, setMonthSlideDir] = useState<1 | -1>(1);
  const [hoveredIso, setHoveredIso] = useState<string | null>(null);

  const initialAnchor = useMemo(() => {
    const source =
      parseIsoParts(value) ??
      parseIsoParts(initialViewDate) ??
      parseIsoParts(min) ??
      parseIsoParts(todayIso)!;
    return { year: source.year, month: source.month };
  }, [value, initialViewDate, min, todayIso]);

  const [viewYear, setViewYear] = useState(initialAnchor.year);
  const [viewMonth, setViewMonth] = useState(initialAnchor.month);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node | null)
      ) {
        setIsOpen(false);
        setViewMode('days');
        onBlur?.();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node | null)
      ) {
        setIsOpen(false);
        setViewMode('days');
        onBlur?.();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [isOpen, onBlur]);

  function openCalendar() {
    if (disabled) return;
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenAbove(spaceBelow < 360 && spaceAbove > spaceBelow);
    }

    const anchor =
      parseIsoParts(value) ??
      parseIsoParts(initialViewDate) ??
      parseIsoParts(min) ??
      parseIsoParts(todayIso)!;

    setViewYear(anchor.year);
    setViewMonth(anchor.month);
    setViewMode('days');
    setHoveredIso(null);
    setIsOpen(true);
  }

  function closeCalendar(focusTrigger = false) {
    setIsOpen(false);
    setViewMode('days');
    setHoveredIso(null);
    if (focusTrigger) {
      triggerRef.current?.focus();
    }
  }

  function stepMonth(delta: 1 | -1) {
    setMonthSlideDir(delta);
    setViewMonth((prevMonth) => {
      const next = prevMonth + delta;
      if (next < 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      if (next > 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return next;
    });
  }

  function selectDate(iso: string) {
    onChange(iso);
    closeCalendar(true);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (
      !isOpen &&
      (event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp')
    ) {
      event.preventDefault();
      openCalendar();
    } else if (isOpen && event.key === 'Escape') {
      event.preventDefault();
      closeCalendar(true);
    }
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeCalendar(true);
      return;
    }

    if (event.key === 'PageUp') {
      event.preventDefault();
      stepMonth(-1);
      return;
    }

    if (event.key === 'PageDown') {
      event.preventDefault();
      stepMonth(1);
      return;
    }

    if (viewMode !== 'days') return;

    const arrowOffsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const delta = arrowOffsets[event.key];
    if (!delta) return;

    const active = document.activeElement as HTMLElement | null;
    const currentIso = active?.getAttribute('data-date-iso');
    if (!currentIso) return;

    event.preventDefault();
    const targetIso = addDaysIso(currentIso, delta);
    if (!targetIso) return;
    if (min && targetIso < min) return;
    if (max && targetIso > max) return;

    const parsed = parseIsoParts(targetIso);
    if (parsed && (parsed.year !== viewYear || parsed.month !== viewMonth)) {
      setMonthSlideDir(delta > 0 ? 1 : -1);
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }

    requestAnimationFrame(() => {
      const nextBtn = gridRef.current?.querySelector<HTMLButtonElement>(
        `button[data-date-iso="${targetIso}"]`
      );
      nextBtn?.focus();
    });
  }

  const cells = useMemo(
    () => buildCalendarCells(viewYear, viewMonth, todayIso, min, max),
    [viewYear, viewMonth, todayIso, min, max]
  );

  // Determine active visual range (supports live hover preview when picking check-out)
  const effectiveRangeStart = rangeStart || (value && rangeEnd ? value : '');
  const effectiveRangeEnd =
    rangeEnd ||
    (effectiveRangeStart && hoveredIso && hoveredIso > effectiveRangeStart
      ? hoveredIso
      : '');
  const nightsBetween = diffNights(
    rangeStart || (value && rangeEnd ? value : ''),
    rangeEnd || (rangeStart && value ? value : '')
  );

  const isTodaySelectable =
    (!min || todayIso >= min) && (!max || todayIso <= max);

  const quickStayTargetIso =
    quickStayBaseDate && ISO_DATE_RE.test(quickStayBaseDate)
      ? addDaysIso(quickStayBaseDate, 30)
      : '';
  const isQuickStayValid = Boolean(
    quickStayTargetIso &&
      (!min || quickStayTargetIso >= min) &&
      (!max || quickStayTargetIso <= max)
  );

  const compact = size === 'sm';
  const surfaceClasses =
    triggerSurface === 'canvas'
      ? 'bg-[#FAF9F6] focus:bg-white'
      : 'bg-white';

  const sizeClasses = compact
    ? 'min-h-[46px] sm:min-h-[38px] px-3 sm:px-2.5 py-2 sm:py-1.5 text-base sm:text-xs rounded-xl'
    : 'min-h-[48px] sm:min-h-[46px] px-4 py-2.5 text-base sm:text-[15px] rounded-xl';

  const stateBorderClasses = hasError
    ? 'border-[#B42318] focus-visible:border-[#B42318] focus-visible:ring-2 focus-visible:ring-[#B42318]/15'
    : isOpen
      ? 'border-[#1E4D3B] ring-2 ring-[#1E4D3B]/15 bg-white'
      : 'border-[#DCD9D0] hover:border-[#BEB9AE] focus-visible:border-[#1E4D3B] focus-visible:ring-2 focus-visible:ring-[#1E4D3B]/15';

  const alignClasses =
    align === 'right'
      ? 'left-0 sm:left-auto sm:right-0'
      : 'left-0';

  const popoverWidthClasses = compact
    ? 'w-[286px] sm:w-[304px] p-3'
    : 'w-full min-w-[296px] sm:w-[336px] p-3.5 sm:p-4';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {name && (
        <input type="hidden" name={name} value={value} required={required} />
      )}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onClick={() => {
          if (isOpen) {
            closeCalendar(false);
            onBlur?.();
          } else {
            openCalendar();
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`flex w-full items-center justify-between gap-2 border text-left transition-all duration-150 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F4F0] disabled:text-[#525651] cursor-pointer ${surfaceClasses} ${sizeClasses} ${stateBorderClasses}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <CalendarIcon
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 transition-colors ${
              value || isOpen ? 'text-[#1E4D3B]' : 'text-[#6B706B]'
            }`}
          />
          <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
            <span
              className={`truncate tabular-nums ${
                value ? 'font-medium text-[#1C1E1C]' : 'text-[#6B706B]'
              }`}
            >
              {value ? formatTriggerDate(value, compact) : placeholder}
            </span>
            {!compact && nightsBetween !== null && quickStayBaseDate && (
              <span className="hidden sm:inline shrink-0 text-xs text-[#615850] tabular-nums">
                {nightsBetween} {nightsBetween === 1 ? 'night' : 'nights'}
              </span>
            )}
          </span>
        </span>

        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isOpen ? 'rotate-180 text-[#1E4D3B]' : 'text-[#525651]'
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id={dialogId}
            role="dialog"
            aria-modal="false"
            aria-label={ariaLabel || 'Choose date'}
            onKeyDown={handleDialogKeyDown}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: openAbove ? 6 : -6, scale: 0.985 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: openAbove ? 4 : -4, scale: 0.985 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.1 : 0.18,
              ease: EASE_SMOOTH,
            }}
            style={{
              transformOrigin: openAbove ? 'bottom center' : 'top center',
            }}
            className={`absolute z-40 rounded-2xl border border-[#DCD9D0] bg-white shadow-[0_20px_50px_-12px_rgba(20,32,28,0.2),0_4px_14px_rgba(20,32,28,0.06)] ${alignClasses} ${popoverWidthClasses} ${
              openAbove ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
          >
            {/* Header bar: Month/Year toggle + Prev/Next navigation */}
            <div className="flex items-center justify-between gap-2 border-b border-[#EFECE5] pb-2.5">
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) => (prev === 'days' ? 'months' : 'days'))
                }
                aria-expanded={viewMode === 'months'}
                aria-label="Toggle month and year selector"
                className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1.5 font-display text-[15px] font-semibold tracking-tight text-[#14201C] transition-colors hover:bg-[#FAF9F6] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
              >
                <span>
                  {MONTH_NAMES[viewMonth]} {viewYear}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 text-[#525651] transition-transform duration-150 ${
                    viewMode === 'months' ? 'rotate-180 text-[#1E4D3B]' : ''
                  }`}
                />
              </button>

              {viewMode === 'days' ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] text-[#2B2520] transition-colors hover:border-[#1E4D3B]/40 hover:bg-[#EFF4F1] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] text-[#2B2520] transition-colors hover:border-[#1E4D3B]/40 hover:bg-[#EFF4F1] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y - 1)}
                    aria-label="Previous year"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] text-[#2B2520] transition-colors hover:border-[#1E4D3B]/40 hover:bg-[#EFF4F1] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[48px] text-center font-display text-xs font-semibold text-[#14201C] tabular-nums">
                    {viewYear}
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewYear((y) => y + 1)}
                    aria-label="Next year"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] text-[#2B2520] transition-colors hover:border-[#1E4D3B]/40 hover:bg-[#EFF4F1] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {viewMode === 'months' ? (
              <div className="grid grid-cols-3 gap-1.5 py-3">
                {MONTH_SHORT_NAMES.map((label, monthIndex) => {
                  const isActiveMonth = monthIndex === viewMonth;
                  const monthLastDay = toIsoDate(viewYear, monthIndex + 1, 0);
                  const monthFirstDay = toIsoDate(viewYear, monthIndex, 1);
                  const isMonthDisabled =
                    Boolean(min && monthLastDay < min) ||
                    Boolean(max && monthFirstDay > max);

                  return (
                    <button
                      key={label}
                      type="button"
                      disabled={isMonthDisabled}
                      onClick={() => {
                        setViewMonth(monthIndex);
                        setViewMode('days');
                      }}
                      className={`min-h-[40px] rounded-xl text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] ${
                        isMonthDisabled
                          ? 'text-[#C8C4BA] cursor-not-allowed'
                          : isActiveMonth
                            ? 'bg-[#1E4D3B] text-white font-semibold shadow-sm cursor-pointer'
                            : 'bg-[#FAF9F6] text-[#1C1E1C] hover:bg-[#EFF4F1] hover:text-[#1E4D3B] cursor-pointer'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                {/* Weekday headers */}
                <div className="grid grid-cols-7 pt-2.5 pb-1.5">
                  {WEEKDAY_LABELS.map((dayLabel) => (
                    <div
                      key={dayLabel}
                      className="text-center text-[11px] font-semibold tracking-wider text-[#6B706B]"
                    >
                      {dayLabel}
                    </div>
                  ))}
                </div>

                {/* Day grid */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${viewYear}-${viewMonth}`}
                    ref={gridRef}
                    role="grid"
                    aria-label={`${MONTH_NAMES[viewMonth]} ${viewYear}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: monthSlideDir * 8 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: monthSlideDir * -8 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.08 : 0.15,
                      ease: EASE_SMOOTH,
                    }}
                    className="grid grid-cols-7 gap-y-1"
                  >
                    {cells.map((cell) => {
                      const isSelected = cell.iso === value;
                      const isRangeStart = Boolean(
                        effectiveRangeStart && cell.iso === effectiveRangeStart
                      );
                      const isRangeEnd = Boolean(
                        effectiveRangeEnd && cell.iso === effectiveRangeEnd
                      );
                      const isInRange = Boolean(
                        effectiveRangeStart &&
                          effectiveRangeEnd &&
                          cell.iso > effectiveRangeStart &&
                          cell.iso < effectiveRangeEnd
                      );
                      const isHoverPreview = Boolean(
                        !rangeEnd &&
                          effectiveRangeStart &&
                          hoveredIso &&
                          hoveredIso > effectiveRangeStart &&
                          cell.iso > effectiveRangeStart &&
                          cell.iso <= hoveredIso
                      );

                      const hasSpan = Boolean(
                        effectiveRangeStart &&
                          effectiveRangeEnd &&
                          effectiveRangeEnd > effectiveRangeStart
                      );

                      const spanTrackClass = isInRange
                        ? isHoverPreview
                          ? 'bg-[#F4F8F5]'
                          : 'bg-[#EEF4F0]'
                        : isRangeStart && hasSpan
                          ? 'bg-gradient-to-r from-transparent via-[#EEF4F0] to-[#EEF4F0] rounded-l-xl'
                          : isRangeEnd && hasSpan
                            ? 'bg-gradient-to-l from-transparent via-[#EEF4F0] to-[#EEF4F0] rounded-r-xl'
                            : '';

                      const isEndpointSelected =
                        isSelected || (isRangeStart && Boolean(rangeStart)) || (isRangeEnd && Boolean(rangeEnd));

                      return (
                        <div
                          key={cell.iso}
                          className={`relative flex items-center justify-center ${spanTrackClass}`}
                        >
                          <button
                            type="button"
                            data-date-iso={cell.iso}
                            disabled={cell.isDisabled}
                            aria-label={formatTriggerDate(cell.iso, false)}
                            aria-selected={isSelected}
                            onMouseEnter={() => {
                              if (!cell.isDisabled) {
                                setHoveredIso(cell.iso);
                              }
                            }}
                            onMouseLeave={() => setHoveredIso(null)}
                            onClick={() => selectDate(cell.iso)}
                            className={`relative z-10 flex w-full items-center justify-center rounded-xl text-xs sm:text-[13px] tabular-nums transition-colors duration-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] ${
                              compact ? 'h-8 sm:h-8' : 'h-9 sm:h-10'
                            } ${
                              cell.isDisabled
                                ? isRangeStart || isRangeEnd
                                  ? 'bg-[#DCE8E1] font-semibold text-[#173E2F] cursor-not-allowed'
                                  : 'text-[#C8C4BA] cursor-not-allowed'
                                : isSelected
                                  ? 'bg-[#1E4D3B] font-semibold text-white shadow-[0_4px_12px_rgba(30,77,59,0.28)] cursor-pointer'
                                  : isEndpointSelected
                                    ? 'bg-[#2C5B48] font-semibold text-white cursor-pointer'
                                    : isInRange
                                      ? 'font-medium text-[#173E2F] hover:bg-[#DFECE4] cursor-pointer'
                                      : cell.isToday
                                        ? 'ring-1 ring-inset ring-[#1E4D3B]/45 font-semibold text-[#1E4D3B] hover:bg-[#EFF4F1] cursor-pointer'
                                        : cell.inCurrentMonth
                                          ? 'font-medium text-[#1C1E1C] hover:bg-[#F4F1EA] cursor-pointer'
                                          : 'text-[#A8A399] hover:bg-[#FAF9F6] hover:text-[#1C1E1C] cursor-pointer'
                            }`}
                          >
                            <span>{cell.day}</span>
                          </button>
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </>
            )}

            {/* Footer bar */}
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#EFECE5] pt-2.5">
              <span className="truncate text-[11px] font-medium text-[#6B706B] tabular-nums">
                {nightsBetween !== null ? (
                  <span className="text-[#1E4D3B]">
                    {nightsBetween} {nightsBetween === 1 ? 'night' : 'nights'}{' '}
                    selected
                  </span>
                ) : value ? (
                  formatTriggerDate(value, false)
                ) : (
                  'Select a date'
                )}
              </span>

              <div className="flex items-center gap-1 shrink-0">
                {value && (
                  <button
                    type="button"
                    onClick={() => {
                      onChange('');
                      closeCalendar(true);
                    }}
                    className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#525651] transition-colors hover:bg-[#FAF9F6] hover:text-[#1C1E1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    Clear
                  </button>
                )}

                {isQuickStayValid ? (
                  <button
                    type="button"
                    onClick={() => selectDate(quickStayTargetIso)}
                    className="rounded-lg bg-[#EFF4F1] px-2.5 py-1 text-xs font-semibold text-[#1E4D3B] transition-colors hover:bg-[#DFECE4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    +30 nights
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (isTodaySelectable) {
                        selectDate(todayIso);
                      } else {
                        const parsedToday = parseIsoParts(todayIso)!;
                        setViewYear(parsedToday.year);
                        setViewMonth(parsedToday.month);
                        setViewMode('days');
                      }
                    }}
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#1E4D3B] transition-colors hover:bg-[#EFF4F1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                  >
                    Today
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
