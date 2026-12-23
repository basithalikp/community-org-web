import { CalendarX } from 'lucide-react';
import { useState } from 'react';
import { EventCard } from '../components/EventCard';
import { GalleryModal } from '../components/GalleryModal';
import { RegistrationModal } from '../components/RegistrationModal';
import { ScrollReveal } from '../components/ScrollReveal';
import { useSiteData } from '../context/SiteDataContext';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import type { EventItem } from '../types/site';

export function EventsPage() {
  const { data } = useSiteData();
  const [galleryEvent, setGalleryEvent] = useState<EventItem | null>(null);
  const [registerEvent, setRegisterEvent] = useState<EventItem | null>(null);

  useDocumentTitle(
    data ? `Events — ${data.siteConfig.name}` : 'Events',
    'Browse upcoming workshops, talks, and past event photo galleries.',
  );

  if (!data) return null;

  const hasUpcoming = data.upcomingEvents.length > 0;
  const hasPast = data.pastEvents.length > 0;

  return (
    <div className="bg-canvas pb-24 pt-[calc(var(--header-height)+3.5rem)]">
      <div className="site-container">
        <header className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">Events</h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
            Hands-on workshops, open builds, speaker nights, and highlights from our past gatherings.
          </p>
        </header>

        {!hasUpcoming && !hasPast ? (
          <div className="surface-card mt-14 flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-fg-muted">
              <CalendarX className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-fg">No events to show yet</h2>
            <p className="mt-2 max-w-md text-sm text-fg-muted">
              New sessions and event recaps will appear here automatically once added to our data feed.
            </p>
          </div>
        ) : (
          <div className="mt-14 space-y-20">
            {hasUpcoming && (
              <section aria-labelledby="upcoming-events-heading">
                <ScrollReveal>
                  <div className="mb-7 flex items-baseline justify-between gap-4 border-b border-line pb-4">
                    <h2 id="upcoming-events-heading" className="text-2xl font-bold text-fg sm:text-3xl">
                      Upcoming Events
                    </h2>
                    <span className="text-sm font-medium text-fg-subtle">
                      {data.upcomingEvents.length}{' '}
                      {data.upcomingEvents.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {data.upcomingEvents.map((event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        onOpenGallery={setGalleryEvent}
                        onOpenRegister={setRegisterEvent}
                      />
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}

            {hasPast && (
              <section aria-labelledby="past-events-heading">
                <ScrollReveal>
                  <div className="mb-7 flex items-baseline justify-between gap-4 border-b border-line pb-4">
                    <h2 id="past-events-heading" className="text-2xl font-bold text-fg sm:text-3xl">
                      Past Events
                    </h2>
                    <span className="text-sm font-medium text-fg-subtle">
                      {data.pastEvents.length}{' '}
                      {data.pastEvents.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {data.pastEvents.map((event) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        onOpenGallery={setGalleryEvent}
                        onOpenRegister={setRegisterEvent}
                      />
                    ))}
                  </div>
                </ScrollReveal>
              </section>
            )}
          </div>
        )}
      </div>

      <GalleryModal event={galleryEvent} onClose={() => setGalleryEvent(null)} />
      <RegistrationModal event={registerEvent} onClose={() => setRegisterEvent(null)} />
    </div>
  );
}
