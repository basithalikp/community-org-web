import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { getSafeUrl } from '../lib/url';
import type { NavLinkItem, SiteConfig } from '../types/site';

interface HeaderProps {
  siteConfig: SiteConfig;
  navLinks: NavLinkItem[];
}

export function Header({ siteConfig, navLinks }: HeaderProps) {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const logoSrc = getSafeUrl(siteConfig.logoUrl);
  const parentLogoSrc = getSafeUrl(siteConfig.parentLogoUrl);
  const parentOrgUrl = getSafeUrl(siteConfig.parentOrgUrl, { allowRelative: false });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on outside click/tap or Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const showFrosted = scrolled || !isHome || menuOpen;

  return (
    <header
      ref={headerRef}
      style={showFrosted ? { backgroundColor: 'var(--header-scrolled-bg)' } : undefined}
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        showFrosted ? 'border-b border-line backdrop-blur-md' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="site-container flex h-[var(--header-height)] items-center justify-between gap-4">
        {/* Dual Logo Slot */}
        <div className="flex min-w-0 items-center gap-3.5">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 rounded-md transition-opacity hover:opacity-90"
            aria-label={`${siteConfig.name} home`}
          >
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={siteConfig.shortName || siteConfig.name}
                className="h-9 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <span className="font-display text-lg font-bold tracking-tight text-fg">
                {siteConfig.shortName || siteConfig.name}
              </span>
            )}
          </Link>

          {parentLogoSrc && (
            <>
              <span className="h-6 w-px shrink-0 bg-line-strong" aria-hidden="true" />
              {parentOrgUrl ? (
                <a
                  href={parentOrgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={siteConfig.parentOrgName || 'Parent institution'}
                  className="hidden shrink-0 items-center opacity-85 transition-opacity hover:opacity-100 sm:flex"
                >
                  <img
                    src={parentLogoSrc}
                    alt={siteConfig.parentOrgName || 'Parent institution logo'}
                    className="h-8 w-auto max-w-[128px] object-contain"
                  />
                </a>
              ) : (
                <img
                  src={parentLogoSrc}
                  alt={siteConfig.parentOrgName || 'Parent institution logo'}
                  className="hidden h-8 w-auto max-w-[128px] object-contain opacity-85 sm:block"
                />
              )}
            </>
          )}
        </div>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-fg' : 'text-fg-muted hover:text-fg'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-x-3 bottom-0.5 h-0.5 rounded-full bg-accent"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-1/80 text-fg transition hover:border-line-strong hover:bg-surface-2 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Collapsible Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line bg-canvas/95 backdrop-blur-lg md:hidden"
          >
            <div className="site-container flex flex-col gap-1 py-4">
              {navLinks.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-soft text-accent'
                        : 'text-fg-secondary hover:bg-surface-2 hover:text-fg'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              {parentLogoSrc && (
                <div className="mt-3 flex items-center gap-3 border-t border-line pt-3 sm:hidden">
                  {parentOrgUrl ? (
                    <a
                      href={parentOrgUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs text-fg-muted hover:text-fg"
                    >
                      <img
                        src={parentLogoSrc}
                        alt={siteConfig.parentOrgName || 'Parent institution logo'}
                        className="h-7 w-auto object-contain"
                      />
                    </a>
                  ) : (
                    <img
                      src={parentLogoSrc}
                      alt={siteConfig.parentOrgName || 'Parent institution logo'}
                      className="h-7 w-auto object-contain"
                    />
                  )}
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
