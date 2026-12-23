import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSiteData } from '../context/SiteDataContext';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function NotFoundPage() {
  const { data } = useSiteData();
  useDocumentTitle(data ? `Page Not Found — ${data.siteConfig.name}` : '404 Not Found');

  return (
    <div className="flex min-h-[75svh] items-center justify-center bg-canvas px-6 pt-[var(--header-height)] text-center">
      <div className="max-w-md">
        <p className="font-display text-7xl font-bold tracking-tight text-accent sm:text-8xl">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold text-fg sm:text-3xl">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted sm:text-base">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to="/" className="btn-primary mt-8">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
