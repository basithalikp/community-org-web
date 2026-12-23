import { Calendar, Images } from 'lucide-react';
import type { EventItem } from '../types/site';
import { SafeImage } from './SafeImage';

interface EventCardProps {
  event: EventItem;
  onOpenGallery: (event: EventItem) => void;
  onOpenRegister: (event: EventItem) => void;
  variant?: 'deck' | 'grid';
}

export function EventCard({
  event,
  onOpenGallery,
  onOpenRegister,
  variant = 'grid',
}: EventCardProps) {
  const photoCount = event.photos.length;

  return (
    <article
      className={`surface-card surface-card-interactive group relative flex flex-col overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5 ${
        variant === 'deck' ? 'w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[320px]' : 'h-full'
      }`}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-2">
        <SafeImage
          src={event.image}
          alt={event.title}
          fallbackLabel={event.title}
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {photoCount > 1 && (
          <span className="pointer-events-none absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-canvas/80 px-2.5 py-1 text-xs font-medium text-fg backdrop-blur-sm">
            <Images className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            {photoCount}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {event.date && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-accent">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{event.date}</span>
          </div>
        )}

        <h3 className="mt-2.5 text-lg font-semibold text-fg transition-colors group-hover:text-accent">
          <button
            type="button"
            onClick={() => onOpenGallery(event)}
            aria-label={`View details and photos for ${event.title}`}
            className="cursor-pointer text-left focus:outline-none after:absolute after:inset-0 after:content-['']"
          >
            {event.title}
          </button>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-fg-muted">
          {event.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
          <span className="pointer-events-none text-sm font-medium text-fg-secondary transition-colors group-hover:text-fg">
            View Details →
          </span>
          {event.registerUrl && (
            <button
              type="button"
              onClick={() => onOpenRegister(event)}
              className="btn-primary relative z-10 ml-auto cursor-pointer !px-4 !py-2 !text-xs"
            >
              Register Now
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
