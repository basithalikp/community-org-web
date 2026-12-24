const SAFE_WEB_PROTOCOLS = new Set(['https:', 'http:']);

/**
 * Validates a URL against safe schemes. Allows relative root paths (`/foo`),
 * `http:`, `https:`, and optionally `mailto:` / `tel:`.
 * Returns the trimmed string if valid, or `null` otherwise.
 */
function sanitizeUrl(value, { allowMailto = false, allowTel = false, allowRelative = true } = {}) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed === '#') return null;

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

function asNonEmptyString(value, fallback = '') {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function asStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => asNonEmptyString(item)).filter(Boolean);
}

function asUrlArray(value) {
  if (!Array.isArray(value)) return [];
  return value.map((item) => sanitizeUrl(item)).filter(Boolean);
}

function slugify(label) {
  return String(label || 'item')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function normalizeNavLinks(raw, warnings) {
  if (!Array.isArray(raw)) {
    warnings.push('navLinks missing or not an array; using empty list.');
    return [];
  }
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const label = asNonEmptyString(item.label);
      const rawPath = asNonEmptyString(item.path);
      const safePath = rawPath.startsWith('/') && !rawPath.startsWith('//') ? rawPath : null;
      if (!label || !safePath) {
        warnings.push(`navLinks[${idx}] skipped due to missing label or invalid path.`);
        return null;
      }
      return {
        id: asNonEmptyString(item.id, `nav-${slugify(label)}-${idx}`),
        label,
        path: safePath,
      };
    })
    .filter(Boolean);
}

function normalizeSocialLinks(raw, warnings) {
  if (Array.isArray(raw)) {
    return raw
      .map((item, idx) => {
        if (!item || typeof item !== 'object') return null;
        const url = sanitizeUrl(item.url, { allowMailto: true, allowTel: true, allowRelative: false });
        if (!url) return null;
        const platform = asNonEmptyString(item.platform, 'link').toLowerCase();
        const label = asNonEmptyString(item.label, platform);
        return {
          id: asNonEmptyString(item.id, `social-${slugify(platform)}-${idx}`),
          platform,
          label,
          url,
        };
      })
      .filter(Boolean);
  }

  if (raw && typeof raw === 'object') {
    warnings.push('socialLinks provided as object; normalizing to ordered array.');
    return Object.entries(raw)
      .map(([platform, rawUrl], idx) => {
        const url = sanitizeUrl(rawUrl, { allowMailto: true, allowTel: true, allowRelative: false });
        if (!url) return null;
        const normalizedPlatform = platform.trim().toLowerCase();
        return {
          id: `social-${slugify(normalizedPlatform)}-${idx}`,
          platform: normalizedPlatform,
          label: normalizedPlatform.charAt(0).toUpperCase() + normalizedPlatform.slice(1),
          url,
        };
      })
      .filter(Boolean);
  }

  return [];
}

function normalizeSiteConfig(raw, warnings) {
  const src = raw && typeof raw === 'object' ? raw : {};
  if (!raw || typeof raw !== 'object') {
    warnings.push('siteConfig missing or invalid; using safe empty defaults.');
  }

  const heroRaw = src.hero && typeof src.hero === 'object' ? src.hero : {};
  const introRaw = src.intro && typeof src.intro === 'object' ? src.intro : {};
  const aboutRaw = src.about && typeof src.about === 'object' ? src.about : {};

  return {
    name: asNonEmptyString(src.name, 'Community Organization'),
    shortName: asNonEmptyString(src.shortName, asNonEmptyString(src.name, 'ORG')),
    description: asNonEmptyString(src.description, ''),
    year: src.year !== undefined && src.year !== null && String(src.year).trim() !== ''
      ? String(src.year).trim()
      : String(new Date().getFullYear()),
    logoUrl: sanitizeUrl(src.logoUrl) || '',
    parentLogoUrl: sanitizeUrl(src.parentLogoUrl) || undefined,
    parentOrgUrl: sanitizeUrl(src.parentOrgUrl, { allowRelative: false }) || undefined,
    parentOrgName: asNonEmptyString(src.parentOrgName) || undefined,
    webAdminEmail: asNonEmptyString(src.webAdminEmail) || undefined,
    joinUrl: sanitizeUrl(src.joinUrl, { allowRelative: false }) || undefined,
    whyJoinHeading: asNonEmptyString(src.whyJoinHeading, 'Why Join Us?'),
    contactHeading: asNonEmptyString(src.contactHeading, 'Have a question? Reach out directly.'),
    hero: {
      heading: asNonEmptyString(heroRaw.heading, 'Building Together'),
      highlightedSubheading: asNonEmptyString(heroRaw.highlightedSubheading || heroRaw.accentText) || undefined,
      subheading: asNonEmptyString(heroRaw.subheading, ''),
      videoUrl: sanitizeUrl(heroRaw.videoUrl) || undefined,
      videoPosterUrl: sanitizeUrl(heroRaw.videoPosterUrl) || undefined,
      videoMimeType: asNonEmptyString(heroRaw.videoMimeType, 'video/mp4'),
    },
    intro: {
      heading: asNonEmptyString(introRaw.heading, 'Who We Are'),
      body: asNonEmptyString(introRaw.body, ''),
    },
    about: {
      heading: asNonEmptyString(aboutRaw.heading, 'About Us'),
      paragraphs: asStringArray(aboutRaw.paragraphs),
      certificateImageUrl: sanitizeUrl(aboutRaw.certificateImageUrl) || undefined,
      certificateAlt: asNonEmptyString(aboutRaw.certificateAlt) || undefined,
    },
    vision: asNonEmptyString(src.vision, ''),
    mission: asNonEmptyString(src.mission, ''),
  };
}

function normalizeHighlight(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = asNonEmptyString(raw.title);
  if (!title) return null;
  const coverImage = sanitizeUrl(raw.coverImage) || '';
  const photos = asUrlArray(raw.photos);
  const resolvedPhotos = photos.length > 0 ? photos : (coverImage ? [coverImage] : []);

  return {
    id: asNonEmptyString(raw.id, `highlight-${slugify(title)}`),
    sectionTitle: asNonEmptyString(raw.sectionTitle, 'Top Highlight'),
    title,
    date: asNonEmptyString(raw.date, ''),
    description: asNonEmptyString(raw.description, ''),
    coverImage: coverImage || resolvedPhotos[0] || '',
    photos: resolvedPhotos,
  };
}

function normalizeEvents(raw, label, warnings) {
  if (!Array.isArray(raw)) {
    if (raw !== undefined) warnings.push(`${label} is not an array; defaulting to empty list.`);
    return [];
  }
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const title = asNonEmptyString(item.title);
      if (!title) {
        warnings.push(`${label}[${idx}] skipped due to missing title.`);
        return null;
      }
      const image = sanitizeUrl(item.image) || '';
      const photos = asUrlArray(item.photos);
      const resolvedPhotos = photos.length > 0 ? photos : (image ? [image] : []);
      const registerUrl = sanitizeUrl(item.registerUrl, { allowRelative: false }) || undefined;

      return {
        id: asNonEmptyString(item.id, `${label}-${slugify(title)}-${idx}`),
        title,
        date: asNonEmptyString(item.date, ''),
        description: asNonEmptyString(item.description, ''),
        image: image || resolvedPhotos[0] || '',
        photos: resolvedPhotos,
        registerUrl,
      };
    })
    .filter(Boolean);
}

function normalizeTeam(rawCategories, rawMembers, warnings) {
  const members = Array.isArray(rawMembers)
    ? rawMembers
      .map((item, idx) => {
        if (!item || typeof item !== 'object') return null;
        const name = asNonEmptyString(item.name);
        if (!name) {
          warnings.push(`teamMembers[${idx}] skipped due to missing name.`);
          return null;
        }
        const rawSocials = item.socials && typeof item.socials === 'object' ? item.socials : {};
        const socials = {};
        for (const [key, val] of Object.entries(rawSocials)) {
          const safe = sanitizeUrl(val, { allowMailto: true, allowRelative: false });
          if (safe) socials[key.trim().toLowerCase()] = safe;
        }

        return {
          id: asNonEmptyString(item.id, `member-${slugify(name)}-${idx}`),
          name,
          role: asNonEmptyString(item.role, 'Member'),
          category: asNonEmptyString(item.category, 'Core Team'),
          featured: Boolean(item.featured),
          image: sanitizeUrl(item.image) || '',
          socials,
        };
      })
      .filter(Boolean)
    : [];

  let categories = [];
  if (Array.isArray(rawCategories) && rawCategories.length > 0) {
    categories = rawCategories
      .map((cat, idx) => {
        if (!cat || typeof cat !== 'object') return null;
        const name = asNonEmptyString(cat.name);
        if (!name) return null;
        const id = asNonEmptyString(cat.id, slugify(name) || `category-${idx}`);
        const layoutHint = cat.layoutHint === 'spotlight' ? 'spotlight' : 'grid';
        return { id, name, layoutHint };
      })
      .filter(Boolean);
  }

  // Ensure every category referenced by a member is represented in order
  const knownKeys = new Set();
  for (const cat of categories) {
    knownKeys.add(cat.id.toLowerCase());
    knownKeys.add(cat.name.toLowerCase());
  }

  for (const member of members) {
    const key = member.category.toLowerCase();
    if (!knownKeys.has(key)) {
      knownKeys.add(key);
      categories.push({
        id: slugify(member.category),
        name: member.category,
        layoutHint: 'grid',
      });
    }
  }

  return { teamCategories: categories, teamMembers: members };
}

function normalizeContacts(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      if (!item || typeof item !== 'object') return null;
      const name = asNonEmptyString(item.name);
      const contactValue = asNonEmptyString(item.contactValue);
      if (!name || !contactValue) return null;
      const contactType = asNonEmptyString(item.contactType, 'link').toLowerCase();

      return {
        id: asNonEmptyString(item.id, `contact-${slugify(name)}-${idx}`),
        name,
        role: asNonEmptyString(item.role, ''),
        contactType,
        contactValue,
        label: asNonEmptyString(item.label) || undefined,
      };
    })
    .filter(Boolean);
}

/**
 * Validates and normalizes the raw external JSON payload into a guaranteed safe structure.
 */
function validateAndNormalizeData(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('External JSON root value must be a JSON object.');
  }

  const warnings = [];
  const { teamCategories, teamMembers } = normalizeTeam(raw.teamCategories, raw.teamMembers, warnings);

  const data = {
    siteConfig: normalizeSiteConfig(raw.siteConfig, warnings),
    navLinks: normalizeNavLinks(raw.navLinks, warnings),
    socialLinks: normalizeSocialLinks(raw.socialLinks, warnings),
    benefits: asStringArray(raw.benefits),
    topHighlight: normalizeHighlight(raw.topHighlight),
    upcomingEvents: normalizeEvents(raw.upcomingEvents, 'upcomingEvents', warnings),
    pastEvents: normalizeEvents(raw.pastEvents, 'pastEvents', warnings),
    teamCategories,
    teamMembers,
    contactPersons: normalizeContacts(raw.contactPersons),
  };

  return { data, warnings };
}

module.exports = { sanitizeUrl, validateAndNormalizeData };
