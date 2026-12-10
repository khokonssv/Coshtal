import { AlertCircle, Building2 } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { PROPERTY_LISTINGS } from '../data/properties';
import type { PropertyListing } from '../types/property';
import { PropertyVisual } from './PropertyVisual';
import {
  CustomDropdown,
  type CustomDropdownOption,
} from './ui/CustomDropdown';

interface PropertySelectorProps {
  selectedSlug: string;
  onSelectProperty: (listing: PropertyListing) => void;
  disabled?: boolean;
  error?: string;
}

const PROPERTY_DROPDOWN_OPTIONS: ReadonlyArray<CustomDropdownOption> =
  PROPERTY_LISTINGS.map((listing) => ({
    value: listing.slug,
    label: `${listing.n8nUnit} — ${listing.neighborhood}`,
    description: `${listing.name} · ${listing.bedroomCategory} · ${listing.areaSqFt.toLocaleString('en-US')} sq ft`,
    trailing: `${listing.bedroomCategory}`,
  }));

export function PropertySelector({
  selectedSlug,
  onSelectProperty,
  disabled = false,
  error,
}: PropertySelectorProps) {
  const selectedListing = PROPERTY_LISTINGS.find(
    (item) => item.slug === selectedSlug
  );

  return (
    <fieldset className="flex flex-col gap-3" disabled={disabled}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="quote-property-select"
          className="text-sm font-medium text-[#1C1E1C] leading-snug"
        >
          Property
          <span className="ml-1 text-[#1E4D3B]" aria-hidden="true">
            *
          </span>
        </label>
        <Link
          to="/listings"
          className="inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-medium text-[#1E4D3B] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0"
        >
          Browse all {PROPERTY_LISTINGS.length} residences
        </Link>
      </div>

      <CustomDropdown
        id="quote-property-select"
        value={selectedSlug}
        onChange={(slug) => {
          const listing = PROPERTY_LISTINGS.find((item) => item.slug === slug);
          if (listing) {
            onSelectProperty(listing);
          }
        }}
        options={PROPERTY_DROPDOWN_OPTIONS}
        placeholder="Select a Cohostal residence..."
        menuHeader={`All ${PROPERTY_LISTINGS.length} furnished residences`}
        leadingIcon={<Building2 className="h-4 w-4" />}
        disabled={disabled}
        hasError={Boolean(error)}
        ariaInvalid={Boolean(error)}
        ariaDescribedBy={error ? 'property-error' : undefined}
      />

      {selectedListing && (
        <div className="flex flex-col gap-4 rounded-xl border border-[#CFE2D8] bg-[#F4F8F5]/75 p-4 sm:flex-row sm:items-center">
          <div className="w-full overflow-hidden rounded-lg border border-[#E7E4DC] sm:w-36 shrink-0">
            <PropertyVisual
              property={selectedListing}
              aspectClassName="aspect-[4/3]"
              loading="lazy"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#525651] tabular-nums">
              <span className="font-medium text-[#1C1E1C]">
                {selectedListing.neighborhood}
              </span>
              <span aria-hidden="true">·</span>
              <span>{selectedListing.bedroomCategory}</span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedListing.areaSqFt.toLocaleString('en-US')} sq ft
              </span>
              <span aria-hidden="true">·</span>
              <span>{selectedListing.minimumNights}+ nights min</span>
            </div>
            <p className="font-display text-sm font-semibold text-[#1C1E1C] break-words">
              {selectedListing.name}
            </p>
            <p className="text-xs text-[#525651] line-clamp-2 leading-relaxed">
              {selectedListing.subtitle}
            </p>
            <div className="pt-0.5">
              <Link
                to={`/properties/${selectedListing.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-md text-xs font-medium text-[#1E4D3B] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B]"
              >
                View residence specifications
              </Link>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p
          id="property-error"
          role="alert"
          className="flex items-start gap-1.5 text-xs font-medium text-[#B42318] leading-relaxed"
        >
          <AlertCircle
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}
