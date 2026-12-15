import React, { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const { config } = usePortfolio();
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let current = 0;
    const interval = window.setInterval(() => {
      const step =
        current < 65 ? Math.floor(Math.random() * 14) + 6 : Math.floor(Math.random() * 9) + 4;
      current = Math.min(100, current + step);
      setProgress(current);

      if (current >= 100) {
        window.clearInterval(interval);
        window.setTimeout(() => {
          setExiting(true);
          window.setTimeout(onComplete, 520);
        }, 220);
      }
    }, 65);

    return () => window.clearInterval(interval);
  }, [onComplete]);

  return (
    <div className={`preloader-screen ${exiting ? 'is-exiting' : ''}`} aria-live="polite">
      <div className="preloader-center">
        <div className="preloader-percent">
          <span className="percent-num">{progress}</span>
          <span className="percent-sym">%</span>
        </div>

        <div className="preloader-bar-track">
          <div className="preloader-bar-fill" style={{ width: `${progress}%` }} />
        </div>

        <p className="preloader-caption">{config.site.preloaderText}</p>
      </div>
    </div>
  );
};
