import React from 'react';
import { ArrowRight, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { BlurText, TypewriterRoles } from './ReactBitsText';
import { Lanyard3D } from './Lanyard3D';
import { SocialPlatformIcon } from './SocialPlatformIcon';

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const { config } = usePortfolio();
  const { home, socials } = config;
  const heroSocials = socials.filter((s) => s.showInHero);

  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        {/* Left Column */}
        <div className="hero-left">
          <h1 className="hero-heading">
            <span className="hero-gradient-line">{home.greetingGradient}</span>
            <BlurText
              key={home.greetingWhite}
              text={home.greetingWhite}
              className="hero-white-line"
              delayMs={120}
            />
          </h1>

          <TypewriterRoles roles={home.rotatingRoles} />

          <p className="hero-bio">{home.heroBio}</p>

          <div className="hero-cta-row">
            <button
              type="button"
              className="btn-primary-blue"
              onClick={() => onNavigate('portfolio')}
            >
              <span>{home.primaryCtaText}</span>
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="btn-glass-secondary"
              onClick={() => onNavigate('contact')}
            >
              <span>{home.secondaryCtaText}</span>
              <Send size={15} />
            </button>
          </div>

          {heroSocials.length > 0 && (
            <div className="hero-find-me">
              <span className="find-me-label">{home.findMeLabel}</span>
              <div className="find-me-icons">
                {heroSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target={soc.platform === 'email' ? undefined : '_blank'}
                    rel={soc.platform === 'email' ? undefined : 'noopener noreferrer'}
                    className="social-mini-btn"
                    aria-label={soc.label}
                    title={soc.label}
                  >
                    <SocialPlatformIcon platform={soc.platform} size={16} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Interactive 3D Physics Lanyard ID Card */}
        <div className="hero-right">
          <Lanyard3D />
        </div>
      </div>
    </section>
  );
};
