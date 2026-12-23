import { Users } from 'lucide-react';
import { useMemo } from 'react';
import { ScrollReveal } from '../components/ScrollReveal';
import { TeamCard } from '../components/TeamCard';
import { useSiteData } from '../context/SiteDataContext';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import type { TeamCategory, TeamMember } from '../types/site';

interface GroupedCategory {
  category: TeamCategory;
  members: TeamMember[];
}

export function TeamPage() {
  const { data } = useSiteData();

  useDocumentTitle(
    data ? `Team — ${data.siteConfig.name}` : 'Team',
    'Meet the advisors, executive committee, and leads behind the organization.',
  );

  const groups = useMemo<GroupedCategory[]>(() => {
    if (!data) return [];
    const grouped: GroupedCategory[] = [];

    for (const category of data.teamCategories) {
      const catIdLower = category.id.toLowerCase();
      const catNameLower = category.name.toLowerCase();
      const members = data.teamMembers.filter((m) => {
        const key = m.category.toLowerCase();
        return key === catNameLower || key === catIdLower;
      });
      if (members.length > 0) {
        grouped.push({ category, members });
      }
    }

    return grouped;
  }, [data]);

  if (!data) return null;

  return (
    <div className="bg-canvas pb-24 pt-[calc(var(--header-height)+3.5rem)]">
      <div className="site-container">
        <header className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-fg sm:text-5xl">Our Team</h1>
          <p className="mt-4 text-base leading-relaxed text-fg-muted sm:text-lg">
            Meet the people organizing workshops, supporting members, and keeping the community moving forward.
          </p>
        </header>

        {/* Quick-jump category pills when multiple categories exist */}
        {groups.length > 1 && (
          <nav
            aria-label="Team categories"
            className="mt-8 flex flex-wrap gap-2"
          >
            {groups.map(({ category, members }) => (
              <a
                key={category.id}
                href={`#team-${category.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-1 px-4 py-1.5 text-sm font-medium text-fg-secondary transition hover:border-line-strong hover:bg-surface-2 hover:text-fg"
              >
                <span>{category.name}</span>
                <span className="text-xs text-fg-subtle">{members.length}</span>
              </a>
            ))}
          </nav>
        )}

        {groups.length === 0 ? (
          <div className="surface-card mt-14 flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-fg-muted">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-fg">Team directory coming soon</h2>
            <p className="mt-2 max-w-md text-sm text-fg-muted">
              Members added to the external JSON file will appear here grouped automatically by category.
            </p>
          </div>
        ) : (
          <div className="mt-14 space-y-20">
            {groups.map(({ category, members }) => {
              const useSpotlight =
                category.layoutHint === 'spotlight' || members.length === 1;

              return (
                <section
                  key={category.id}
                  id={`team-${category.id}`}
                  aria-labelledby={`heading-${category.id}`}
                  className="scroll-mt-24"
                >
                  <ScrollReveal>
                    <div
                      className={`mb-8 border-b border-line pb-4 ${
                        useSpotlight ? 'text-center' : 'flex items-baseline justify-between gap-4'
                      }`}
                    >
                      <h2
                        id={`heading-${category.id}`}
                        className="text-2xl font-bold text-fg sm:text-3xl"
                      >
                        {category.name}
                      </h2>
                      {!useSpotlight && (
                        <span className="text-sm font-medium text-fg-subtle">
                          {members.length} {members.length === 1 ? 'member' : 'members'}
                        </span>
                      )}
                    </div>

                    {useSpotlight ? (
                      <div className="space-y-6">
                        {members.map((member) => (
                          <TeamCard key={member.id} member={member} variant="spotlight" />
                        ))}
                      </div>
                    ) : (
                      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {members.map((member) => (
                          <TeamCard key={member.id} member={member} variant="grid" />
                        ))}
                      </div>
                    )}
                  </ScrollReveal>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
