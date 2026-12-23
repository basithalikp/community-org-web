export interface HeroConfig {
  heading: string;
  highlightedSubheading?: string;
  subheading: string;
  videoUrl?: string;
  videoPosterUrl?: string;
  videoMimeType?: string;
}

export interface IntroConfig {
  heading: string;
  body: string;
}

export interface AboutConfig {
  heading: string;
  paragraphs: string[];
  certificateImageUrl?: string;
  certificateAlt?: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  description: string;
  year: string;
  logoUrl: string;
  parentLogoUrl?: string;
  parentOrgUrl?: string;
  parentOrgName?: string;
  webAdminEmail?: string;
  joinUrl?: string;
  whyJoinHeading: string;
  contactHeading: string;
  hero: HeroConfig;
  intro: IntroConfig;
  about: AboutConfig;
  vision: string;
  mission: string;
}

export interface NavLinkItem {
  id: string;
  label: string;
  path: string;
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  label: string;
  url: string;
}

export interface HighlightItem {
  id: string;
  sectionTitle: string;
  title: string;
  date: string;
  description: string;
  coverImage: string;
  photos: string[];
}

export interface EventItem {
  id: string;
  title: string;
  date: string;
  description: string;
  image: string;
  photos: string[];
  registerUrl?: string;
}

export interface TeamCategory {
  id: string;
  name: string;
  layoutHint: 'spotlight' | 'grid';
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  category: string;
  featured: boolean;
  image: string;
  socials: Record<string, string>;
}

export interface ContactPerson {
  id: string;
  name: string;
  role: string;
  contactType: string;
  contactValue: string;
  label?: string;
}

export interface SiteBootstrapData {
  siteConfig: SiteConfig;
  navLinks: NavLinkItem[];
  socialLinks: SocialLinkItem[];
  benefits: string[];
  topHighlight: HighlightItem | null;
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
  teamCategories: TeamCategory[];
  teamMembers: TeamMember[];
  contactPersons: ContactPerson[];
}
