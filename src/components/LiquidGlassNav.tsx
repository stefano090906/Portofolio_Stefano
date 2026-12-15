import React, { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundController } from '../utils/sound';

interface LiquidGlassNavProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'contact', label: 'Contact' },
];

export const LiquidGlassNav: React.FC<LiquidGlassNavProps> = ({ activeSection, onNavigate }) => {
  const [soundOn, setSoundOn] = useState(false);

  const handleToggleSound = () => {
    const active = soundController.toggle();
    setSoundOn(active);
  };

  const handleNavClick = (id: string) => {
    soundController.playClick();
    onNavigate(id);
  };

  return (
    <>
      {/* Hidden SVG refraction displacement filter for authentic Liquid Glass distortion */}
      <svg className="liquid-svg-defs" aria-hidden="true">
        <defs>
          <filter id="liquid-glass-refract" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.045"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="1.5" result="smoothNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="smoothNoise"
              scale="18"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <header className="liquid-nav-header">
        <nav className="liquid-glass-pill" aria-label="Main navigation">
          <div className="liquid-nav-links">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`liquid-nav-item ${isActive ? 'is-active' : ''}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <span className="liquid-nav-divider" aria-hidden="true" />

          <button
            type="button"
            onClick={handleToggleSound}
            className={`liquid-sound-btn ${soundOn ? 'is-on' : ''}`}
            title={soundOn ? 'Matikan ambient audio' : 'Nyalakan ambient audio'}
            aria-label="Toggle ambient sound"
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </nav>
      </header>
    </>
  );
};
