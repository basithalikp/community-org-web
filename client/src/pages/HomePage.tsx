import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventCard } from '../components/EventCard';
import { GalleryModal } from '../components/GalleryModal';
import { HighlightCarousel } from '../components/HighlightCarousel';
import { HorizontalDeck } from '../components/HorizontalDeck';
import { RegistrationModal } from '../components/RegistrationModal';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { TeamCard } from '../components/TeamCard';
import { useSiteData } from '../context/SiteDataContext';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { getSafeUrl } from '../lib/url';
import type { EventItem } from '../types/site';

const UPCOMING_DECK_LIMIT = 4;

export function HomePage() {
  const { data } = useSiteData();
  const [galleryEvent, setGalleryEvent] = useState<EventItem | null>(null);
  const [registerEvent, setRegisterEvent] = useState<EventItem | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const siteConfig = data?.siteConfig;
  useDocumentTitle(
    siteConfig ? `${siteConfig.name}` : 'Home',
    siteConfig?.description,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  if (!data) return null;

  const { hero, intro, whyJoinHeading } = data.siteConfig;
  const heroVideoUrl = getSafeUrl(hero.videoUrl);
  const heroPosterUrl = getSafeUrl(hero.videoPosterUrl);
  const shouldPlayVideo = Boolean(heroVideoUrl && !videoFailed && !prefersReducedMotion);

  const featuredUpcoming = data.upcomingEvents.slice(0, UPCOMING_DECK_LIMIT);
  const featuredMembers = data.teamMembers.filter((m) => m.featured);

  return (
    <>
      {/* 1. HERO SECTION — Exclusive Video Background */}
      <section className="relative flex min-h-[90svh] w-full flex-col justify-end overflow-hidden bg-canvas pt-[var(--header-height)]">
        {/* Background Media Layer */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {shouldPlayVideo ? (
            <video
              key={heroVideoUrl}
              autoPlay
              muted
              loop
              playsInline
              poster={heroPosterUrl || undefined}
              onError={() => setVideoFailed(true)}
              className="h-full w-full object-cover"
            >
              <source src={heroVideoUrl || undefined} type={hero.videoMimeType || 'video/mp4'} />
            </video>
          ) : heroPosterUrl ? (
            <SafeImage
              src={heroPosterUrl}
              alt=""
              loading="eager"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-surface-2 via-canvas to-surface-1" />
          )}

          {/* Readability Scrims + Smooth Fade into Common Canvas */}
          <div className="absolute inset-0" style={{ background: 'var(--hero-side-scrim)' }} />
          <div className="absolute inset-0" style={{ background: 'var(--hero-scrim)' }} />
        </div>

        {/* Hero Foreground Copy (Left-aligned) */}
        <div className="site-container relative z-10 pb-16 pt-24 sm:pb-20 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl lg:text-6xl">
              {hero.heading}
              {hero.highlightedSubheading && (
                <>
                  {' '}
                  <span className="text-accent">{hero.highlightedSubheading}</span>
                </>
              )}
            </h1>

            {hero.subheading && (
              <p className="mt-5 max-w-xl text-base leading-relaxed text-fg-secondary sm:text-lg">
                {hero.subheading}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/events" className="btn-primary">
                Explore Events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-4 py-2.5 text-sm font-medium text-fg-secondary transition hover:bg-white/5 hover:text-fg"
              >
                About Us
              </Link>
            </div>
          </motion.div>

          {/* Subtle Scroll Cue */}
          <motion.a
            href="#intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            aria-label="Scroll to introduction"
            className="mt-14 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-fg-muted transition hover:text-fg"
          >
            <ArrowDown className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Scroll
          </motion.a>
        </div>
      </section>

      {/* 2. INTRO & TOP HIGHLIGHT */}
      <section id="intro" className="bg-canvas py-20 sm:py-24">
        <div className="site-container">
          <ScrollReveal>
            <div
              className={`grid items-center gap-10 lg:gap-14 ${
                data.topHighlight ? 'lg:grid-cols-[0.9fr_1.1fr]' : 'max-w-3xl'
              }`}
            >
              <div>
                <h2 className="text-3xl font-bold text-fg sm:text-4xl">{intro.heading}</h2>
                {intro.body && (
                  <p className="mt-5 text-base leading-relaxed text-fg-muted sm:text-lg">
                    {intro.body}
                  </p>
                )}
              </div>

              {data.topHighlight && (
                <div className="surface-card overflow-hidden p-4 sm:p-5">
                  <HighlightCarousel
                    photos={data.topHighlight.photos}
                    alt={data.topHighlight.title}
                  />
                  <div className="mt-5 px-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">
                      <span className="uppercase tracking-widest text-accent">
                        {data.topHighlight.sectionTitle || 'Top Highlight'}
                      </span>
                      {data.topHighlight.date && (
                        <>
                          <span className="text-fg-subtle" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-fg-muted">{data.topHighlight.date}</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-2 text-xl font-semibold text-fg sm:text-2xl">
                      {data.topHighlight.title}
                    </h3>
                    {data.topHighlight.description && (
                      <p className="mt-2 text-sm leading-relaxed text-fg-muted sm:text-[0.9375rem]">
                        {data.topHighlight.description}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. UPCOMING EVENTS DECK */}
      <section className="section-divider bg-canvas py-20 sm:py-24">
        <div className="site-container">
          <ScrollReveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold text-fg sm:text-4xl">
                  <Link to="/events" className="transition-colors hover:text-accent">
                    Upcoming Events
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-fg-muted sm:text-base">
                  Sessions, workshops, and gatherings coming up next.
                </p>
              </div>
              <Link to="/events" className="btn-secondary !py-2 !text-sm">
                More Events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {featuredUpcoming.length > 0 ? (
              <HorizontalDeck ariaLabel="Upcoming events">
                {featuredUpcoming.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    variant="deck"
                    onOpenGallery={setGalleryEvent}
                    onOpenRegister={setRegisterEvent}
                  />
                ))}
              </HorizontalDeck>
            ) : (
              <div className="surface-card flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
                <div>
                  <h3 className="text-lg font-semibold text-fg">No upcoming events scheduled</h3>
                  <p className="mt-1 text-sm text-fg-muted">
                    Check out our archive of past workshops and community gatherings.
                  </p>
                </div>
                <Link to="/events" className="btn-secondary shrink-0">
                  Browse Past Events
                </Link>
              </div>
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* 4. MEET THE TEAM DECK */}
      {featuredMembers.length > 0 && (
        <section className="section-divider bg-canvas py-20 sm:py-24">
          <div className="site-container">
            <ScrollReveal>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-fg sm:text-4xl">
                    <Link to="/team" className="transition-colors hover:text-accent">
                      Meet The Team
                    </Link>
                  </h2>
                  <p className="mt-2 text-sm text-fg-muted sm:text-base">
                    The organizers and advisors guiding our collective.
                  </p>
                </div>
                <Link to="/team" className="btn-secondary !py-2 !text-sm">
                  More Members
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <HorizontalDeck ariaLabel="Featured team members">
                {featuredMembers.map((member) => (
                  <TeamCard key={member.id} member={member} variant="deck" />
                ))}
              </HorizontalDeck>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* 5. WHY JOIN US? / BENEFITS */}
      {data.benefits.length > 0 && (
        <section className="section-divider bg-canvas py-20 sm:py-24">
          <div className="site-container">
            <ScrollReveal>
              <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
                <div>
                  <h2 className="text-3xl font-bold text-fg sm:text-4xl">{whyJoinHeading}</h2>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-fg-muted">
                    Discover how membership helps you learn faster, build meaningful work, and connect with peers.
                  </p>
                  <div className="mt-7">
                    <Link to="/about" className="btn-primary">
                      Learn More &amp; Join
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                <ul className="grid gap-3.5 sm:grid-cols-2">
                  {data.benefits.map((benefit, idx) => (
                    <li
                      key={`${idx}-${benefit.slice(0, 20)}`}
                      className="surface-card flex items-start gap-3.5 p-5"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className="text-sm leading-relaxed text-fg-secondary">
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </section>
      )}

      <GalleryModal event={galleryEvent} onClose={() => setGalleryEvent(null)} />
      <RegistrationModal event={registerEvent} onClose={() => setRegisterEvent(null)} />
    </>
  );
}
