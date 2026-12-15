import React from 'react';
import { Award, Code2, ExternalLink, FileText, Music2, Trophy } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SpotlightCard } from './SpotlightCard';
import { BlurText, CountUpNumber } from './ReactBitsText';
import { SpiderPortraitStage } from './SpiderPortraitStage';

interface AboutSectionProps {
  onNavigate: (sectionId: string) => void;
}

function renderHighlightedParagraph(raw: string) {
  const parts = raw.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="text-highlight-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  const { config } = usePortfolio();
  const { about, education, experience, portfolio } = config;

  const projectsCount =
    about.stats.projectsCountOverride != null
      ? about.stats.projectsCountOverride
      : portfolio.projects.length;
  const certsCount =
    about.stats.certificatesCountOverride != null
      ? about.stats.certificatesCountOverride
      : portfolio.certificates.length;
  const awardsCount =
    about.stats.awardsCountOverride != null
      ? about.stats.awardsCountOverride
      : portfolio.achievements.length;

  return (
    <section id="about" className="about-section">
      <div className="container">
        <h2 className="section-title-center">
          <BlurText key={about.sectionTitle} text={about.sectionTitle} />
        </h2>

        {/* Sub-block 2A: 3-Column Intro */}
        <div
          className="about-intro-grid"
          style={
            {
              '--ps': Math.max(1, about.portraitScale ?? 1),
            } as React.CSSProperties
          }
        >
          <div className="about-intro-left">
            <span className="about-hi">{about.hiText}</span>
            <h3 className="about-fullname">
              <span>{about.firstName}</span>
              <span>{about.lastName}</span>
            </h3>

            <button
              type="button"
              className="btn-primary-blue btn-compact"
              onClick={() => onNavigate('contact')}
            >
              <FileText size={15} />
              <span>{about.contactBtnText}</span>
            </button>
          </div>

          {/* Center Frameless Cutout Portrait with Automatic Spider-Man Cursor Hover Reveal */}
          <div className="about-portrait-col">
            <SpiderPortraitStage
              imageUrl={about.portraitUrl}
              alt={`${about.firstName} ${about.lastName}`}
              scale={about.portraitScale ?? 1}
              offsetY={about.portraitOffsetY ?? 0}
            />
          </div>

          <div className="about-intro-right">
            {about.paragraph1 && (
              <p className="about-desc-p">{renderHighlightedParagraph(about.paragraph1)}</p>
            )}
            {about.paragraph2 && (
              <p className="about-desc-p">{renderHighlightedParagraph(about.paragraph2)}</p>
            )}

            <button
              type="button"
              className="btn-glass-pill"
              onClick={() => onNavigate('portfolio')}
            >
              <Code2 size={14} />
              <span>{about.projectBtnText}</span>
              <ExternalLink size={13} />
            </button>
          </div>
        </div>

        {/* Sub-block 2B: Education & Experience 2-Column */}
        {(education.length > 0 || experience.length > 0) && (
          <div className="edu-exp-grid">
            <div className="edu-col">
              <h3 className="subblock-heading">Education</h3>
              <div className="edu-stack">
                {education.map((item) => (
                  <SpotlightCard key={item.id} className="timeline-glass-card">
                    <div
                      className="timeline-badge-circle"
                      style={{ background: `linear-gradient(135deg, ${item.color}, #1E293B)` }}
                    >
                      {item.initials}
                    </div>
                    <div className="timeline-info">
                      <h4 className="timeline-title">{item.institution}</h4>
                      <p className="timeline-sub">{item.subtitle}</p>
                      <span className="timeline-period">{item.period}</span>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>

            <div className="exp-col">
              <h3 className="subblock-heading">Experience</h3>
              <div className="edu-stack">
                {experience.map((item) => (
                  <SpotlightCard key={item.id} className="timeline-glass-card">
                    <div
                      className="timeline-badge-circle"
                      style={{ background: `linear-gradient(135deg, ${item.color}, #0F172A)` }}
                    >
                      {item.initials}
                    </div>
                    <div className="timeline-info">
                      <h4 className="timeline-title">{item.organization}</h4>
                      <p className="timeline-sub">{item.role}</p>
                      <span className="timeline-period">{item.period}</span>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sub-block 2C: 3 Bento Stat SpotlightCards */}
        <div className="bento-stats-grid">
          <SpotlightCard className="bento-stat-card" onClick={() => onNavigate('portfolio')}>
            <div className="bento-stat-top">
              <div className="bento-icon-box">
                <Code2 size={18} />
              </div>
              <div className="bento-stat-number">
                <CountUpNumber key={projectsCount} target={projectsCount} />
              </div>
            </div>
            <div className="bento-stat-bottom">
              <span className="bento-stat-label">{about.stats.projectsLabel}</span>
              <span className="bento-stat-caption">{about.stats.projectsCaption}</span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="bento-stat-card" onClick={() => onNavigate('portfolio')}>
            <div className="bento-stat-top">
              <div className="bento-icon-box">
                <Award size={18} />
              </div>
              <div className="bento-stat-number">
                <CountUpNumber key={certsCount} target={certsCount} />
              </div>
            </div>
            <div className="bento-stat-bottom">
              <span className="bento-stat-label">{about.stats.certificatesLabel}</span>
              <span className="bento-stat-caption">{about.stats.certificatesCaption}</span>
            </div>
          </SpotlightCard>

          <SpotlightCard className="bento-stat-card" onClick={() => onNavigate('portfolio')}>
            <div className="bento-stat-top">
              <div className="bento-icon-box">
                <Trophy size={18} />
              </div>
              <div className="bento-stat-number">
                <CountUpNumber key={awardsCount} target={awardsCount} />
              </div>
            </div>
            <div className="bento-stat-bottom">
              <span className="bento-stat-label">{about.stats.awardsLabel}</span>
              <span className="bento-stat-caption">{about.stats.awardsCaption}</span>
            </div>
          </SpotlightCard>
        </div>

        {/* Sub-block 2D: Spotify Music Bento Card */}
        {about.spotify.enabled && (
          <SpotlightCard className="spotify-bento-card">
            <div className="spotify-bento-grid">
              <div className="spotify-copy">
                <h3 className="spotify-heading">
                  <span className="text-white-block">{about.spotify.headingWhite}</span>
                  <span className="text-blue-block">{about.spotify.headingBlue}</span>
                </h3>
                <p className="spotify-desc">{about.spotify.description}</p>
                {about.spotify.externalUrl && (
                  <a
                    href={about.spotify.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-glass-pill"
                  >
                    <Music2 size={14} />
                    <span>{about.spotify.buttonText}</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              {about.spotify.embedUrl && (
                <div className="spotify-embed-wrap">
                  <iframe
                    title="Spotify Playlist"
                    src={about.spotify.embedUrl}
                    width="100%"
                    height="232"
                    frameBorder="0"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="spotify-iframe"
                  />
                </div>
              )}
            </div>
          </SpotlightCard>
        )}
      </div>
    </section>
  );
};
