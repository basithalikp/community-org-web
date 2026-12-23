import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { SafeImage } from './SafeImage';

interface HighlightCarouselProps {
  photos: string[];
  alt: string;
  intervalMs?: number;
}

const SWIPE_THRESHOLD_PX = 42;

export function HighlightCarousel({
  photos,
  alt,
  intervalMs = 5500,
}: HighlightCarouselProps) {
  const count = photos.length;
  const isMulti = count > 1;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHovered, setIsHovered] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [count]);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const goTo = useCallback(
    (nextIndex: number, dir: number) => {
      if (!isMulti) return;
      const wrapped = ((nextIndex % count) + count) % count;
      setDirection(dir);
      setIndex(wrapped);
      setInteractionTick((t) => t + 1);
    },
    [count, isMulti],
  );

  const handleNext = useCallback(() => goTo(index + 1, 1), [goTo, index]);
  const handlePrev = useCallback(() => goTo(index - 1, -1), [goTo, index]);

  // Autoplay: pauses on hover or hidden tab, resets timer after manual navigation
  useEffect(() => {
    if (!isMulti || isHovered || isTabHidden) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((curr) => (curr + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, interactionTick, intervalMs, isHovered, isMulti, isTabHidden]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (!isMulti || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  const currentSrc = photos[index] || '';

  return (
    <div
      className="group relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-media)] bg-surface-2"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <AnimatePresence initial={false} mode="wait" custom={direction}>
        <motion.div
          key={`${currentSrc}-${index}`}
          custom={direction}
          initial={{ opacity: 0.25, x: direction * 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0.25, x: direction * -18 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          <SafeImage
            src={currentSrc}
            alt={`${alt} — photo ${index + 1} of ${Math.max(count, 1)}`}
            fallbackLabel={alt}
            loading={index === 0 ? 'eager' : 'lazy'}
          />
        </motion.div>
      </AnimatePresence>

      {isMulti && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous highlight photo"
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-canvas/70 text-fg backdrop-blur-sm transition hover:bg-canvas/90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Next highlight photo"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-canvas/70 text-fg backdrop-blur-sm transition hover:bg-canvas/90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div
            className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Highlight slides"
          >
            {photos.map((_, dotIdx) => {
              const active = dotIdx === index;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${dotIdx + 1}`}
                  onClick={() => goTo(dotIdx, dotIdx >= index ? 1 : -1)}
                  className={`h-1.5 cursor-pointer rounded-full transition-all ${
                    active ? 'w-6 bg-accent' : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
