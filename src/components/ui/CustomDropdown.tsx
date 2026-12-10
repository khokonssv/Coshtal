import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { EASE_SMOOTH } from '../../lib/motion';

export interface CustomDropdownOption {
  value: string;
  label: string;
  description?: string;
  trailing?: string;
}

interface CustomDropdownProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: ReadonlyArray<CustomDropdownOption>;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  ariaLabel?: string;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
  leadingIcon?: ReactNode;
  menuHeader?: string;
  size?: 'sm' | 'md';
  triggerSurface?: 'white' | 'canvas';
  maxHeightClassName?: string;
  className?: string;
}

export function CustomDropdown({
  id,
  value,
  onChange,
  onBlur,
  options,
  placeholder = 'Select an option...',
  disabled = false,
  hasError = false,
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  leadingIcon,
  menuHeader,
  size = 'md',
  triggerSurface = 'white',
  maxHeightClassName = 'max-h-[320px]',
  className = '',
}: CustomDropdownProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;
  const prefersReducedMotion = Boolean(useReducedMotion());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(() => {
    const idx = options.findIndex((opt) => opt.value === value);
    return idx >= 0 ? idx : 0;
  });

  const selectedOption = options.find((opt) => opt.value === value) ?? null;

  useEffect(() => {
    const idx = options.findIndex((opt) => opt.value === value);
    if (idx >= 0) {
      setHighlightedIndex(idx);
    }
  }, [value, options]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node | null)
      ) {
        setIsOpen(false);
        onBlur?.();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node | null)
      ) {
        setIsOpen(false);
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

  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-option-index="${highlightedIndex}"]`
    );
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, highlightedIndex]);

  function openMenu() {
    if (disabled) return;
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;
      setOpenAbove(spaceBelow < 240 && spaceAbove > spaceBelow);
    }
    const currentIdx = options.findIndex((opt) => opt.value === value);
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
    setIsOpen(true);
  }

  function closeMenu(focusTrigger = false) {
    setIsOpen(false);
    if (focusTrigger) {
      triggerRef.current?.focus();
    }
  }

  function commitSelection(option: CustomDropdownOption) {
    onChange(option.value);
    closeMenu(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    if (!isOpen) {
      if (
        event.key === 'Enter' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp'
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        setHighlightedIndex((prev) =>
          options.length === 0 ? 0 : (prev + 1) % options.length
        );
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        setHighlightedIndex((prev) =>
          options.length === 0
            ? 0
            : (prev - 1 + options.length) % options.length
        );
        break;
      }
      case 'Home': {
        event.preventDefault();
        setHighlightedIndex(0);
        break;
      }
      case 'End': {
        event.preventDefault();
        setHighlightedIndex(Math.max(0, options.length - 1));
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const option = options[highlightedIndex];
        if (option) {
          commitSelection(option);
        }
        break;
      }
      case 'Escape': {
        event.preventDefault();
        closeMenu(true);
        break;
      }
      case 'Tab': {
        setIsOpen(false);
        onBlur?.();
        break;
      }
    }
  }

  const surfaceClasses =
    triggerSurface === 'canvas'
      ? 'bg-[#FAF9F6] focus:bg-white'
      : 'bg-white';

  const sizeClasses =
    size === 'sm'
      ? 'min-h-[46px] sm:min-h-[38px] px-3 py-2 sm:py-1.5 text-base sm:text-xs rounded-xl'
      : 'min-h-[48px] sm:min-h-[46px] px-4 py-2.5 text-base sm:text-[15px] rounded-xl';

  const stateBorderClasses = hasError
    ? 'border-[#B42318] focus-visible:border-[#B42318] focus-visible:ring-2 focus-visible:ring-[#B42318]/15'
    : isOpen
      ? 'border-[#1E4D3B] ring-2 ring-[#1E4D3B]/15 bg-white'
      : 'border-[#DCD9D0] hover:border-[#BEB9AE] focus-visible:border-[#1E4D3B] focus-visible:ring-2 focus-visible:ring-[#1E4D3B]/15';

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-activedescendant={
          isOpen && options[highlightedIndex]
            ? `${listboxId}-opt-${highlightedIndex}`
            : undefined
        }
        onClick={() => {
          if (isOpen) {
            closeMenu(false);
            onBlur?.();
          } else {
            openMenu();
          }
        }}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2.5 border text-left transition-all duration-150 focus:outline-none disabled:cursor-not-allowed disabled:bg-[#F5F4F0] disabled:text-[#525651] cursor-pointer ${surfaceClasses} ${sizeClasses} ${stateBorderClasses}`}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          {leadingIcon && (
            <span
              aria-hidden="true"
              className={`shrink-0 transition-colors ${
                selectedOption || isOpen ? 'text-[#1E4D3B]' : 'text-[#6B706B]'
              }`}
            >
              {leadingIcon}
            </span>
          )}
          <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
            <span
              className={`truncate ${
                selectedOption
                  ? 'font-medium text-[#1C1E1C]'
                  : 'text-[#6B706B]'
              }`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            {selectedOption?.trailing && size === 'md' && (
              <span className="hidden sm:inline shrink-0 text-xs text-[#615850] tabular-nums">
                {selectedOption.trailing}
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
            className={`absolute left-0 right-0 z-40 rounded-2xl border border-[#DCD9D0] bg-white p-1.5 shadow-[0_20px_50px_-12px_rgba(20,32,28,0.2),0_4px_14px_rgba(20,32,28,0.06)] ${
              openAbove ? 'bottom-full mb-2' : 'top-full mt-2'
            }`}
          >
            {menuHeader && (
              <div className="border-b border-[#EFECE5] px-3 pt-1.5 pb-2 mb-1 text-[11px] font-medium tracking-wide text-[#6B706B]">
                {menuHeader}
              </div>
            )}
            <div
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel || menuHeader || 'Options'}
              className={`${maxHeightClassName} overflow-y-auto overscroll-contain space-y-0.5 [scrollbar-width:thin] [scrollbar-color:#D5D1C6_transparent]`}
            >
              {options.map((option, index) => {
                const isSelected = option.value === value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <button
                    key={option.value}
                    id={`${listboxId}-opt-${index}`}
                    data-option-index={index}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => commitSelection(option)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl text-left transition-colors duration-100 focus:outline-none cursor-pointer ${
                      size === 'sm'
                        ? 'min-h-[40px] px-3 py-2'
                        : 'min-h-[44px] px-3.5 py-2.5'
                    } ${
                      isSelected
                        ? 'bg-[#F4F8F5] text-[#173E2F]'
                        : isHighlighted
                          ? 'bg-[#FAF9F6] text-[#1C1E1C]'
                          : 'text-[#1C1E1C] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <span
                          className={`truncate ${
                            size === 'sm' ? 'text-xs' : 'text-sm'
                          } ${
                            isSelected
                              ? 'font-semibold text-[#173E2F]'
                              : 'font-medium text-[#1C1E1C]'
                          }`}
                        >
                          {option.label}
                        </span>
                        {option.trailing && (
                          <span
                            className={`shrink-0 tabular-nums ${
                              size === 'sm' ? 'text-[11px]' : 'text-xs'
                            } ${
                              isSelected ? 'text-[#2C5B48]' : 'text-[#615850]'
                            }`}
                          >
                            {option.trailing}
                          </span>
                        )}
                      </div>
                      {option.description && (
                        <p
                          className={`mt-0.5 leading-snug ${
                            size === 'sm' ? 'text-[11px]' : 'text-xs'
                          } ${
                            isSelected ? 'text-[#2C5B48]' : 'text-[#615850]'
                          }`}
                        >
                          {option.description}
                        </p>
                      )}
                    </div>

                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-opacity ${
                        isSelected
                          ? 'bg-[#1E4D3B] text-white opacity-100'
                          : 'opacity-0'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[2.5]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
