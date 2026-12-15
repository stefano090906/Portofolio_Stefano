import React from 'react';
import {
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Music2,
  Twitter,
  Youtube,
} from 'lucide-react';
import { SocialLinkItem } from '../data/portfolioData';

export const SocialPlatformIcon: React.FC<{
  platform: SocialLinkItem['platform'];
  size?: number;
}> = ({ platform, size = 16 }) => {
  switch (platform) {
    case 'github':
      return <Github size={size} />;
    case 'linkedin':
      return <Linkedin size={size} />;
    case 'instagram':
      return <Instagram size={size} />;
    case 'tiktok':
      return <Music2 size={size} />;
    case 'youtube':
      return <Youtube size={size} />;
    case 'twitter':
      return <Twitter size={size} />;
    case 'whatsapp':
      return <MessageCircle size={size} />;
    case 'email':
      return <Mail size={size} />;
    case 'website':
    default:
      return <Globe size={size} />;
  }
};
