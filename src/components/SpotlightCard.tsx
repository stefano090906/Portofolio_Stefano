import React, { useEffect, useRef } from 'react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  borderGlowColor?: string;
  onClick?: () => void;
}

/**
 * React Bits-style SpotlightCard with proximity radial border illumination:
 * Tracks global pointer coordinates so moving the mouse across a grid lights up
 * both the hovered card and adjacent card edges like real physical glass refraction.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(59, 130, 246, 0.13)',
  borderGlowColor = 'rgba(226, 240, 255, 0.92)',
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    // Skip global pointermove tracking on touch-only screens to keep mobile scroll at 60fps
    if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      // Only update CSS vars if cursor is reasonably close to avoid offscreen work
      const pad = 260;
      if (
        e.clientX < rect.left - pad ||
        e.clientX > rect.right + pad ||
        e.clientY < rect.top - pad ||
        e.clientY > rect.bottom + pad
      ) {
        el.style.setProperty('--spot-opacity', '0');
        return;
      }
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      el.style.setProperty('--spot-x', `${x}px`);
      el.style.setProperty('--spot-y', `${y}px`);
      el.style.setProperty('--spot-opacity', '1');
    };

    const handlePointerLeaveWindow = () => {
      el.style.setProperty('--spot-opacity', '0');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
    };
  }, []);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      className={`rb-spotlight-card ${className}`}
      style={
        {
          '--spot-fill': spotlightColor,
          '--spot-border': borderGlowColor,
        } as React.CSSProperties
      }
    >
      <div className="rb-spotlight-border" aria-hidden="true" />
      <div className="rb-spotlight-inner">{children}</div>
    </div>
  );
};
