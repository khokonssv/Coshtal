import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';
import { PROPERTY_LISTINGS } from '../data/properties';
import { PropertyCard } from './PropertyCard';

const AUTO_SLIDE_INTERVAL_MS = 3000;
const MAX_CLONES = 3;
const SWIPE_THRESHOLD_PX = 40;

function getVisibleCount(): number {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
}

export function ResidencesCarousel() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const totalCount = PROPERTY_LISTINGS.length;
  const slides = [
    ...PROPERTY_LISTINGS,
    ...PROPERTY_LISTINGS.slice(0, MAX_CLONES),
  ];

  const [visibleCount, setVisibleCount] = useState<number>(getVisibleCount);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const dragAxisRef = useRef<'horizontal' | 'vertical' | null>(null);
  const didSwipeRef = useRef(false);

  useEffect(() => {
    const updateVisibleCount = () => {
      setVisibleCount(getVisibleCount());
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount, { passive: true });
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const restoreTransitionAfterSnap = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setIsTransitioning(true);
      });
    });
  }, []);

  const advanceNext = useCallback(() => {
    setIsTransitioning(true);
    setTrackIndex((prev) => {
      if (prev >= totalCount) {
        return totalCount;
      }
      return prev + 1;
    });
  }, [totalCount]);

  const advancePrev = useCallback(() => {
    setTrackIndex((prev) => {
      if (prev <= 0) {
        setIsTransitioning(false);
        restoreTransitionAfterSnap();
        return totalCount - 1;
      }
      setIsTransitioning(true);
      return prev - 1;
    });
  }, [restoreTransitionAfterSnap, totalCount]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || isDragging) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      advanceNext();
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [advanceNext, isDragging, isPaused, prefersReducedMotion]);

  function handleTrackTransitionEnd(event: React.TransitionEvent<HTMLDivElement>) {
    if (event.target !== trackRef.current || event.propertyName !== 'transform') {
      return;
    }
    if (trackIndex >= totalCount) {
      setIsTransitioning(false);
      setTrackIndex(0);
      restoreTransitionAfterSnap();
    }
  }

  function handleSelectDot(index: number) {
    setIsTransitioning(true);
    setTrackIndex(index);
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    pointerStartRef.current = { x: touch.clientX, y: touch.clientY };
    dragAxisRef.current = null;
    didSwipeRef.current = false;
    setIsDragging(true);
    setDragOffsetPx(0);
  }

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    const start = pointerStartRef.current;
    if (!start || event.touches.length !== 1) return;
    const touch = event.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (dragAxisRef.current === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      dragAxisRef.current =
        Math.abs(dx) >= Math.abs(dy) ? 'horizontal' : 'vertical';
    }

    if (dragAxisRef.current === 'horizontal') {
      if (Math.abs(dx) > 10) {
        didSwipeRef.current = true;
      }
      setDragOffsetPx(dx);
    }
  }

  function handleTouchEnd() {
    if (dragAxisRef.current === 'horizontal') {
      if (dragOffsetPx <= -SWIPE_THRESHOLD_PX) {
        advanceNext();
      } else if (dragOffsetPx >= SWIPE_THRESHOLD_PX) {
        advancePrev();
      }
    }
    pointerStartRef.current = null;
    dragAxisRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  }

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (didSwipeRef.current) {
      event.preventDefault();
      event.stopPropagation();
      didSwipeRef.current = false;
    }
  }

  const activeDot = trackIndex % totalCount;
  const slidePercent = visibleCount === 1 ? 88 : 100 / visibleCount;

  return (
    <section
      aria-labelledby="residences-carousel-heading"
      className="border-t border-[#E7E4DC] bg-white/75"
    >
      <div
        className="mx-auto max-w-[1160px] px-4 py-12 sm:px-8 sm:py-24"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsPaused(false);
          }
        }}
      >
        <div className="mb-7 sm:mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="residences-carousel-heading"
              className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C] sm:text-3xl"
            >
              Furnished Residences
            </h2>
            <p className="mt-2 text-base text-[#525651]">
              All {totalCount} turnkey homes ready for 30+ night stays.
            </p>
          </div>

          <div className="flex w-full sm:w-auto flex-wrap items-center justify-between sm:justify-start gap-3">
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={advancePrev}
                aria-label="Previous residence"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DCD9D0] bg-white text-[#1C1E1C] transition-colors hover:border-[#1E4D3B] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={advanceNext}
                aria-label="Next residence"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DCD9D0] bg-white text-[#1C1E1C] transition-colors hover:border-[#1E4D3B] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Link
              to="/listings"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[#1E4D3B] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0"
            >
              <span>View all {totalCount} properties</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Carousel viewport with breathing room for hover lift, shadows, and swipe */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="All Cohostal furnished residences"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          onClickCapture={handleClickCapture}
          className="-mx-2 sm:-mx-3 overflow-hidden py-3 -my-3 touch-pan-y select-none"
        >
          <div
            ref={trackRef}
            onTransitionEnd={handleTrackTransitionEnd}
            style={{
              transform: `translate3d(calc(-${trackIndex * slidePercent}% + ${dragOffsetPx}px), 0, 0)`,
              transitionProperty:
                isTransitioning && !isDragging && !prefersReducedMotion
                  ? 'transform'
                  : 'none',
              transitionDuration: '650ms',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="flex will-change-transform"
          >
            {slides.map((property, slideIdx) => {
              const isClone = slideIdx >= totalCount;
              return (
                <div
                  key={
                    isClone ? `clone-${property.slug}-${slideIdx}` : property.slug
                  }
                  aria-hidden={isClone ? true : undefined}
                  style={{ flex: `0 0 ${slidePercent}%` }}
                  className="px-2 sm:px-3"
                >
                  <PropertyCard property={property} isClone={isClone} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 sm:mt-8 flex flex-wrap items-center justify-center gap-0.5 sm:gap-1">
          {PROPERTY_LISTINGS.map((property, index) => {
            const isActive = activeDot === index;
            return (
              <button
                key={property.slug}
                type="button"
                onClick={() => handleSelectDot(index)}
                aria-label={`Show ${property.name} (slide ${index + 1} of ${totalCount})`}
                aria-current={isActive ? 'true' : undefined}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2"
              >
                <span
                  aria-hidden="true"
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-7 bg-[#1E4D3B]'
                      : 'w-2 bg-[#D3CFC4] hover:bg-[#ABA698]'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
