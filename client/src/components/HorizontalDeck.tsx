import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef, type ReactNode } from 'react';

interface HorizontalDeckProps {
  children: ReactNode;
  ariaLabel: string;
}

export function HorizontalDeck({ children, ariaLabel }: HorizontalDeckProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      <div
        ref={scrollerRef}
        aria-label={ariaLabel}
        className="hide-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-3 sm:-mx-7 sm:px-7 lg:mx-0 lg:px-0"
      >
        {children}
      </div>

      <div className="mt-4 hidden items-center justify-end gap-2 lg:flex">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          aria-label={`Scroll ${ariaLabel} left`}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-surface-1 text-fg-secondary transition hover:border-line-strong hover:bg-surface-2 hover:text-fg"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          aria-label={`Scroll ${ariaLabel} right`}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-line bg-surface-1 text-fg-secondary transition hover:border-line-strong hover:bg-surface-2 hover:text-fg"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
