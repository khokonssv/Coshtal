import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  CalendarClock,
  Car,
  Check,
  ChevronRight,
  FileSpreadsheet,
  MapPin,
  Maximize2,
  PawPrint,
  Users,
  Wifi,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Reveal } from '../components/motion/Reveal';
import { PropertyCard } from '../components/PropertyCard';
import { ArchitecturalPlanPlate } from '../components/PropertyVisual';
import { Link, useRouter } from '../context/RouterContext';
import { getPropertyBySlug, PROPERTY_LISTINGS } from '../data/properties';
import {
  BUTTON_HOVER_TRANSITION,
  DURATIONS,
  EASE_SMOOTH,
  stagger,
  VIEWPORT_ONCE,
} from '../lib/motion';

interface PropertyDetailsPageProps {
  slug: string;
}

const GALLERY_SWIPE_THRESHOLD_PX = 40;

export function PropertyDetailsPage({ slug }: PropertyDetailsPageProps) {
  const { navigate } = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const property = getPropertyBySlug(slug);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [failedGallerySrcs, setFailedGallerySrcs] = useState<
    Record<string, boolean>
  >({});
  const galleryTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setSelectedMediaIndex(0);
    setFailedGallerySrcs({});
  }, [slug]);

  useEffect(() => {
    if (!property) {
      document.body.classList.remove('has-mobile-sticky-bar');
      return;
    }
    document.body.classList.add('has-mobile-sticky-bar');
    return () => {
      document.body.classList.remove('has-mobile-sticky-bar');
    };
  }, [property]);

  const relatedProperties = useMemo(() => {
    if (!property) return [];
    return PROPERTY_LISTINGS.filter((item) => item.slug !== property.slug)
      .sort((a, b) => {
        const aSameNeighborhood =
          a.neighborhood === property.neighborhood ? 1 : 0;
        const bSameNeighborhood =
          b.neighborhood === property.neighborhood ? 1 : 0;
        return bSameNeighborhood - aSameNeighborhood;
      })
      .slice(0, 2);
  }, [property]);

  if (!property) {
    return (
      <div className="page-container py-20 text-center">
        <Reveal immediate distance={16} duration={0.45}>
          <div className="rounded-2xl border border-[#E7E4DC] bg-white px-6 py-14 shadow-[var(--shadow-card)]">
            <h1 className="font-display text-2xl font-semibold text-[#1C1E1C]">
              Residence Not Found
            </h1>
            <p className="mt-2 text-sm text-[#525651]">
              The property you requested may have moved or is not listed in our
              current directory.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/listings"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B]"
              >
                Browse All {PROPERTY_LISTINGS.length} Residences
              </Link>
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[#DCD9D0] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1E1C] hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B]"
              >
                Return Home
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    );
  }

  const bedroomDisplay =
    property.bedrooms === 0
      ? 'Studio'
      : property.bedrooms === 1
        ? '1 Bedroom'
        : `${property.bedrooms} Bedrooms`;
  const bathroomDisplay =
    property.bathrooms === 1 ? '1 Bathroom' : `${property.bathrooms} Bathrooms`;

  const mediaSlots: Array<
    | { type: 'plan'; key: string; label: string }
    | { type: 'image'; key: string; src: string; alt: string; label: string }
  > = [
    ...(property.primaryImageSrc
      ? property.galleryImages.map((img, index) => ({
          type: 'image' as const,
          key: `img-${index}`,
          src: img.src,
          alt: img.alt,
          label: img.caption,
        }))
      : [
          {
            type: 'plan' as const,
            key: 'plan-primary',
            label: property.architecturalPlan.scaleLabel,
          },
          ...property.galleryImages.map((img, index) => ({
            type: 'image' as const,
            key: `img-${index}`,
            src: img.src,
            alt: img.alt,
            label: img.caption,
          })),
        ]),
    ...(property.primaryImageSrc
      ? [
          {
            type: 'plan' as const,
            key: 'plan-secondary',
            label: 'Floorplan & Dimensions',
          },
        ]
      : []),
  ];

  const activeSlot = mediaSlots[selectedMediaIndex] ?? mediaSlots[0];

  const specItems = [
    { icon: BedDouble, label: 'Layout', value: bedroomDisplay, tabular: false },
    { icon: Bath, label: 'Bathrooms', value: bathroomDisplay, tabular: true },
    {
      icon: Maximize2,
      label: 'Living Area',
      value: `${property.areaSqFt.toLocaleString('en-US')} sq ft`,
      tabular: true,
    },
    {
      icon: Users,
      label: 'Occupancy',
      value: `Up to ${property.maxGuests} guests`,
      tabular: true,
    },
    {
      icon: CalendarClock,
      label: 'Minimum Stay',
      value: `${property.minimumNights} nights`,
      tabular: true,
    },
    { icon: Car, label: 'Parking', value: property.parking, tabular: false },
    { icon: PawPrint, label: 'Pets', value: property.petPolicy, tabular: false },
    {
      icon: FileSpreadsheet,
      label: 'Pricing Profile',
      value: `${property.n8nUnit} Schedule`,
      tabular: false,
    },
  ];

  const propertySlug = property.slug;

  function handleRequestQuoteForStay() {
    navigate(`/quote?property=${encodeURIComponent(propertySlug)}`);
  }

  function handleGalleryTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1 || mediaSlots.length <= 1) return;
    const touch = event.touches[0];
    galleryTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleGalleryTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = galleryTouchStartRef.current;
    galleryTouchStartRef.current = null;
    if (!start || event.changedTouches.length !== 1 || mediaSlots.length <= 1) {
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < GALLERY_SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy)) {
      return;
    }
    setSelectedMediaIndex((prev) =>
      dx < 0
        ? (prev + 1) % mediaSlots.length
        : (prev - 1 + mediaSlots.length) % mediaSlots.length
    );
  }

  return (
    <div className="page-container pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:pt-12 lg:pb-20">
      <Reveal immediate distance={12} duration={0.45}>
        <nav
          aria-label="Breadcrumb"
          className="mb-4 sm:mb-6 flex items-center gap-2 text-xs text-[#525651]"
        >
          <Link
            to="/listings"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg pr-2 font-medium text-[#525651] transition-colors hover:text-[#1C1E1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Residences</span>
          </Link>
          <ChevronRight
            className="h-3.5 w-3.5 text-[#7A7E78] shrink-0"
            aria-hidden="true"
          />
          <span className="truncate font-medium text-[#1C1E1C]">
            {property.name}
          </span>
        </nav>
      </Reveal>

      <Reveal immediate delay={0.05} distance={20} duration={0.55}>
        <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <div
              onTouchStart={handleGalleryTouchStart}
              onTouchEnd={handleGalleryTouchEnd}
              className="overflow-hidden rounded-2xl border border-[#E7E4DC] bg-[#EFECE5] shadow-[var(--shadow-card)] aspect-[16/10] touch-pan-y"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlot.key}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? DURATIONS.reduced : 0.25,
                    ease: EASE_SMOOTH,
                  }}
                  className="h-full w-full"
                >
                  {activeSlot.type === 'plan' ||
                  (activeSlot.type === 'image' &&
                    failedGallerySrcs[activeSlot.src]) ? (
                    <ArchitecturalPlanPlate
                      property={property}
                      className="p-4 sm:p-8"
                    />
                  ) : (
                    <img
                      src={activeSlot.src}
                      alt={activeSlot.alt}
                      loading="eager"
                      decoding="async"
                      fetchPriority="high"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedGallerySrcs((prev) => ({
                          ...prev,
                          [activeSlot.src]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <p className="mt-2.5 text-xs font-medium text-[#525651]">
              {activeSlot.label}
            </p>
          </div>

          <div className="-mx-[max(var(--gutter),env(safe-area-inset-left))] flex overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-pl-[max(var(--gutter),env(safe-area-inset-left))] gap-2.5 px-[max(var(--gutter),env(safe-area-inset-left))] pb-1 lg:mx-0 lg:scroll-pl-0 lg:px-0 lg:col-span-3 lg:grid lg:grid-cols-1 lg:gap-3 lg:overflow-visible lg:pb-0">
            {mediaSlots.map((slot, index) => {
              const isActive = index === selectedMediaIndex;
              return (
                <button
                  key={slot.key}
                  type="button"
                  aria-label={slot.label}
                  aria-pressed={isActive}
                  onClick={() => setSelectedMediaIndex(index)}
                  className={`group relative w-28 shrink-0 snap-start sm:w-36 lg:w-full min-h-[44px] overflow-hidden rounded-xl border text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] ${
                    isActive
                      ? 'border-[#1E4D3B] ring-2 ring-[#1E4D3B]/20 shadow-xs'
                      : 'border-[#E7E4DC] opacity-85 hover:opacity-100 hover:border-[#BEB9AE]'
                  }`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFECE5]">
                    {slot.type === 'plan' || failedGallerySrcs[slot.src] ? (
                      <div className="flex h-full w-full items-center justify-center bg-[#F3F0E8] px-3 text-center">
                        <span className="font-display text-xs font-semibold text-[#1E4D3B]">
                          Floorplan & Zones
                        </span>
                      </div>
                    ) : (
                      <img
                        src={slot.src}
                        alt={slot.alt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedGallerySrcs((prev) => ({
                            ...prev,
                            [slot.src]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      <div className="mt-8 sm:mt-10 grid grid-cols-1 items-start gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-8 sm:gap-10 lg:col-span-8">
          <Reveal immediate delay={0.1} distance={18} duration={0.55}>
            <div className="border-b border-[#E7E4DC] pb-7 sm:pb-8">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-[0.08em] text-[#1E4D3B]">
                <span>{property.neighborhood}</span>
                <span aria-hidden="true">·</span>
                <span>{property.addressArea}</span>
                <span aria-hidden="true">·</span>
                <span>{property.orientation}</span>
              </div>

              <h1 className="mt-3 font-display text-[clamp(1.75rem,5vw,2.25rem)] sm:text-4xl font-semibold tracking-tight text-[#1C1E1C] [text-wrap:balance]">
                {property.name}
              </h1>
              <p className="mt-2 text-base font-medium text-[#525651]">
                {property.subtitle}
              </p>
              <p className="mt-4 sm:mt-5 max-w-[65ch] text-base text-[#353835] leading-relaxed">
                {property.description}
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1C1E1C] mb-4 sm:mb-5">
                Residence Specifications
              </h2>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {specItems.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="rounded-xl border border-[#E7E4DC] bg-white p-3.5 sm:p-4 shadow-[var(--shadow-card)]"
                    >
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-[#525651]">
                        <Icon
                          className="h-3.5 w-3.5 text-[#1E4D3B] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{spec.label}</span>
                      </dt>
                      <dd
                        className={`mt-1.5 text-sm font-semibold text-[#1C1E1C] break-words ${
                          spec.tabular ? 'tabular-nums' : ''
                        }`}
                      >
                        {spec.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-1 gap-4 sm:gap-5 border-t border-[#E7E4DC] pt-8 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#E7E4DC] bg-white p-5 sm:p-6 shadow-[var(--shadow-card)]">
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4F1] text-[#1E4D3B]">
                  <Wifi className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#1C1E1C] mb-2">
                  Workspace & Connectivity
                </h2>
                <p className="text-sm text-[#525651] leading-relaxed">
                  {property.workspaceNote}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E7E4DC] bg-white p-5 sm:p-6 shadow-[var(--shadow-card)]">
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4F1] text-[#1E4D3B]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-semibold text-[#1C1E1C] mb-2">
                  Neighborhood & Transit
                </h2>
                <p className="text-sm text-[#525651] leading-relaxed">
                  {property.neighborhoodNote}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="border-t border-[#E7E4DC] pt-8">
              <h2 className="font-display text-xl font-semibold text-[#1C1E1C] mb-5">
                Furnishings & Amenities
              </h2>
              <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {property.amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="flex items-start gap-3 text-sm text-[#353835]"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF4F1] text-[#1E4D3B]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{amenity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal>
            <div className="border-t border-[#E7E4DC] pt-8">
              <h2 className="font-display text-xl font-semibold text-[#1C1E1C] mb-5">
                Included in Every Stay
              </h2>
              <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {property.includedServices.map((service) => (
                  <li
                    key={service}
                    className="flex items-start gap-3 text-sm text-[#353835]"
                  >
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF4F1] text-[#1E4D3B]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="leading-relaxed">{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <Reveal immediate delay={0.14} distance={18} duration={0.55}>
            <div className="rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-1.5 border-b border-[#ECEAE4] pb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#1E4D3B]">
                  Personalized Pricing Inquiry
                </p>
                <h2 className="font-display text-xl font-semibold text-[#1C1E1C]">
                  {property.shortLabel}
                </h2>
                <p className="text-xs font-medium text-[#525651] tabular-nums">
                  {bedroomDisplay} · {bathroomDisplay} ·{' '}
                  {property.areaSqFt.toLocaleString('en-US')} sq ft
                </p>
              </div>

              <div className="flex flex-col gap-3 py-5 text-sm text-[#525651]">
                <div className="flex items-baseline justify-between gap-4">
                  <span>Minimum Term</span>
                  <span className="font-medium text-[#1C1E1C] tabular-nums">
                    {property.minimumNights} nights
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>Max Occupancy</span>
                  <span className="font-medium text-[#1C1E1C] tabular-nums">
                    {property.maxGuests} guests
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>Utilities & Wi-Fi</span>
                  <span className="font-medium text-[#1C1E1C]">Included</span>
                </div>
              </div>

              <p className="mb-5 text-xs text-[#525651] leading-relaxed">
                Monthly rates, cleaning fees, refundable deposit, and stay-length
                discounts are calculated live based on your exact dates.
              </p>

              <motion.button
                type="button"
                variants={{
                  rest: { y: 0 },
                  hover: prefersReducedMotion ? { y: 0 } : { y: -2 },
                  tap: prefersReducedMotion ? { scale: 1 } : { scale: 0.98 },
                }}
                initial="rest"
                whileHover="hover"
                whileTap="tap"
                transition={BUTTON_HOVER_TRANSITION}
                onClick={handleRequestQuoteForStay}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E4D3B] px-5 py-3 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer"
              >
                <span>Request Quote for This Stay</span>
                <motion.span
                  variants={{
                    rest: { x: 0 },
                    hover: prefersReducedMotion ? { x: 0 } : { x: 4 },
                  }}
                  transition={BUTTON_HOVER_TRANSITION}
                  className="inline-flex"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              </motion.button>

              <div className="mt-4 text-center">
                <Link
                  to="/listings"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg px-2 text-xs font-medium text-[#525651] hover:text-[#1C1E1C] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B]"
                >
                  Compare all {PROPERTY_LISTINGS.length} Cohostal residences
                </Link>
              </div>
            </div>
          </Reveal>
        </aside>
      </div>

      {relatedProperties.length > 0 && (
        <section className="mt-12 sm:mt-16 border-t border-[#E7E4DC] pt-10 sm:pt-14">
          <Reveal className="mb-7 sm:mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C]">
                Similar Residences
              </h2>
              <p className="mt-1.5 text-sm text-[#525651]">
                Other furnished homes available across Cohostal neighborhoods.
              </p>
            </div>
            <Link
              to="/listings"
              className="inline-flex min-h-[44px] items-center rounded-lg px-2 -ml-2 sm:ml-0 text-sm font-medium text-[#1E4D3B] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0"
            >
              All residences
            </Link>
          </Reveal>

          <motion.div
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="grid grid-cols-1 gap-6 sm:gap-7 md:grid-cols-2"
          >
            {relatedProperties.map((item) => (
              <PropertyCard key={item.slug} property={item} />
            ))}
          </motion.div>
        </section>
      )}

      {/* Mobile sticky quote CTA bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-20 border-t border-[#E7E4DC] bg-[#FAF9F6]/95 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md shadow-[0_-6px_24px_rgba(28,30,28,0.08)]">
        <div className="page-container flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-[#1C1E1C]">
              {property.shortLabel}
            </p>
            <p className="truncate text-xs text-[#525651] tabular-nums">
              {property.minimumNights} nights · {bedroomDisplay}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRequestQuoteForStay}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1E4D3B] px-3.5 min-[390px]:px-4 py-2.5 text-xs min-[390px]:text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Request Quote for This Stay</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
