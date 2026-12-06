import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';
import { DURATIONS, EASE_SMOOTH, fadeUp } from '../lib/motion';
import type { PropertyListing } from '../types/property';
import { PropertyVisual } from './PropertyVisual';

interface PropertyCardProps {
  property: PropertyListing;
  index?: number;
  viewportReveal?: boolean;
  isClone?: boolean;
}

function formatBedroomLabel(property: PropertyListing): string {
  if (property.bedrooms === 0) return 'Studio';
  return property.bedrooms === 1 ? '1 Bed' : `${property.bedrooms} Beds`;
}

export function PropertyCard({
  property,
  index = 0,
  viewportReveal = false,
  isClone = false,
}: PropertyCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const bathLabel =
    property.bathrooms === 1 ? '1 Bath' : `${property.bathrooms} Baths`;

  const cardVariants = fadeUp(prefersReducedMotion, {
    delay: viewportReveal ? (index % 3) * 0.07 : 0,
    distance: 24,
    duration: 0.6,
  });

  return (
    <motion.article
      variants={cardVariants}
      {...(viewportReveal
        ? {
            initial: 'hidden',
            whileInView: 'visible',
            viewport: { once: true, margin: '-40px' },
          }
        : {})}
      whileHover={
        prefersReducedMotion
          ? undefined
          : {
              y: -4,
              boxShadow: '0 12px 28px rgba(28, 30, 28, 0.08)',
            }
      }
      transition={{ duration: DURATIONS.cardHover, ease: EASE_SMOOTH }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#E7E4DC] bg-white shadow-[var(--shadow-card)] transition-colors duration-200 hover:border-[#C9C4B8] focus-within:ring-2 focus-within:ring-[#1E4D3B] focus-within:ring-offset-2 focus-within:ring-offset-[#FAF9F6]"
    >
      <div className="overflow-hidden">
        <PropertyVisual
          property={property}
          loading="lazy"
          imageClassName="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 px-5 pt-4 pb-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525651] tabular-nums">
            <span className="font-medium text-[#1C1E1C]">
              {property.neighborhood}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center rounded-md bg-[#EFF4F1] px-2 py-0.5 font-medium text-[#1E4D3B]">
              {formatBedroomLabel(property)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{bathLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{property.areaSqFt.toLocaleString('en-US')} sq ft</span>
          </div>

          <h3 className="font-display text-lg font-semibold leading-snug tracking-tight text-[#1C1E1C]">
            <Link
              to={`/properties/${property.slug}`}
              tabIndex={isClone ? -1 : undefined}
              className="line-clamp-1 rounded transition-colors group-hover:text-[#1E4D3B] focus:outline-none after:absolute after:inset-0 after:z-10"
            >
              {property.name}
            </Link>
          </h3>

          <p className="line-clamp-2 text-sm text-[#525651] leading-relaxed">
            {property.summary}
          </p>
        </div>

        <div className="flex min-h-[36px] items-center justify-between gap-2.5 border-t border-[#ECEAE4] pt-3">
          <span className="text-[11px] sm:text-xs font-medium text-[#525651] tabular-nums whitespace-nowrap shrink-0">
            {property.minimumNights}+ nights min · Up to {property.maxGuests} guests
          </span>

          <span
            aria-hidden="true"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E4D3B] pl-3.5 pr-1 py-1 text-xs font-medium text-white shadow-xs transition-colors duration-150 group-hover:bg-[#163B2D] whitespace-nowrap shrink-0"
          >
            <span>View Details</span>
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#1E4D3B] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </span>
        </div>
      </div>
    </motion.article>
  );
}
