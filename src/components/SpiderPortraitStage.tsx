import React, { useCallback, useEffect, useRef, useState } from 'react';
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
 * - Instant zero-freeze render on mobile & desktop
 * - On-demand animation loop (0% idle CPU/GPU when not hovered/tapped)
 * - True responsive layout sizing for `scale` so it never overlaps buttons above/below
 * - Desktop: cursor-following liquid Spider-Man reveal
 * - Mobile: smooth vertical page scrolling (`touch-action: pan-y`) + tap or horizontal drag to reveal Spider-Man
 */
export const SpiderPortraitStage: React.FC<SpiderPortraitStageProps> = ({
  imageUrl,
  alt,
  compact = false,
  scale = 1,
  offsetY = 0,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cutoutRef = useRef<HTMLCanvasElement | null>(null);
  const spiderRef = useRef<HTMLCanvasElement | null>(null);
  const layerARef = useRef<HTMLCanvasElement | null>(null);
  const layerBRef = useRef<HTMLCanvasElement | null>(null);
  const brushRef = useRef<HTMLCanvasElement | null>(null);

  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(compact);
  const [touchHintDismissed, setTouchHintDismissed] = useState(false);

  const rafIdRef = useRef<number>(0);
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
  const touchDownRef = useRef({ x: 0, y: 0, type: 'mouse', active: false });
  const blobsRef = useRef<TrailBlob[]>([]);

  // Observe visibility so heavy MediaPipe WASM only runs when scrolled near About section
  useEffect(() => {
    if (compact) {
      setInView(true);
      return;
    }
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: '260px' }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [compact]);

  const drawSingleFrame = useCallback((): boolean => {
    const disp = displayCanvasRef.current;
    const cutout = cutoutRef.current;
    const spider = spiderRef.current;
    const layerA = layerARef.current;
    const layerB = layerBRef.current;
    const brush = brushRef.current;

    if (!disp || !cutout || !spider || !layerA || !layerB || !brush) {
      return false;
    }

    const dCtx = disp.getContext('2d');
    if (!dCtx) return false;
    const w = disp.width;
    const h = disp.height;
    const ptr = pointerRef.current;

    ptr.currX += (ptr.targetX - ptr.currX) * 0.24;
    ptr.currY += (ptr.targetY - ptr.currY) * 0.24;

    const targetAlpha = ptr.hovering ? 1 : 0;
    ptr.hoverAlpha += (targetAlpha - ptr.hoverAlpha) * (ptr.hovering ? 0.18 : 0.11);

    const blobs = blobsRef.current;
    for (let i = blobs.length - 1; i >= 0; i--) {
      blobs[i].strength *= 0.9;
      blobs[i].radius *= 0.986;
      if (blobs[i].strength < 0.03) {
        blobs.splice(i, 1);
      }
    }

    dCtx.clearRect(0, 0, w, h);

    if (ptr.hoverAlpha < 0.008 && blobs.length === 0) {
      ptr.hoverAlpha = 0;
      dCtx.drawImage(cutout, 0, 0);
      return ptr.hovering;
    }

    const bCtx = brush.getContext('2d')!;
    bCtx.clearRect(0, 0, w, h);

    const mainRadius = ptr.touchToggled ? w * 0.88 : w * 0.32;

    const drawSoftSpot = (x: number, y: number, r: number, alpha: number) => {
      if (alpha <= 0.005 || r <= 1) return;
      const g = bCtx.createRadialGradient(x, y, r * 0.34, x, y, r);
      g.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, alpha)})`);
      g.addColorStop(0.58, `rgba(255, 255, 255, ${Math.min(1, alpha * 0.84)})`);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      bCtx.fillStyle = g;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    };

    for (const bl of blobs) {
      drawSoftSpot(bl.x, bl.y, bl.radius, bl.strength);
    }

    if (ptr.hoverAlpha > 0.008) {
      drawSoftSpot(
        ptr.currX,
        ptr.currY,
        mainRadius * (0.75 + 0.25 * ptr.hoverAlpha),
        ptr.hoverAlpha
      );
    }

    const aCtx = layerA.getContext('2d')!;
    aCtx.globalCompositeOperation = 'source-over';
    aCtx.clearRect(0, 0, w, h);
    aCtx.drawImage(cutout, 0, 0);
    aCtx.globalCompositeOperation = 'destination-out';
    aCtx.drawImage(brush, 0, 0);

    const sCtx = layerB.getContext('2d')!;
    sCtx.globalCompositeOperation = 'source-over';
    sCtx.clearRect(0, 0, w, h);
    sCtx.drawImage(spider, 0, 0);
    sCtx.globalCompositeOperation = 'destination-in';
    sCtx.drawImage(brush, 0, 0);

    dCtx.save();
    dCtx.globalCompositeOperation = 'source-over';
    dCtx.drawImage(layerA, 0, 0);
    dCtx.globalCompositeOperation = 'lighter';
    dCtx.drawImage(layerB, 0, 0);
    dCtx.restore();

    return true;
  }, []);

  const ensureAnimLoop = useCallback(() => {
    if (rafIdRef.current !== 0) return;
    const tick = () => {
      const keepGoing = drawSingleFrame();
      if (keepGoing) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        rafIdRef.current = 0;
      }
    };
    rafIdRef.current = requestAnimationFrame(tick);
  }, [drawSingleFrame]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== 0) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
  }, []);

  // Step 1: Instant fast load (0 MB WASM!) so portrait & Spider-Man tap/hover work in <10ms
  useEffect(() => {
    let cancelled = false;
    setReady(false);

    if (!imageUrl) return;

    (async () => {
      try {
        const img = await loadImageElement(imageUrl);
        if (cancelled) return;

        // Never run 69MB ONNX model on visitor page (usePreciseModel = false)
        let cutout = await removeBackgroundToCanvas(img, compact ? 400 : 620, false);
        if (cancelled) return;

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

        // Fast pure-JS silhouette Spider-Man layer first (zero WASM freeze!)
        const fastSpider = await buildSpiderRevealCanvas(cutout, false);
        if (cancelled) return;

        cutoutRef.current = cutout;
        spiderRef.current = fastSpider;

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
        drawSingleFrame();
      } catch {
        setReady(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [imageUrl, compact, drawSingleFrame]);

  // Step 2: Lazy precision BlazeFace upgrade once scrolled near About Me
  useEffect(() => {
    if (!ready || !inView || !cutoutRef.current) return;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        if (!cutoutRef.current || cancelled) return;
        const preciseSpider = await buildSpiderRevealCanvas(cutoutRef.current, true);
        if (cancelled) return;
        spiderRef.current = preciseSpider;
        drawSingleFrame();
      } catch {
        // Keep fast silhouette alignment if WASM unavailable on low-memory phone
      }
    }, 320);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [ready, inView, drawSingleFrame]);

  const moveSpotlightToClient = (clientX: number, clientY: number, isTouchDrag = false) => {
    const disp = displayCanvasRef.current;
    if (!disp) return;
    const rect = disp.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = ((clientX - rect.left) / rect.width) * disp.width;
    const y = ((clientY - rect.top) / rect.height) * disp.height;

    const ptr = pointerRef.current;
    if (!isTouchDrag) {
      ptr.touchToggled = false;
    }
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
        strength: 0.9,
      });
      if (blobsRef.current.length > 8) {
        blobsRef.current.shift();
      }
    }
    ensureAnimLoop();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    touchDownRef.current = {
      x: e.clientX,
      y: e.clientY,
      type: e.pointerType || 'mouse',
      active: true,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      if (!touchDownRef.current.active) return;
      const dx = e.clientX - touchDownRef.current.x;
      const dy = e.clientY - touchDownRef.current.y;
      // Only move spotlight on horizontal drag; let vertical swipe scroll page cleanly
      if (Math.abs(dx) > Math.abs(dy) * 1.25 && Math.abs(dx) > 10) {
        setTouchHintDismissed(true);
        pointerRef.current.touchToggled = false;
        moveSpotlightToClient(e.clientX, e.clientY, true);
      }
      return;
    }
    moveSpotlightToClient(e.clientX, e.clientY, false);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    touchDownRef.current.active = false;
    if (e.pointerType !== 'touch') {
      pointerRef.current.hovering = false;
      ensureAnimLoop();
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (touchDownRef.current.type !== 'touch') return;
    const disp = displayCanvasRef.current;
    if (!disp) return;

    setTouchHintDismissed(true);
    const ptr = pointerRef.current;
    ptr.touchToggled = !ptr.touchToggled;
    ptr.hovering = ptr.touchToggled;

    if (ptr.touchToggled) {
      const rect = disp.getBoundingClientRect();
      const x = rect.width ? ((e.clientX - rect.left) / rect.width) * disp.width : disp.width * 0.5;
      const y = rect.height
        ? ((e.clientY - rect.top) / rect.height) * disp.height
        : disp.height * 0.36;
      ptr.targetX = x;
      ptr.targetY = y;
      ptr.currX = x;
      ptr.currY = y;
      ptr.initialized = true;
    }
    ensureAnimLoop();
  };

  // True layout sizing for scale (prevents overlapping Hubungi Saya or clipping head/shoulders!)
  const baseWidth = compact ? 190 : 320;
  const targetWidthPx = Math.round(baseWidth * scale);
  const offsetStyle: React.CSSProperties =
    offsetY !== 0 ? { transform: `translateY(${offsetY}%)` } : {};

  return (
    <div
      ref={stageRef}
      className={`spider-portrait-stage ${compact ? 'is-compact' : ''}`}
      style={{ '--portrait-w': `${targetWidthPx}px` } as React.CSSProperties}
      onPointerDown={handlePointerDown}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') {
          moveSpotlightToClient(e.clientX, e.clientY, false);
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => {
        touchDownRef.current.active = false;
        if (e.pointerType === 'touch' && !pointerRef.current.touchToggled) {
          pointerRef.current.hovering = false;
          ensureAnimLoop();
        }
      }}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onClick={handleClick}
    >
      <div className="portrait-back-glow" aria-hidden="true" />

      <canvas
        ref={displayCanvasRef}
        className="spider-portrait-canvas"
        aria-label={alt}
        role="img"
        style={{ display: ready ? 'block' : 'none', ...offsetStyle }}
      />
      {!ready && imageUrl && (
        <img src={imageUrl} alt={alt} className="portrait-fallback-img" style={offsetStyle} />
      )}

      {!compact && !touchHintDismissed && (
        <span className="spider-touch-hint" aria-hidden="true">
          Ketuk foto untuk efek Spider-Man
        </span>
      )}

      <div className="portrait-bottom-fade" aria-hidden="true" />
    </div>
  );
};
