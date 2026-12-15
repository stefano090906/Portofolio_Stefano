import React from 'react';
import { ArrowUp } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SocialPlatformIcon } from './SocialPlatformIcon';

interface FooterSectionProps {
  onNavigate: (sectionId: string) => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({ onNavigate }) => {
  const { config } = usePortfolio();
  const { site, socials } = config;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Col 1: Brand */}
          <div className="footer-brand-col">
            <div className="footer-brand-logo">
              <span className="brand-monogram">{site.monogram}</span>
              <span className="brand-text">{site.shortBrand}</span>
            </div>
            <p className="footer-tagline">{site.footerTagline}</p>
          </div>

          {/* Col 2: Navigasi */}
          <div className="footer-nav-col">
            <h4 className="footer-col-heading">NAVIGASI</h4>
            <ul className="footer-nav-list">
              <li>
                <button type="button" onClick={() => onNavigate('home')}>
                  Beranda
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')}>
                  Tentang Saya
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('portfolio')}>
                  Portofolio
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')}>
                  Kontak
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Terhubung */}
          <div className="footer-social-col">
            <h4 className="footer-col-heading">TERHUBUNG</h4>
            <div className="find-me-icons">
              {socials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target={soc.platform === 'email' ? undefined : '_blank'}
                  rel={soc.platform === 'email' ? undefined : 'noopener noreferrer'}
                  className="social-mini-btn"
                  aria-label={soc.label}
                >
                  <SocialPlatformIcon platform={soc.platform} size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <span className="footer-copy">
            &copy; {new Date().getFullYear()} {site.copyrightName}. All rights reserved.
          </span>

          <button type="button" className="btn-back-top" onClick={() => onNavigate('home')}>
            <span>Kembali ke Atas</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
};
