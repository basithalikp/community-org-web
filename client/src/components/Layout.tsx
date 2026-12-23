import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { Footer } from './Footer';
import { Header } from './Header';

export function Layout({ children }: { children: ReactNode }) {
  const { data } = useSiteData();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);

  if (!data) return null;

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg">
      <Header siteConfig={data.siteConfig} navLinks={data.navLinks} />
      <main className="flex-1 bg-canvas">{children}</main>
      <Footer
        siteConfig={data.siteConfig}
        navLinks={data.navLinks}
        socialLinks={data.socialLinks}
      />
    </div>
  );
}
