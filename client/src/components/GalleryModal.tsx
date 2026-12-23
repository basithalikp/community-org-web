import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import type { EventItem } from '../types/site';
import { SafeImage } from './SafeImage';

interface GalleryModalProps {
  event: EventItem | null;
  onClose: () => void;
}

const SWIPE_THRESHOLD_PX = 42;

export function GalleryModal({ event, onClose }: GalleryModalProps) {
  const photos = event ? (event.photos.length > 0 ? event.photos : event.image ? [event.image] : []) : [];
  const [index, setIndex] = useState(0);
  const [imgLoading, setImgLoading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setIndex(0);
    setImgError(false);
    setImgLoading(Boolean(event && photos.length > 0));
  }, [event?.id]);

  // Lock body scroll while open
  useEffect(() => {
    if (!event) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [event]);

  const goPrev = useCallback(() => {
    setIndex((curr) => {
      if (curr <= 0) return curr;
      setImgLoading(true);
      setImgError(false);
      return curr - 1;
    });
  }, []);

  const goNext = useCallback(() => {
    setIndex((curr) => {
      if (curr >= photos.length - 1) return curr;
      setImgLoading(true);
      setImgError(false);
      return curr + 1;
    });
  }, [photos.length]);

  const jumpTo = useCallback((nextIdx: number) => {
    setIndex((curr) => {
      if (curr === nextIdx) return curr;
      setImgLoading(true);
      setImgError(false);
      return nextIdx;
    });
  }, []);

  // Scroll active thumbnail into view
  useEffect(() => {
    const activeThumb = thumbRefs.current[index];
    if (activeThumb) {
      activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [index]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event, goNext, goPrev, onClose]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (photos.length <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX;
    if (typeof endX !== 'number') return;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= SWIPE_THRESHOLD_PX) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const currentSrc = photos[index] || '';
  const hasMultiple = photos.length > 1;

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-[var(--radius-card)] border border-line-strong bg-surface-1 shadow-[var(--shadow-modal)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 id="gallery-modal-title" className="truncate text-lg font-semibold text-fg sm:text-xl">
                  {event.title}
                </h2>
                {event.date && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-accent">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {event.date}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-3">
                {photos.length > 0 && (
                  <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-medium text-fg-secondary">
                    {index + 1} / {photos.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close photo gallery"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-secondary transition hover:border-line-strong hover:text-fg"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Main Photo Stage */}
            <div
              className="relative flex min-h-[260px] flex-1 items-center justify-center bg-canvas px-2 py-4 sm:min-h-[380px] sm:px-14"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {photos.length === 0 ? (
                <SafeImage alt={event.title} fallbackLabel={event.title} className="h-64 w-full max-w-lg rounded-lg" />
              ) : (
                <div className="relative flex h-full max-h-[54svh] w-full items-center justify-center">
                  {imgLoading && !imgError && (
                    <div
                      className="absolute inset-0 flex items-center justify-center"
                      aria-label="Loading photo"
                    >
                      <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
                    </div>
                  )}

                  {imgError ? (
                    <SafeImage
                      alt={event.title}
                      fallbackLabel={event.title}
                      className="h-64 w-full max-w-lg rounded-lg"
                    />
                  ) : (
                    <img
                      key={currentSrc}
                      src={currentSrc}
                      alt={`${event.title} — photo ${index + 1} of ${photos.length}`}
                      onLoad={() => setImgLoading(false)}
                      onError={() => {
                        setImgLoading(false);
                        setImgError(true);
                      }}
                      className={`max-h-[54svh] w-auto max-w-full rounded-[var(--radius-media)] object-contain transition-opacity duration-200 ${
                        imgLoading ? 'opacity-0' : 'opacity-100'
                      }`}
                    />
                  )}
                </div>
              )}

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={index === 0}
                    aria-label="Previous photo"
                    className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-surface-1/90 text-fg transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-30 sm:left-3"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={index === photos.length - 1}
                    aria-label="Next photo"
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-surface-1/90 text-fg transition hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-30 sm:right-3"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Description & Thumbnail Strip */}
            <div className="border-t border-line bg-surface-1 px-5 py-4 sm:px-6">
              {event.description && (
                <p className="text-sm leading-relaxed text-fg-muted">{event.description}</p>
              )}

              {hasMultiple && (
                <div className="hide-scrollbar mt-4 flex gap-2.5 overflow-x-auto pb-1">
                  {photos.map((thumbUrl, thumbIdx) => {
                    const active = thumbIdx === index;
                    return (
                      <button
                        key={`${thumbUrl}-${thumbIdx}`}
                        ref={(el) => {
                          thumbRefs.current[thumbIdx] = el;
                        }}
                        type="button"
                        onClick={() => jumpTo(thumbIdx)}
                        aria-label={`View photo ${thumbIdx + 1}`}
                        aria-current={active ? 'true' : undefined}
                        className={`relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                          active
                            ? 'border-accent opacity-100'
                            : 'border-transparent opacity-55 hover:opacity-85'
                        }`}
                      >
                        <SafeImage src={thumbUrl} alt="" fallbackLabel={event.title} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
