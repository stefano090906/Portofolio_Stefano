import React, { useEffect } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, Code2, ExternalLink, Github } from 'lucide-react';
import { ProjectItem } from '../data/portfolioData';
import { ProjectMockupArt } from './ProjectMockupArt';
import { SpotlightCard } from './SpotlightCard';

interface ProjectDetailViewProps {
  project: ProjectItem;
  onBack: () => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ project, onBack }) => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project.slug]);

  return (
    <main className="project-detail-page fade-in-panel">
      <div className="container">
        {/* Top Back Button + Breadcrumb matching 00:41 in the TikTok video */}
        <div className="detail-breadcrumb-bar">
          <button type="button" className="btn-back-pill" onClick={onBack}>
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          <div className="detail-breadcrumbs">
            <button type="button" className="breadcrumb-link" onClick={onBack}>
              Projects
            </button>
            <ChevronRight size={14} className="breadcrumb-sep" />
            <span className="breadcrumb-current">{project.title}</span>
          </div>
        </div>

        {/* 2-Column Detail Layout */}
        <div className="detail-main-grid">
          <div className="detail-left">
            <h1 className="detail-title">{project.title}</h1>
            <p className="detail-full-desc">{project.fullDesc}</p>

            <div className="detail-tech-block">
              <h3 className="detail-subhead">
                <Code2 size={17} className="text-blue-icon" />
                <span>Technologies Used</span>
              </h3>
              <div className="detail-tech-pills">
                {project.technologies.map((tech) => (
                  <span key={tech} className="tech-used-pill">
                    <span className="tech-pill-dot" />
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="detail-highlights-block">
              <h3 className="detail-subhead">
                <CheckCircle2 size={17} className="text-blue-icon" />
                <span>Key Features</span>
              </h3>
              <ul className="detail-highlights-list">
                {project.highlights.map((hl, idx) => (
                  <li key={idx}>{hl}</li>
                ))}
              </ul>
            </div>

            <div className="detail-actions">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-blue"
              >
                <Github size={17} />
                <span>Source Code di GitHub</span>
                <ExternalLink size={14} />
              </a>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass-secondary"
                >
                  <span>Live Demo</span>
                  <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>

          <div className="detail-right">
            <SpotlightCard className="detail-preview-frame">
              <ProjectMockupArt project={project} large />
            </SpotlightCard>
          </div>
        </div>
      </div>
    </main>
  );
};
