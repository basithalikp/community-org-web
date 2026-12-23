import { Link } from 'react-router-dom';
import { getSafeUrl, isExternalHttpUrl } from '../lib/url';
import type { NavLinkItem, SiteConfig, SocialLinkItem } from '../types/site';
import { SocialIcon } from './SocialIcon';

interface FooterProps {
  siteConfig: SiteConfig;
  navLinks: NavLinkItem[];
  socialLinks: SocialLinkItem[];
}

export function Footer({ siteConfig, navLinks, socialLinks }: FooterProps) {
  const logoSrc = getSafeUrl(siteConfig.logoUrl);
  const adminHref = siteConfig.webAdminEmail
    ? getSafeUrl(`mailto:${siteConfig.webAdminEmail}`, { allowMailto: true, allowRelative: false })
    : null;

  return (
    <footer className="border-t border-line bg-canvas">
      <div className="site-container py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* Brand Summary */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt={siteConfig.shortName || siteConfig.name}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <span className="font-display text-lg font-bold text-fg">
                  {siteConfig.shortName || siteConfig.name}
                </span>
              )}
            </Link>
            {siteConfig.description && (
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-fg-muted">
                {siteConfig.description}
              </p>
            )}
          </div>

          {/* Navigation Links */}
          <div>
            <h2 className="font-display text-xs font-semibold uppercase tracking-widest text-fg-subtle">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5">
              {navLinks.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="text-sm text-fg-secondary transition-colors hover:text-accent"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social Links */}
          {socialLinks.length > 0 && (
            <div>
              <h2 className="font-display text-xs font-semibold uppercase tracking-widest text-fg-subtle">
                Connect
              </h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {socialLinks.map((social) => {
                  const external = isExternalHttpUrl(social.url);
                  return (
                    <a
                      key={social.id}
                      href={social.url}
                      aria-label={social.label}
                      title={social.label}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface-1 text-fg-secondary transition hover:border-line-strong hover:bg-surface-2 hover:text-accent"
                    >
                      <SocialIcon platform={social.platform} className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-xs text-fg-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {siteConfig.year} {siteConfig.name}. All rights reserved.
          </p>
          {adminHref && (
            <p>
              Website issues?{' '}
              <a href={adminHref} className="text-fg-muted underline-offset-4 transition hover:text-accent hover:underline">
                Contact web administrator
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
