import React, { useEffect, useRef, useState } from 'react';
import {
  buildSpiderRevealCanvas,
  loadImageElement,
  removeBackgroundToCanvas,
} from '../utils/aiPhotoProcessor';

interface TrailBlob {
  x: number;
  y: number;
  radius: number;
  strength: number;
}

interface SpiderPortraitStageProps {
  imageUrl: string;
  alt: string;
  compact?: boolean;
  scale?: number;
  offsetY?: number;
}

/**
 * Interactive Frameless Cutout Portrait Stage:
 * 1. Automatically removes the image's background via AI (if not already transparent)
 * 2. Automatically detects face/eye landmarks & pre-renders a photorealistic 3D Spider-Man layer
 * 3. Smoothly reveals Spider-Man wherever the user moves their cursor over the photo!
 */
export const SpiderPortraitStage: React.FC<SpiderPortraitStageProps> = ({
  imageUrl,
  alt,
  compact = false,
  scale = 1,
  offsetY = 0,
}) => {
  const zoomStyle: React.CSSProperties = {
    transform: `translateY(${offsetY}%) scale(${scale})`,
    transformOrigin: 'center bottom',
  };
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cutoutRef = useRef<HTMLCanvasElement | null>(null);
  const spiderRef = useRef<HTMLCanvasElement | null>(null);
  const layerARef = useRef<HTMLCanvasElement | null>(null);
  const layerBRef = useRef<HTMLCanvasElement | null>(null);
  const brushRef = useRef<HTMLCanvasElement | null>(null);

  const [ready, setReady] = useState(false);

  const pointerRef = useRef({
    hovering: false,
    targetX: 0,
    targetY: 0,
    currX: 0,
    currY: 0,
    hoverAlpha: 0,
    initialized: false,
    touchToggled: false,
  });
  const lastPointerTypeRef = useRef<string>('mouse');
  const blobsRef = useRef<TrailBlob[]>([]);

  // Run AI background removal + Spider-Man face/body composite whenever imageUrl changes
  useEffect(() => {
    let cancelled = false;
    setReady(false);

    if (!imageUrl) return;

    (async () => {
      try {
        const img = await loadImageElement(imageUrl);
        if (cancelled) return;

        let cutout = await removeBackgroundToCanvas(img, compact ? 420 : 680);
        if (cancelled) return;

        // Pengaman: jika hasil potong hampir kosong, pakai foto asli agar tidak pernah blank
        const cData = cutout.getContext('2d')!.getImageData(0, 0, cutout.width, cutout.height).data;
        let opaque = 0;
        for (let i = 3; i < cData.length; i += 16) {
          if (cData[i] > 40) opaque++;
        }
        if (opaque / (cData.length / 16) < 0.03) {
          const raw = document.createElement('canvas');
          raw.width = cutout.width;
          raw.height = cutout.height;
          raw.getContext('2d')!.drawImage(img, 0, 0, raw.width, raw.height);
          cutout = raw;
        }

        const spider = await buildSpiderRevealCanvas(cutout);
        if (cancelled) return;

        cutoutRef.current = cutout;
        spiderRef.current = spider;

        const makeScratch = () => {
          const c = document.createElement('canvas');
          c.width = cutout.width;
          c.height = cutout.height;
          return c;
        };
        layerARef.current = makeScratch();
        layerBRef.current = makeScratch();
        brushRef.current = makeScratch();

        const disp = displayCanvasRef.current;
        if (disp) {
          disp.width = cutout.width;
          disp.height = cutout.height;
        }
        setReady(true);
      } catch {
        // Fallback: if external CORS image blocks pixel read, still display image cleanly
        setReady(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [imageUrl, compact]);

  // 60fps liquid brush compositing loop
  useEffect(() => {
    if (!ready) return;
    let rafId = 0;

    const renderFrame = () => {
      const disp = displayCanvasRef.current;
      const cutout = cutoutRef.current;
      const spider = spiderRef.current;
      const layerA = layerARef.current;
      const layerB = layerBRef.current;
      const brush = brushRef.current;

      if (!disp || !cutout || !spider || !layerA || !layerB || !brush) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const dCtx = disp.getContext('2d')!;
      const w = disp.width;
      const h = disp.height;
      const ptr = pointerRef.current;

      // Smooth spring cursor tracking
      ptr.currX += (ptr.targetX - ptr.currX) * 0.24;
      ptr.currY += (ptr.targetY - ptr.currY) * 0.24;

      const targetAlpha = ptr.hovering ? 1 : 0;
      ptr.hoverAlpha += (targetAlpha - ptr.hoverAlpha) * (ptr.hovering ? 0.18 : 0.1);

      // Update trailing liquid droplets
      const blobs = blobsRef.current;
      for (let i = blobs.length - 1; i >= 0; i--) {
        blobs[i].strength *= 0.91;
        blobs[i].radius *= 0.988;
        if (blobs[i].strength < 0.03) {
          blobs.splice(i, 1);
        }
      }

      dCtx.clearRect(0, 0, w, h);

      if (ptr.hoverAlpha < 0.01 && blobs.length === 0) {
        // Resting state: draw crisp frameless background-removed cutout
        dCtx.drawImage(cutout, 0, 0);
      } else {
        // Build soft liquid brush alpha mask
        const bCtx = brush.getContext('2d')!;
        bCtx.clearRect(0, 0, w, h);

        const mainRadius = ptr.touchToggled ? w * 0.85 : w * 0.31;

        const drawSoftSpot = (x: number, y: number, r: number, alpha: number) => {
          if (alpha <= 0.005 || r <= 1) return;
          const g = bCtx.createRadialGradient(x, y, r * 0.34, x, y, r);
          g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha)})`);
          g.addColorStop(0.58, `rgba(255, 255, 255, ${Math.min(1, alpha * 0.82)})`);
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
          bCtx.fillStyle = g;
          bCtx.beginPath();
          bCtx.arc(x, y, r, 0, Math.PI * 2);
          bCtx.fill();
        };

        for (const bl of blobs) {
          drawSoftSpot(bl.x, bl.y, bl.radius, bl.strength);
        }

        if (ptr.hoverAlpha > 0.01) {
          drawSoftSpot(
            ptr.currX,
            ptr.currY,
            mainRadius * (0.75 + 0.25 * ptr.hoverAlpha),
            ptr.hoverAlpha
          );
        }

        // Layer A = cutout * (1 - brush)
        const aCtx = layerA.getContext('2d')!;
        aCtx.globalCompositeOperation = 'source-over';
        aCtx.clearRect(0, 0, w, h);
        aCtx.drawImage(cutout, 0, 0);
        aCtx.globalCompositeOperation = 'destination-out';
        aCtx.drawImage(brush, 0, 0);

        // Layer B = spider * brush
        const sCtx = layerB.getContext('2d')!;
        sCtx.globalCompositeOperation = 'source-over';
        sCtx.clearRect(0, 0, w, h);
        sCtx.drawImage(spider, 0, 0);
        sCtx.globalCompositeOperation = 'destination-in';
        sCtx.drawImage(brush, 0, 0);

        // Premultiplied additive crossfade: (1 - b) + b = 1.0 (zero dark seam ring!)
        dCtx.save();
        dCtx.globalCompositeOperation = 'source-over';
        dCtx.drawImage(layerA, 0, 0);
        dCtx.globalCompositeOperation = 'lighter';
        dCtx.drawImage(layerB, 0, 0);
        dCtx.restore();
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [ready]);

  const updatePointerCoords = (e: React.PointerEvent<HTMLDivElement>) => {
    lastPointerTypeRef.current = e.pointerType;
    // Pada layar sentuh (HP), jangan bajak gerakan swipe agar scroll tetap mulus
    if (e.pointerType === 'touch') return;

    const disp = displayCanvasRef.current;
    if (!disp) return;
    const rect = disp.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const scaleX = disp.width / rect.width;
    const scaleY = disp.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const ptr = pointerRef.current;
    ptr.touchToggled = false;
    if (!ptr.initialized) {
      ptr.currX = x;
      ptr.currY = y;
      ptr.initialized = true;
    }

    const dist = Math.hypot(x - ptr.targetX, y - ptr.targetY);
    ptr.targetX = x;
    ptr.targetY = y;
    ptr.hovering = true;

    if (dist > disp.width * 0.035) {
      blobsRef.current.push({
        x,
        y,
        radius: disp.width * 0.24,
        strength: 0.92,
      });
      if (blobsRef.current.length > 9) {
        blobsRef.current.shift();
      }
    }
  };

  const handleTouchTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (lastPointerTypeRef.current !== 'touch') return;
    const disp = displayCanvasRef.current;
    if (!disp) return;
    const ptr = pointerRef.current;
    ptr.touchToggled = !ptr.touchToggled;
    ptr.hovering = ptr.touchToggled;

    if (ptr.touchToggled) {
      const rect = disp.getBoundingClientRect();
      const x = rect.width ? ((e.clientX - rect.left) / rect.width) * disp.width : disp.width * 0.5;
      const y = rect.height ? ((e.clientY - rect.top) / rect.height) * disp.height : disp.height * 0.4;
      ptr.targetX = x;
      ptr.targetY = y;
      ptr.currX = x;
      ptr.currY = y;
      ptr.initialized = true;
    }
  };

  return (
    <div
      className={`spider-portrait-stage ${compact ? 'is-compact' : ''}`}
      onPointerDown={(e) => {
        lastPointerTypeRef.current = e.pointerType;
      }}
      onPointerEnter={updatePointerCoords}
      onPointerMove={updatePointerCoords}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') {
          pointerRef.current.hovering = false;
        }
      }}
      onClick={handleTouchTap}
    >
      <div className="portrait-back-glow" aria-hidden="true" />

      {/* Satu elemen canvas yang sama selalu dipakai agar ukurannya tidak ter-reset */}
      <canvas
        ref={displayCanvasRef}
        className="spider-portrait-canvas"
        aria-label={alt}
        role="img"
        style={{ display: ready ? 'block' : 'none', ...zoomStyle }}
      />
      {!ready && imageUrl && (
        <img src={imageUrl} alt={alt} className="portrait-fallback-img" style={zoomStyle} />
      )}

      <div className="portrait-bottom-fade" aria-hidden="true" />
    </div>
  );
};
