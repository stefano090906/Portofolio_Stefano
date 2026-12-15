import React, { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  driftX: number;
  driftY: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
}

export const StarfieldBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = Math.max(window.innerHeight, window.screen?.availHeight || 0));

    const createStars = (): Star[] => {
      const maxStars = width <= 768 ? 85 : 170;
      const count = Math.min(maxStars, Math.floor((width * height) / 10500));
      return Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.45 + 0.35,
        alpha: Math.random() * 0.65 + 0.2,
        twinkleSpeed: Math.random() * 0.02 + 0.006,
        twinklePhase: Math.random() * Math.PI * 2,
        driftX: (Math.random() - 0.5) * 0.12,
        driftY: (Math.random() - 0.5) * 0.12,
      }));
    };

    let stars = createStars();
    const meteors: ShootingStar[] = [];
    let nextMeteorTimer = 80;

    const spawnMeteor = () => {
      const startX = Math.random() * width * 0.75;
      const startY = Math.random() * height * 0.45;
      const speed = 9 + Math.random() * 5;
      const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.16; // ~45 deg diagonal streak
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 95 + Math.random() * 65,
        life: 0,
        maxLife: 48 + Math.random() * 24,
      });
    };

    const handleResize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      // Ignore mobile address-bar height-only changes so stars never flicker or teleport on scroll
      if (Math.abs(nextW - width) < 15 && nextH <= height) {
        return;
      }
      width = canvas.width = nextW;
      height = canvas.height = Math.max(nextH, height);
      stars = createStars();
    };

    window.addEventListener('resize', handleResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw drifting & twinkling star particles
      for (const s of stars) {
        s.x += s.driftX;
        s.y += s.driftY;
        s.twinklePhase += s.twinkleSpeed;

        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;
        if (s.y < 0) s.y = height;
        if (s.y > height) s.y = 0;

        const currentAlpha = s.alpha * (0.6 + 0.4 * Math.sin(s.twinklePhase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(215, 232, 255, ${currentAlpha.toFixed(3)})`;
        ctx.fill();
      }

      // Spawn & draw diagonal shooting stars (meteors)
      nextMeteorTimer -= 1;
      if (nextMeteorTimer <= 0) {
        spawnMeteor();
        nextMeteorTimer = 130 + Math.random() * 170;
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;

        const progress = m.life / m.maxLife;
        const opacity = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;

        const norm = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / norm) * m.length;
        const tailY = m.y - (m.vy / norm) * m.length;

        const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${Math.max(0, opacity * 0.95)})`);
        grad.addColorStop(0.3, `rgba(96, 165, 250, ${Math.max(0, opacity * 0.65)})`);
        grad.addColorStop(1, 'rgba(37, 99, 235, 0)');

        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Bright glowing head dot
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, opacity)})`;
        ctx.fill();
        ctx.restore();

        if (m.life >= m.maxLife || m.x > width + 200 || m.y > height + 200) {
          meteors.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="starfield-wrapper" aria-hidden="true">
      <div className="ambient-nebula nebula-left" />
      <div className="ambient-nebula nebula-right" />
      <canvas ref={canvasRef} className="starfield-canvas" />
    </div>
  );
};
