import { useEffect, useState } from 'react';
import { getSafeUrl } from '../lib/url';

interface SafeImageProps {
  src?: string;
  alt: string;
  fallbackLabel?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  objectPosition?: 'center' | 'top';
}

function deriveMonogram(label: string): string {
  const cleaned = label.replace(/\(.*?\)/g, '').trim();
  if (!cleaned) return '•';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function SafeImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  objectPosition = 'center',
}: SafeImageProps) {
  const safeSrc = getSafeUrl(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [safeSrc]);

  if (!safeSrc || failed) {
    const monogram = deriveMonogram(fallbackLabel || alt);
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full min-h-[120px] items-center justify-center bg-gradient-to-br from-surface-2 via-surface-3 to-surface-1 select-none ${className}`}
      >
        <span className="font-display text-2xl font-semibold tracking-tight text-fg-muted">
          {monogram}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${objectPosition === 'top' ? 'object-top' : 'object-center'} ${imgClassName} ${className}`}
    />
  );
}
