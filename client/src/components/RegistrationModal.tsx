import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getSafeUrl } from '../lib/url';
import type { EventItem } from '../types/site';

interface RegistrationModalProps {
  event: EventItem | null;
  onClose: () => void;
}

export function RegistrationModal({ event, onClose }: RegistrationModalProps) {
  const safeUrl = event ? getSafeUrl(event.registerUrl, { allowRelative: false }) : null;
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    setIframeLoading(true);
  }, [safeUrl]);

  // Lock body scroll and close on Escape
  useEffect(() => {
    if (!event || !safeUrl) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [event, safeUrl, onClose]);

  return (
    <AnimatePresence>
      {event && safeUrl && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[86svh] w-full max-w-3xl flex-col overflow-hidden rounded-[var(--radius-card)] border border-line-strong bg-surface-1 shadow-[var(--shadow-modal)]"
          >
            {/* Header with "Open externally" fallback */}
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5 sm:px-6">
              <h2
                id="registration-modal-title"
                className="truncate text-base font-semibold text-fg sm:text-lg"
              >
                Register — {event.title}
              </h2>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 text-xs font-medium text-fg-secondary transition hover:border-line-strong hover:text-fg"
                >
                  <span className="hidden sm:inline">Open externally</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close registration modal"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-2 text-fg-secondary transition hover:border-line-strong hover:text-fg"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Embedded Registration Iframe (unmounted immediately on close) */}
            <div className="relative flex-1 bg-canvas">
              {iframeLoading && (
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
                  <p className="text-sm text-fg-muted">Loading registration form…</p>
                </div>
              )}

              <iframe
                key={safeUrl}
                src={safeUrl}
                title={`Registration form for ${event.title}`}
                allow="fullscreen; clipboard-write"
                allowFullScreen
                onLoad={() => setIframeLoading(false)}
                className={`h-full w-full border-0 transition-opacity duration-200 ${
                  iframeLoading ? 'opacity-0' : 'opacity-100'
                }`}
              />
            </div>

            <div className="border-t border-line bg-surface-1 px-5 py-2.5 text-xs text-fg-subtle sm:px-6">
              Form not displaying? Use{' '}
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent underline-offset-4 hover:underline"
              >
                Open externally
              </a>{' '}
              to register directly in a new tab.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
