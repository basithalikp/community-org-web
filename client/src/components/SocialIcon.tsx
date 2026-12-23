import {
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Share2,
  Youtube,
  AtSign,
} from 'lucide-react';

interface SocialIconProps {
  platform: string;
  className?: string;
}

export function SocialIcon({ platform, className = 'h-4 w-4' }: SocialIconProps) {
  const key = platform.trim().toLowerCase();

  switch (key) {
    case 'email':
    case 'mail':
      return <Mail className={className} aria-hidden="true" />;
    case 'instagram':
      return <Instagram className={className} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={className} aria-hidden="true" />;
    case 'github':
      return <Github className={className} aria-hidden="true" />;
    case 'youtube':
      return <Youtube className={className} aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'phone':
    case 'tel':
      return <Phone className={className} aria-hidden="true" />;
    case 'twitter':
    case 'x':
      return <AtSign className={className} aria-hidden="true" />;
    case 'website':
    case 'web':
    case 'portfolio':
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <Share2 className={className} aria-hidden="true" />;
  }
}
