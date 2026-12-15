import React, { useEffect, useRef, useState } from 'react';

interface BlurTextProps {
  text: string;
  className?: string;
  delayMs?: number;
  as?: 'span' | 'div' | 'h1' | 'h2' | 'p';
}

/**
 * React Bits BlurText / SplitText word-by-word blur-up reveal animation
 */
export const BlurText: React.FC<BlurTextProps> = ({
  text,
  className = '',
  delayMs = 0,
  as: Tag = 'span',
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  const words = text.split(' ');

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={`rb-blur-text ${visible ? 'is-visible' : ''} ${className}`}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="rb-blur-word"
          style={{ transitionDelay: `${delayMs + idx * 65}ms` }}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
};

interface TypewriterRolesProps {
  roles: string[];
}

export const TypewriterRoles: React.FC<TypewriterRolesProps> = ({ roles }) => {
  const [roleIdx, setRoleIdx] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = roles[roleIdx % roles.length] || '';
    const speed = isDeleting ? 38 : 72;

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        const next = current.slice(0, displayed.length + 1);
        setDisplayed(next);
        if (next === current) {
          window.setTimeout(() => setIsDeleting(true), 1650);
        }
      } else {
        const next = current.slice(0, Math.max(0, displayed.length - 1));
        setDisplayed(next);
        if (next.length === 0) {
          setIsDeleting(false);
          setRoleIdx((prev) => (prev + 1) % roles.length);
        }
      }
    }, speed);

    return () => window.clearTimeout(timer);
  }, [displayed, isDeleting, roleIdx, roles]);

  return (
    <div className="hero-typewriter" aria-live="polite">
      <span className="typewriter-text">{displayed}</span>
      <span className="typewriter-cursor" aria-hidden="true">
        |
      </span>
    </div>
  );
};

interface CountUpProps {
  target: number;
  durationMs?: number;
}

export const CountUpNumber: React.FC<CountUpProps> = ({ target, durationMs = 1200 }) => {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const elapsed = now - start;
            const progress = Math.min(1, elapsed / durationMs);
            const eased = 1 - Math.pow(1 - progress, 3);
            setVal(Math.round(eased * target));
            if (progress < 1) {
              requestAnimationFrame(tick);
            }
          };
          requestAnimationFrame(tick);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target, durationMs]);

  return <span ref={ref}>{val}</span>;
};
