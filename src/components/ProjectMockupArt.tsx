import React from 'react';
import { ProjectItem } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

export const ProjectMockupArt: React.FC<{ project: ProjectItem; large?: boolean }> = ({
  project,
  large = false,
}) => {
  const { config } = usePortfolio();
  const domainSuffix = (config.site.shortBrand || 'portfolio.dev').toLowerCase();

  return (
    <div
      className={`project-mockup-window ${large ? 'is-large' : ''}`}
      style={
        {
          '--proj-from': project.accentFrom || '#2563EB',
          '--proj-to': project.accentTo || '#06B6D4',
        } as React.CSSProperties
      }
    >
      {/* Top Browser Window Chrome */}
      <div className="mockup-topbar">
        <div className="mockup-dots">
          <span />
          <span />
          <span />
        </div>
        <div className="mockup-url-pill">
          {project.slug}.{domainSuffix}
        </div>
        <span className="mockup-status-dot" />
      </div>

      {/* Custom Uploaded Screenshot OR Dynamic Dashboard Visual */}
      {project.imageUrl ? (
        <div className="mockup-img-wrap">
          <img src={project.imageUrl} alt={project.title} className="mockup-uploaded-img" />
        </div>
      ) : (
        <div className="mockup-canvas">
          <div className="mockup-orb" />

          {project.badge && <div className="mockup-badge-pill">{project.badge}</div>}
          <h4 className="mockup-title">{project.title.split('—')[0].trim()}</h4>
          <p className="mockup-cat">{project.category}</p>

          {project.previewStats && project.previewStats.length > 0 && (
            <div className="mockup-mini-bento">
              {project.previewStats.slice(0, 3).map((st, idx) => (
                <div key={idx} className="mockup-stat-box">
                  <span className="mockup-stat-val">{st.value}</span>
                  <span className="mockup-stat-lbl">{st.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
