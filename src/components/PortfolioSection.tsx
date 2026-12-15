import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  ShieldCheck,
  Trophy,
  X,
} from 'lucide-react';
import { CertificateItem, ProjectItem } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { SpotlightCard } from './SpotlightCard';
import { TechIcon } from './TechIcons';
import { ProjectMockupArt } from './ProjectMockupArt';
import { BlurText } from './ReactBitsText';
import { soundController } from '../utils/sound';

type TabKey = 'projects' | 'certificates' | 'achievements' | 'tech';

interface PortfolioSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({ onSelectProject }) => {
  const { config } = usePortfolio();
  const { portfolio, site } = config;
  const [activeTab, setActiveTab] = useState<TabKey>('projects');
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  const handleTabChange = (tab: TabKey) => {
    soundController.playClick();
    setActiveTab(tab);
  };

  return (
    <section id="portfolio" className="portfolio-section">
      <div className="container">
        <h2 className="section-title-center">
          <BlurText key={portfolio.sectionTitle} text={portfolio.sectionTitle} />
        </h2>

        {/* Centered 4-Tab Segmented Pill Bar */}
        <div className="portfolio-tabs-wrap">
          <div className="portfolio-tabs-bar" role="tablist" aria-label="Portfolio categories">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              className={`portfolio-tab-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('projects')}
            >
              <Code2 size={15} />
              <span>Projects</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'certificates'}
              className={`portfolio-tab-btn ${activeTab === 'certificates' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('certificates')}
            >
              <Award size={15} />
              <span>Certificates</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'achievements'}
              className={`portfolio-tab-btn ${activeTab === 'achievements' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('achievements')}
            >
              <Trophy size={15} />
              <span>Achievements</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tech'}
              className={`portfolio-tab-btn ${activeTab === 'tech' ? 'is-active' : ''}`}
              onClick={() => handleTabChange('tech')}
            >
              <Cpu size={15} />
              <span>Tech Stack</span>
            </button>
          </div>
        </div>

        {/* TAB 1: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="projects-grid fade-in-panel">
            {portfolio.projects.map((project) => (
              <SpotlightCard key={project.slug} className="project-card">
                <div
                  className="project-card-preview"
                  onClick={() => onSelectProject(project)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSelectProject(project);
                  }}
                >
                  <ProjectMockupArt project={project} />
                </div>

                <div className="project-card-body">
                  <h3 className="project-card-title">{project.title}</h3>
                  <p className="project-card-desc">{project.shortDesc}</p>

                  <div className="project-card-footer">
                    <button
                      type="button"
                      className="btn-details-pill"
                      onClick={() => {
                        soundController.playClick();
                        onSelectProject(project);
                      }}
                    >
                      <span>Details</span>
                      <ArrowRight size={14} />
                    </button>

                    {(project.liveUrl || project.repoUrl) && (
                      <a
                        href={project.liveUrl || project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-ext-link"
                        title="Buka Link Proyek"
                      >
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}

        {/* TAB 2: CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="certificates-grid fade-in-panel">
            {portfolio.certificates.map((cert) => (
              <SpotlightCard
                key={cert.id}
                className="certificate-card"
                onClick={() => setSelectedCert(cert)}
              >
                {cert.imageUrl ? (
                  <div className="cert-uploaded-wrap">
                    <img src={cert.imageUrl} alt={cert.title} className="cert-uploaded-img" />
                  </div>
                ) : (
                  <div
                    className="cert-visual-sheet"
                    style={{ '--cert-accent': cert.accent } as React.CSSProperties}
                  >
                    <div className="cert-sheet-top">
                      <span className="cert-seal">
                        <ShieldCheck size={18} />
                        <span>VERIFIED</span>
                      </span>
                      <span className="cert-year">{cert.date}</span>
                    </div>
                    <div className="cert-sheet-center">
                      <span className="cert-label-mini">CERTIFICATE OF COMPETENCY</span>
                      <h4 className="cert-sheet-title">{cert.title}</h4>
                      <p className="cert-sheet-holder">{site.copyrightName}</p>
                    </div>
                    <div className="cert-sheet-bottom">
                      <span>{cert.issuer}</span>
                      <span>ID: {cert.credentialId}</span>
                    </div>
                  </div>
                )}
              </SpotlightCard>
            ))}
          </div>
        )}

        {/* TAB 3: ACHIEVEMENTS */}
        {activeTab === 'achievements' && (
          <div className="achievements-grid fade-in-panel">
            {portfolio.achievements.map((ach) => (
              <SpotlightCard key={ach.id} className="achievement-card">
                <div className="ach-header">
                  <div
                    className="ach-icon-badge"
                    style={{
                      background: `linear-gradient(135deg, ${ach.accent}33, rgba(15,23,42,0.9))`,
                      borderColor: `${ach.accent}66`,
                    }}
                  >
                    <Trophy size={20} style={{ color: ach.accent }} />
                  </div>
                  <span className="ach-pill">{ach.badgeText}</span>
                </div>
                <h3 className="ach-title">{ach.title}</h3>
                <span className="ach-org">
                  {ach.org} • {ach.year}
                </span>
                <p className="ach-desc">{ach.desc}</p>
              </SpotlightCard>
            ))}
          </div>
        )}

        {/* TAB 4: TECH STACK */}
        {activeTab === 'tech' && (
          <div className="tech-stack-grid fade-in-panel">
            {portfolio.techStack.map((tech) => (
              <SpotlightCard
                key={tech.id}
                className="tech-tile-card"
                borderGlowColor="rgba(240, 248, 255, 0.96)"
                spotlightColor="rgba(59, 130, 246, 0.16)"
              >
                <div className="tech-tile-icon">
                  {tech.customIconUrl ? (
                    <img
                      src={tech.customIconUrl}
                      alt={tech.name}
                      style={{ width: 46, height: 46, objectFit: 'contain' }}
                    />
                  ) : (
                    <TechIcon iconKey={tech.iconKey} size={46} />
                  )}
                </div>
                <span className="tech-tile-name">{tech.name}</span>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal for Certificate Preview */}
      {selectedCert && (
        <div
          className="cert-modal-backdrop"
          onClick={() => setSelectedCert(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="cert-modal-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="cert-modal-close"
              onClick={() => setSelectedCert(null)}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
            {selectedCert.imageUrl && (
              <img
                src={selectedCert.imageUrl}
                alt={selectedCert.title}
                style={{
                  width: '100%',
                  borderRadius: 12,
                  marginBottom: 16,
                  maxHeight: 320,
                  objectFit: 'contain',
                }}
              />
            )}
            <div className="cert-modal-badge">
              <CheckCircle2 size={18} />
              <span>{selectedCert.issuer}</span>
            </div>
            <h3>{selectedCert.title}</h3>
            <p className="cert-modal-meta">
              Diberikan kepada <strong>{site.copyrightName}</strong> • Tahun {selectedCert.date} •
              Credential ID: <code>{selectedCert.credentialId}</code>
            </p>
            <div className="cert-modal-skills">
              {selectedCert.skills.map((sk) => (
                <span key={sk} className="tech-used-pill">
                  {sk}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
