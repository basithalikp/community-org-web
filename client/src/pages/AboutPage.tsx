import { ArrowUpRight, Compass, Target } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { ScrollReveal } from '../components/ScrollReveal';
import { SocialIcon } from '../components/SocialIcon';
import { useSiteData } from '../context/SiteDataContext';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import { buildContactAction, getSafeUrl, isExternalHttpUrl } from '../lib/url';

export function AboutPage() {
  const { data } = useSiteData();

  useDocumentTitle(
    data ? `About — ${data.siteConfig.name}` : 'About',
    data?.siteConfig.description,
  );

  if (!data) return null;

  const { about, vision, mission, joinUrl, contactHeading } = data.siteConfig;
  const safeCertificateUrl = getSafeUrl(about.certificateImageUrl);
  const safeJoinUrl = getSafeUrl(joinUrl, { allowRelative: false });

  return (
    <div className="bg-canvas pb-24 pt-[calc(var(--header-height)+3.5rem)]">
      <div className="site-container space-y-20">
        {/* 1. Story Header & Narrative */}
        <section className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">
              {about.heading}
            </h1>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-fg-muted sm:text-lg">
              {about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          {/* 2. Optional Charter / Certificate Showcase */}
          {safeCertificateUrl && (
            <ScrollReveal className="lg:pt-2">
              <figure className="surface-card overflow-hidden p-3 sm:p-4">
                <div className="aspect-[3/2] overflow-hidden rounded-[var(--radius-media)] bg-surface-2">
                  <SafeImage
                    src={safeCertificateUrl}
                    alt={about.certificateAlt || `${data.siteConfig.name} charter certificate`}
                    fallbackLabel={data.siteConfig.shortName}
                    className="h-full w-full"
                    imgClassName="object-contain"
                  />
                </div>
                {about.certificateAlt && (
                  <figcaption className="mt-3 px-1 text-center text-xs text-fg-subtle">
                    {about.certificateAlt}
                  </figcaption>
                )}
              </figure>
            </ScrollReveal>
          )}
        </section>

        {/* 3. Vision & Mission */}
        {(vision || mission) && (
          <section className="section-divider pt-16" aria-label="Vision and mission">
            <ScrollReveal>
              <div className="grid gap-6 md:grid-cols-2">
                {vision && (
                  <div className="surface-card p-7 sm:p-8">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Compass className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-5 text-2xl font-bold text-fg">Vision</h2>
                    <p className="mt-3 text-base leading-relaxed text-fg-muted">{vision}</p>
                  </div>
                )}

                {mission && (
                  <div className="surface-card p-7 sm:p-8">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      <Target className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2 className="mt-5 text-2xl font-bold text-fg">Mission</h2>
                    <p className="mt-3 text-base leading-relaxed text-fg-muted">{mission}</p>
                  </div>
                )}
              </div>
            </ScrollReveal>
          </section>
        )}

        {/* 4. Join Us CTA & Contact Persons */}
        {(safeJoinUrl || data.contactPersons.length > 0) && (
          <section className="section-divider pt-16" aria-labelledby="join-heading">
            <ScrollReveal>
              {safeJoinUrl && (
                <div className="surface-card flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center sm:p-10">
                  <div className="max-w-xl">
                    <h2 id="join-heading" className="text-2xl font-bold text-fg sm:text-3xl">
                      Ready to be part of it?
                    </h2>
                    <p className="mt-2.5 text-base leading-relaxed text-fg-muted">
                      Join {data.siteConfig.name} to receive event invites, join project teams, and collaborate with fellow members.
                    </p>
                  </div>
                  <a
                    href={safeJoinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary shrink-0"
                  >
                    Join Now
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}

              {data.contactPersons.length > 0 && (
                <div className={safeJoinUrl ? 'mt-14' : ''}>
                  <h3 className="text-2xl font-bold text-fg sm:text-3xl">
                    {contactHeading}
                  </h3>
                  <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {data.contactPersons.map((person) => {
                      const action = buildContactAction(person);
                      return (
                        <div key={person.id} className="surface-card flex flex-col p-6">
                          {person.role && (
                            <span className="text-xs font-semibold uppercase tracking-widest text-accent">
                              {person.role}
                            </span>
                          )}
                          <h4 className="mt-2 text-lg font-semibold text-fg">{person.name}</h4>
                          <div className="mt-5 pt-1">
                            {action.href ? (
                              <a
                                href={action.href}
                                target={action.external ? '_blank' : undefined}
                                rel={action.external ? 'noopener noreferrer' : undefined}
                                className="btn-secondary w-full !py-2.5 !text-sm"
                              >
                                <SocialIcon platform={person.contactType} className="h-4 w-4 text-accent" />
                                {action.label}
                              </a>
                            ) : (
                              <p className="text-sm text-fg-muted">{person.contactValue}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </ScrollReveal>
          </section>
        )}

        {/* 5. Connect With Us Closing Banner */}
        {data.socialLinks.length > 0 && (
          <section className="section-divider pt-16" aria-labelledby="connect-heading">
            <ScrollReveal>
              <div className="surface-card flex flex-col items-center px-6 py-12 text-center sm:px-10">
                <h2 id="connect-heading" className="text-2xl font-bold text-fg sm:text-3xl">
                  Connect With Us
                </h2>
                <p className="mt-2.5 max-w-md text-sm text-fg-muted sm:text-base">
                  Follow announcements, event photos, and community projects across our channels.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  {data.socialLinks.map((social) => {
                    const external = isExternalHttpUrl(social.url);
                    return (
                      <a
                        key={social.id}
                        href={social.url}
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        className="btn-secondary !py-2.5 !text-sm"
                      >
                        <SocialIcon platform={social.platform} className="h-4 w-4 text-accent" />
                        {social.label}
                      </a>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>
          </section>
        )}
      </div>
    </div>
  );
}
