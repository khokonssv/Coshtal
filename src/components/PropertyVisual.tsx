import { useCallback, useState } from 'react';
import type { PropertyListing } from '../types/property';

interface PropertyVisualProps {
  property: PropertyListing;
  aspectClassName?: string;
  className?: string;
  imageClassName?: string;
  forcePlanPlate?: boolean;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'auto' | 'low';
}

export function ArchitecturalPlanPlate({
  property,
  className = '',
}: {
  property: PropertyListing;
  className?: string;
}) {
  const { architecturalPlan } = property;

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between bg-[#F3F0E8] p-5 text-[#1C1E1C] ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-[#DCD7CA] pb-2.5">
        <span className="font-display text-xs font-semibold tracking-tight text-[#1C1E1C] truncate">
          {architecturalPlan.scaleLabel}
        </span>
        <span className="text-[11px] font-medium text-[#525651] tabular-nums whitespace-nowrap shrink-0">
          {property.areaSqFt.toLocaleString('en-US')} sq ft · {architecturalPlan.exposure}
        </span>
      </div>

      <div className="my-auto py-2">
        <svg
          viewBox="0 0 330 240"
          role="img"
          aria-label={`Architectural floorplan of ${property.name}`}
          className="h-full w-full max-h-[200px]"
        >
          <rect
            x="6"
            y="6"
            width="318"
            height="228"
            rx="4"
            fill="#FAF9F6"
            stroke="#C7C1B2"
            strokeWidth="1.25"
          />
          {architecturalPlan.zones.map((zone, idx) => (
            <g key={zone.label}>
              <rect
                x={zone.x}
                y={zone.y}
                width={zone.w}
                height={zone.h}
                rx="2"
                fill={idx === 0 ? '#EFF4F0' : '#FFFFFF'}
                stroke={idx === 0 ? '#1E4D3B' : '#CFC9BA'}
                strokeWidth={idx === 0 ? '1.35' : '1'}
              />
              <text
                x={zone.x + 10}
                y={zone.y + 22}
                fill="#1C1E1C"
                fontSize="10.5"
                fontWeight="600"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {zone.label}
              </text>
              <text
                x={zone.x + 10}
                y={zone.y + 38}
                fill="#525651"
                fontSize="9"
                fontFamily="DM Sans, sans-serif"
              >
                {zone.dimensions}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#DCD7CA] pt-2 text-[11px] text-[#525651]">
        <span className="truncate">{property.neighborhood}</span>
        <span className="whitespace-nowrap shrink-0">{property.orientation}</span>
      </div>
    </div>
  );
}

export function PropertyVisual({
  property,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  imageClassName = '',
  forcePlanPlate = false,
  loading = 'lazy',
  fetchPriority = 'auto',
}: PropertyVisualProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const src = property.primaryImageSrc;
  const shouldShowImage = !forcePlanPlate && Boolean(src) && failedSrc !== src;
  const isLoaded = Boolean(src) && loadedSrc === src;

  const imgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (node && src && node.complete && node.naturalWidth > 0) {
        setLoadedSrc(src);
      }
    },
    [src]
  );

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#EFECE5] ${aspectClassName} ${className}`}
    >
      {shouldShowImage && src ? (
        <img
          ref={imgRef}
          src={src}
          alt={property.primaryImageAlt}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          referrerPolicy="no-referrer"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${imageClassName}`}
        />
      ) : (
        <ArchitecturalPlanPlate property={property} />
      )}
    </div>
  );
}
