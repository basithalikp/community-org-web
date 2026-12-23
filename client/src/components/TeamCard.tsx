import { isExternalHttpUrl } from '../lib/url';
import type { TeamMember } from '../types/site';
import { SafeImage } from './SafeImage';
import { SocialIcon } from './SocialIcon';

interface TeamCardProps {
  member: TeamMember;
  variant?: 'deck' | 'grid' | 'spotlight';
}

export function TeamCard({ member, variant = 'grid' }: TeamCardProps) {
  const socialEntries = Object.entries(member.socials || {}).filter(([, url]) => Boolean(url));

  if (variant === 'spotlight') {
    return (
      <article className="surface-card mx-auto flex w-full max-w-2xl flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
        <div className="aspect-[4/5] w-44 shrink-0 overflow-hidden rounded-[var(--radius-media)] bg-surface-2 sm:w-48">
          <SafeImage
            src={member.image}
            alt={member.name}
            fallbackLabel={member.name}
            objectPosition="top"
          />
        </div>
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
          {member.category.trim().toLowerCase() !== member.role.trim().toLowerCase() && (
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">
              {member.category}
            </span>
          )}
          <h3 className="mt-1 text-2xl font-semibold text-fg">{member.name}</h3>
          <p className="mt-1 text-base text-fg-muted">{member.role}</p>
          {socialEntries.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {socialEntries.map(([platform, url]) => {
                const external = isExternalHttpUrl(url);
                return (
                  <a
                    key={platform}
                    href={url}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    aria-label={`${member.name} on ${platform}`}
                    title={platform}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-secondary transition hover:border-line-strong hover:text-accent"
                  >
                    <SocialIcon platform={platform} className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className={`surface-card surface-card-interactive group flex flex-col overflow-hidden ${
        variant === 'deck' ? 'w-[68vw] max-w-[260px] shrink-0 snap-start sm:w-[248px]' : 'h-full'
      }`}
    >
      <div className="aspect-[4/5] w-full overflow-hidden bg-surface-2">
        <SafeImage
          src={member.image}
          alt={member.name}
          fallbackLabel={member.name}
          objectPosition="top"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-base font-semibold text-fg sm:text-lg">{member.name}</h3>
        <p className="mt-0.5 text-sm text-fg-muted">{member.role}</p>

        {variant === 'grid' && socialEntries.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2 pt-1">
            {socialEntries.map(([platform, url]) => {
              const external = isExternalHttpUrl(url);
              return (
                <a
                  key={platform}
                  href={url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  aria-label={`${member.name} on ${platform}`}
                  title={platform}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-secondary transition hover:border-line-strong hover:text-accent"
                >
                  <SocialIcon platform={platform} className="h-3.5 w-3.5" />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
