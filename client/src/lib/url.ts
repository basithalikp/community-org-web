import type { ContactPerson } from '../types/site';

const SAFE_WEB_PROTOCOLS = new Set(['https:', 'http:']);

export function getSafeUrl(
  value: string | undefined | null,
  options: { allowMailto?: boolean; allowTel?: boolean; allowRelative?: boolean } = {},
): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === '#') return null;

  const { allowMailto = false, allowTel = false, allowRelative = true } = options;

  if (allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    if (SAFE_WEB_PROTOCOLS.has(protocol)) return trimmed;
    if (allowMailto && protocol === 'mailto:') return trimmed;
    if (allowTel && protocol === 'tel:') return trimmed;
    return null;
  } catch {
    return null;
  }
}

export function isExternalHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Safely builds an action href and default label for a contact person entry.
 */
export function buildContactAction(person: ContactPerson): {
  href: string | null;
  label: string;
  external: boolean;
} {
  const type = (person.contactType || '').toLowerCase();
  const value = person.contactValue.trim();

  if (type === 'whatsapp') {
    const digits = value.replace(/[^\d]/g, '');
    return {
      href: digits ? `https://wa.me/${digits}` : null,
      label: person.label || 'Message on WhatsApp',
      external: true,
    };
  }

  if (type === 'email') {
    const href = value.startsWith('mailto:') ? value : `mailto:${value}`;
    const safe = getSafeUrl(href, { allowMailto: true, allowRelative: false });
    return {
      href: safe,
      label: person.label || 'Send Email',
      external: false,
    };
  }

  if (type === 'phone') {
    const cleaned = value.replace(/[^\d+]/g, '');
    const href = cleaned ? `tel:${cleaned}` : null;
    return {
      href,
      label: person.label || 'Call',
      external: false,
    };
  }

  const safe = getSafeUrl(value, { allowMailto: true, allowTel: true, allowRelative: false });
  return {
    href: safe,
    label: person.label || 'Get in Touch',
    external: safe ? isExternalHttpUrl(safe) : false,
  };
}
