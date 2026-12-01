import { useState } from 'react';
import { Building2, Check } from 'lucide-react';
import { PROPERTY_OPTIONS } from '../config/n8n';
import type { PropertyOption } from '../types/quote';

interface PropertySelectorProps {
  value: PropertyOption | '';
  onChange: (property: PropertyOption) => void;
  disabled?: boolean;
  error?: string;
}

export function PropertySelector({
  value,
  onChange,
  disabled = false,
  error,
}: PropertySelectorProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <div className="flex items-baseline justify-between gap-2">
        <legend className="text-sm font-medium text-[#1C1E1C] leading-snug">
          Property
          <span className="ml-1 text-[#1E4D3B]" aria-hidden="true">
            *
          </span>
        </legend>
        <span className="text-xs text-[#6B706B]">Select one residence</span>
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        role="radiogroup"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'property-error' : undefined}
      >
        {PROPERTY_OPTIONS.map((option) => {
          const isSelected = value === option.value;
          const imageFailed = failedImages[option.value];

          return (
            <label
              key={option.value}
              className={`group relative flex flex-col overflow-hidden rounded-xl border transition-all duration-150 ${
                disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
              } ${
                isSelected
                  ? 'border-[#1E4D3B] bg-[#F4F7F5] ring-2 ring-[#1E4D3B]/15'
                  : error
                    ? 'border-[#B42318] bg-white hover:border-[#931C14]'
                    : 'border-[#E2DFD7] bg-white hover:border-[#BEB9AE]'
              }`}
            >
              <input
                type="radio"
                name="property"
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                disabled={disabled}
                className="sr-only"
              />

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE5]">
                {!imageFailed ? (
                  <img
                    src={option.imageSrc}
                    alt={option.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [option.value]: true,
                      }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFECE5] to-[#E4E0D6] text-[#575B56]">
                    <Building2 className="h-6 w-6" aria-hidden="true" />
                    <span className="text-xs font-medium">{option.label}</span>
                  </div>
                )}

                <span
                  aria-hidden="true"
                  className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-150 ${
                    isSelected
                      ? 'border-[#1E4D3B] bg-[#1E4D3B] text-white'
                      : 'border-white/80 bg-white/90 text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="font-display text-[15px] font-semibold text-[#1C1E1C]">
                    {option.label}
                  </div>
                  <p className="text-xs text-[#575B56] truncate">
                    {option.subtitle}
                  </p>
                </div>
                <span
                  className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                    isSelected ? 'text-[#1E4D3B]' : 'text-[#6B706B]'
                  }`}
                >
                  {isSelected ? 'Selected' : 'Select'}
                </span>
              </div>
            </label>
          );
        })}
      </div>

      {error && (
        <p
          id="property-error"
          role="alert"
          className="text-xs font-medium text-[#B42318] leading-relaxed"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
