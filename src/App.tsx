import React, { useCallback, useEffect, useState } from 'react';
import { ProjectItem } from './data/portfolioData';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { StarfieldBackground } from './components/StarfieldBackground';
import { LiquidGlassNav } from './components/LiquidGlassNav';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { PortfolioSection } from './components/PortfolioSection';
import { ProjectDetailView } from './components/ProjectDetailView';
import { ContactSection } from './components/ContactSection';
import { FooterSection } from './components/FooterSection';
import { Preloader } from './components/Preloader';
import { AdminMasterPanel } from './components/AdminMasterPanel';

const BASE_URL = import.meta.env.BASE_URL || '/';

function getRelativePath(): string {
  const baseNoTrail = BASE_URL.replace(/\/+$/, '');
  let pathname = decodeURIComponent(window.location.pathname);
  if (baseNoTrail && pathname.startsWith(baseNoTrail)) {
    pathname = pathname.slice(baseNoTrail.length) || '/';
  }
  return pathname;
}

function isPathAdmin(): boolean {
  const path = getRelativePath().replace(/\/+$/, '').toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path === '/admin' || hash === '#admin' || hash === '#/admin';
}

const PortfolioAppInner: React.FC = () => {
  const { config } = usePortfolio();
  const projects = config.portfolio.projects;

  const getProjectFromPath = useCallback((): ProjectItem | null => {
    const path = getRelativePath();
    const hash = decodeURIComponent(window.location.hash);
    const route = hash.startsWith('#/project/') ? hash.slice(1) : path;
    if (route.startsWith('/project/')) {
      const slug = route.replace('/project/', '').trim().toLowerCase();
      return projects.find((p) => p.slug.toLowerCase() === slug) || null;
    }
    return null;
  }, [projects]);

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isPathAdmin());
  const [loading, setLoading] = useState<boolean>(() => !isPathAdmin());
  const [activeSection, setActiveSection] = useState('home');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() => {
    const found = getProjectFromPath();
    return found ? found.slug : null;
  });

  const selectedProject = selectedSlug
    ? projects.find((p) => p.slug === selectedSlug) || null
    : null;

  // Sync browser back/forward button for /admin and /project/:slug
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(isPathAdmin());
      const found = getProjectFromPath();
      setSelectedSlug(found ? found.slug : null);
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, [getProjectFromPath]);

  // Track active section on scroll
  useEffect(() => {
    if (selectedProject || isAdminRoute) return;

    const sectionIds = ['home', 'about', 'portfolio', 'contact'];
    const handleScroll = () => {
      const scrollMid = window.scrollY + window.innerHeight * 0.36;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollMid) {
          setActiveSection(sectionIds[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [selectedProject, isAdminRoute]);

  const handleNavigate = useCallback(
    (sectionId: string) => {
      if (selectedProject || isAdminRoute) {
        window.history.pushState({}, '', BASE_URL);
        setIsAdminRoute(false);
        setSelectedSlug(null);
        window.setTimeout(() => {
          const target = document.getElementById(sectionId);
          target?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
        return;
      }

      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [selectedProject, isAdminRoute]
  );

  const handleSelectProject = useCallback((project: ProjectItem) => {
    window.history.pushState({}, '', `${BASE_URL}project/${encodeURIComponent(project.slug)}`);
    setSelectedSlug(project.slug);
    setActiveSection('portfolio');
  }, []);

  const handleBackToPortfolio = useCallback(() => {
    window.history.pushState({}, '', BASE_URL);
    setSelectedSlug(null);
    window.setTimeout(() => {
      document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  }, []);

  const handleExitAdmin = useCallback(() => {
    window.history.pushState({}, '', BASE_URL);
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (isAdminRoute) {
    return (
      <div className="app-shell">
        <StarfieldBackground />
        <AdminMasterPanel onExitAdmin={handleExitAdmin} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {loading && <Preloader onComplete={() => setLoading(false)} />}

      <StarfieldBackground />

      <LiquidGlassNav activeSection={activeSection} onNavigate={handleNavigate} />

      {selectedProject ? (
        <>
          <ProjectDetailView project={selectedProject} onBack={handleBackToPortfolio} />
          <FooterSection onNavigate={handleNavigate} />
        </>
      ) : (
        <main className="main-content">
          <HeroSection onNavigate={handleNavigate} />
          <AboutSection onNavigate={handleNavigate} />
          <PortfolioSection onSelectProject={handleSelectProject} />
          <ContactSection />
          <FooterSection onNavigate={handleNavigate} />
        </main>
      )}
    </div>
  );
};

export const App: React.FC = () => (
  <PortfolioProvider>
    <PortfolioAppInner />
  </PortfolioProvider>
);

export default App;
