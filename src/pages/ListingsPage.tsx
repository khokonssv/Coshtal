import { useMemo, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { Reveal } from '../components/motion/Reveal';
import { PropertyCard } from '../components/PropertyCard';
import { CustomDropdown } from '../components/ui/CustomDropdown';
import { Link } from '../context/RouterContext';
import { PROPERTY_LISTINGS } from '../data/properties';
import type { BedroomCategory, NeighborhoodName } from '../types/property';

const BEDROOM_FILTERS: ReadonlyArray<'All' | BedroomCategory> = [
  'All',
  'Studio',
  '1 Bed',
  '2 Beds',
  '3 Beds',
];

const NEIGHBORHOOD_FILTERS: ReadonlyArray<'All' | NeighborhoodName> = [
  'All',
  'Marina District',
  'Pacific Heights',
  'Harborview',
  'Cedar Ridge',
  'North Beach',
];

export function ListingsPage() {
  const [bedroomFilter, setBedroomFilter] = useState<'All' | BedroomCategory>(
    'All'
  );
  const [neighborhoodFilter, setNeighborhoodFilter] = useState<
    'All' | NeighborhoodName
  >('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProperties = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PROPERTY_LISTINGS.filter((property) => {
      if (
        bedroomFilter !== 'All' &&
        property.bedroomCategory !== bedroomFilter
      ) {
        return false;
      }
      if (
        neighborhoodFilter !== 'All' &&
        property.neighborhood !== neighborhoodFilter
      ) {
        return false;
      }
      if (query) {
        const searchable =
          `${property.name} ${property.neighborhood} ${property.addressArea} ${property.subtitle} ${property.summary}`.toLowerCase();
        if (!searchable.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [bedroomFilter, neighborhoodFilter, searchQuery]);

  const hasActiveFilters =
    bedroomFilter !== 'All' ||
    neighborhoodFilter !== 'All' ||
    searchQuery.trim().length > 0;

  function clearFilters() {
    setBedroomFilter('All');
    setNeighborhoodFilter('All');
    setSearchQuery('');
  }

  return (
    <div className="page-container pt-8 pb-14 sm:pt-16 sm:pb-24">
      <Reveal immediate distance={18} duration={0.5}>
        <div className="flex flex-col justify-between gap-6 border-b border-[#E7E4DC] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1E4D3B]">
              Portfolio Directory
            </p>
            <h1 className="mt-2.5 font-display text-[1.875rem] font-semibold tracking-tight text-[#1C1E1C] sm:text-4xl [text-wrap:balance]">
              Furnished Residences
            </h1>
            <p className="mt-3 text-base text-[#525651] leading-relaxed">
              Explore all {PROPERTY_LISTINGS.length} turnkey homes available for
              medium-term stays. Select any residence to inspect full
              specifications and request a tailored quote.
            </p>
          </div>

          <div className="flex w-full sm:w-auto flex-col items-start sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4 shrink-0">
            <span className="text-sm font-medium text-[#525651] tabular-nums whitespace-nowrap">
              Showing {filteredProperties.length} of {PROPERTY_LISTINGS.length}{' '}
              residences
            </span>
            <Link
              to="/quote"
              className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center rounded-xl bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#163B2D] active:scale-[0.985] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] whitespace-nowrap shrink-0"
            >
              Request Quote
            </Link>
          </div>
        </div>
      </Reveal>

      <Reveal immediate delay={0.08} distance={16} duration={0.5}>
        <div className="mt-6 sm:mt-8 flex flex-col gap-3.5 sm:rounded-2xl sm:border sm:border-[#E7E4DC] sm:bg-white sm:p-4 sm:shadow-[var(--shadow-card)] lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 -mx-[max(var(--gutter),env(safe-area-inset-left))] sm:mx-0">
            <div
              role="group"
              aria-label="Filter by bedrooms"
              className="flex flex-nowrap overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-[max(var(--gutter),env(safe-area-inset-left))] items-center gap-1 border-y border-[#ECEAE4] bg-[#FAF9F6] px-[max(var(--gutter),env(safe-area-inset-left))] py-1 sm:inline-flex sm:flex-wrap sm:overflow-visible sm:scroll-pl-0 sm:rounded-xl sm:border sm:p-1"
            >
              {BEDROOM_FILTERS.map((option) => {
                const active = bedroomFilter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBedroomFilter(option)}
                    aria-pressed={active}
                    className={`min-h-[44px] min-w-[44px] snap-start rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] ${
                      active
                        ? 'bg-[#1E4D3B] text-white shadow-xs'
                        : 'text-[#525651] hover:bg-white hover:text-[#1C1E1C]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-px right-0 w-6 bg-gradient-to-l from-[#FAF9F6] to-transparent sm:hidden"
            />
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#E7E4DC] bg-white p-3.5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none">
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525651]"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search neighborhood or home..."
                aria-label="Search residences"
                className="min-h-[44px] w-full rounded-xl border border-[#DCD9D0] bg-[#FAF9F6] pl-10 pr-4 text-base sm:text-sm text-[#1C1E1C] placeholder:text-[#6B706B] transition-colors focus:border-[#1E4D3B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 sm:w-64"
              />
            </div>

            <CustomDropdown
              ariaLabel="Filter by neighborhood"
              triggerSurface="canvas"
              value={neighborhoodFilter}
              onChange={(val) =>
                setNeighborhoodFilter(val as 'All' | NeighborhoodName)
              }
              options={NEIGHBORHOOD_FILTERS.map((neighborhood) => ({
                value: neighborhood,
                label:
                  neighborhood === 'All' ? 'All Neighborhoods' : neighborhood,
              }))}
              leadingIcon={<MapPin className="h-4 w-4" />}
              className="w-full sm:w-52"
            />

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-[#DCD9D0] bg-white px-4 text-xs font-medium text-[#525651] transition-colors hover:border-[#BEB9AE] hover:bg-[#FAF9F6] hover:text-[#1C1E1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>
      </Reveal>

      {filteredProperties.length === 0 ? (
        <Reveal immediate distance={16} duration={0.45}>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 rounded-2xl border border-[#E7E4DC] bg-white px-6 py-16 text-center shadow-[var(--shadow-card)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF4F1] text-[#1E4D3B]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display text-lg font-semibold text-[#1C1E1C]">
              No residences match those filters
            </p>
            <p className="max-w-md text-sm text-[#525651] leading-relaxed">
              Adjust your bedroom count, neighborhood, or search keywords to see
              available Cohostal properties.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-1 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 cursor-pointer"
            >
              Show All {PROPERTY_LISTINGS.length} Residences
            </button>
          </div>
        </Reveal>
      ) : (
        <div
          key={`${bedroomFilter}-${neighborhoodFilter}-${searchQuery.trim()}`}
          className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
        >
          {filteredProperties.map((property, index) => (
            <PropertyCard
              key={property.slug}
              property={property}
              index={index}
              viewportReveal
            />
          ))}
        </div>
      )}
    </div>
  );
}
