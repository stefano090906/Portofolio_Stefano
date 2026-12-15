/**
 * High-detail photorealistic 3D-shaded Spider-Man mask & suit renderer.
 * Designed with exact anatomical anchor coordinates:
 * - Left & right lens centers sit at y = 0.485 * H, x = (0.5 ± 0.148) * W
 * - Nasal web convergence sits at (0.5 * W, 0.495 * H)
 * so MediaPipe FaceDetector eye coordinates lock 1:1 onto any human face!
 */

let cachedMaskCanvas: HTMLCanvasElement | null = null;
let cachedSpandexPattern: CanvasPattern | null = null;

function getSpandexPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (cachedSpandexPattern) return cachedSpandexPattern;
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 12;
  pCanvas.height = 14;
  const pCtx = pCanvas.getContext('2d');
  if (!pCtx) return null;

  // Subtle honeycomb micro-weave like live-action movie suit fabric
  pCtx.strokeStyle = 'rgba(20, 4, 6, 0.24)';
  pCtx.lineWidth = 1;
  pCtx.beginPath();
  pCtx.moveTo(6, 0);
  pCtx.lineTo(12, 3.5);
  pCtx.lineTo(12, 10.5);
  pCtx.lineTo(6, 14);
  pCtx.lineTo(0, 10.5);
  pCtx.lineTo(0, 3.5);
  pCtx.closePath();
  pCtx.stroke();

  pCtx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  pCtx.fillRect(5, 5, 2, 2);

  cachedSpandexPattern = ctx.createPattern(pCanvas, 'repeat');
  return cachedSpandexPattern;
}

/**
 * Traces the anatomical 3D head + upper-neck silhouette path
 */
export function traceMaskHeadPath(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scale = 1
) {
  const cx = w * 0.5;
  const cy = h * 0.48;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -cy);

  ctx.beginPath();
  // Top cranium crown
  ctx.moveTo(cx, h * 0.045);
  // Right upper cranium -> temple
  ctx.bezierCurveTo(w * 0.77, h * 0.045, w * 0.875, h * 0.21, w * 0.865, h * 0.43);
  // Right temple -> cheekbone -> jaw
  ctx.bezierCurveTo(w * 0.858, h * 0.61, w * 0.79, h * 0.755, w * 0.68, h * 0.855);
  // Right jaw -> neck blend -> chin base
  ctx.bezierCurveTo(w * 0.615, h * 0.915, w * 0.56, h * 0.945, cx, h * 0.95);
  // Left chin -> jaw
  ctx.bezierCurveTo(w * 0.44, h * 0.945, w * 0.385, h * 0.915, w * 0.32, h * 0.855);
  // Left jaw -> cheekbone -> temple
  ctx.bezierCurveTo(w * 0.21, h * 0.755, w * 0.142, h * 0.61, w * 0.135, h * 0.43);
  // Left temple -> upper cranium -> crown
  ctx.bezierCurveTo(w * 0.125, h * 0.21, w * 0.23, h * 0.045, cx, h * 0.045);
  ctx.closePath();
  ctx.restore();
}

export function getSpiderMaskCanvas(): HTMLCanvasElement {
  if (cachedMaskCanvas) return cachedMaskCanvas;

  const w = 560;
  const h = 700;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const cx = w * 0.5;
  const bridgeY = h * 0.492;

  ctx.save();
  traceMaskHeadPath(ctx, w, h);
  ctx.clip();

  // 1. Base 3D Spherical Crimson Spandex Shading
  const baseGrad = ctx.createRadialGradient(
    cx - w * 0.04,
    h * 0.34,
    w * 0.04,
    cx,
    h * 0.48,
    w * 0.52
  );
  baseGrad.addColorStop(0, '#EF3338'); // Bright studio key light on forehead/brow
  baseGrad.addColorStop(0.35, '#CE1B22'); // Rich movie scarlet
  baseGrad.addColorStop(0.7, '#8E1117'); // Deep cheekbone/temple contour
  baseGrad.addColorStop(1, '#3B0609'); // Dark 3D Fresnel rim occlusion
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Secondary chin & under-brow 3D contour shadows
  const jawShadow = ctx.createLinearGradient(0, h * 0.68, 0, h * 0.96);
  jawShadow.addColorStop(0, 'rgba(30, 3, 6, 0)');
  jawShadow.addColorStop(1, 'rgba(18, 2, 4, 0.68)');
  ctx.fillStyle = jawShadow;
  ctx.fillRect(0, h * 0.68, w, h * 0.3);

  // Nose bridge vertical 3D highlight ridge
  const noseHighlight = ctx.createRadialGradient(cx, h * 0.54, 4, cx, h * 0.54, w * 0.12);
  noseHighlight.addColorStop(0, 'rgba(255, 165, 165, 0.34)');
  noseHighlight.addColorStop(1, 'rgba(255, 120, 120, 0)');
  ctx.fillStyle = noseHighlight;
  ctx.fillRect(cx - w * 0.14, h * 0.42, w * 0.28, h * 0.26);

  // 2. Woven Spandex Micro-Texture Overlay
  const pattern = getSpandexPattern(ctx);
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }

  // 3. Raised 3D Glossy Black Architectural Webbing
  const spokeCount = 16;
  const maxR = h * 0.62;
  const spokeAngles: number[] = [];
  for (let i = 0; i < spokeCount; i++) {
    spokeAngles.push((i * Math.PI * 2) / spokeCount - Math.PI / 2);
  }

  const getSpokePoint = (angle: number, radius: number) => {
    // Slight spherical foreshortening toward edges for 3D cranium wrap
    const normR = Math.min(1, radius / maxR);
    const curveBend = Math.sin(angle * 2) * normR * normR * 12;
    return {
      x: cx + Math.cos(angle) * radius * 0.88 + curveBend * 0.35,
      y: bridgeY + Math.sin(angle) * radius * 1.04,
    };
  };

  const drawWebNetwork = (strokeStyle: string, lineWidth: number, offsetY = 0) => {
    ctx.save();
    ctx.translate(0, offsetY);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Radial meridian spokes
    for (const ang of spokeAngles) {
      ctx.beginPath();
      const start = getSpokePoint(ang, 14);
      ctx.moveTo(start.x, start.y);
      for (let step = 1; step <= 8; step++) {
        const pt = getSpokePoint(ang, (maxR * step) / 8);
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Concentric scalloped spider-web rings
    const ringRadii = [44, 86, 134, 186, 242, 304, 370];
    for (const r of ringRadii) {
      ctx.beginPath();
      for (let i = 0; i < spokeCount; i++) {
        const a1 = spokeAngles[i];
        const a2 = spokeAngles[(i + 1) % spokeCount];
        const p1 = getSpokePoint(a1, r);
        const p2 = getSpokePoint(a2, r);

        // Concave inward dip of web strand
        const midAngle =
          i === spokeCount - 1 ? (a1 + (a2 + Math.PI * 2)) * 0.5 : (a1 + a2) * 0.5;
        const ctrl = getSpokePoint(midAngle, r * 0.91);

        if (i === 0) ctx.moveTo(p1.x, p1.y);
        ctx.quadraticCurveTo(ctrl.x, ctrl.y, p2.x, p2.y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  };

  // Web drop shadow -> dark raised cord -> glossy top rim highlight
  drawWebNetwork('rgba(15, 2, 4, 0.65)', 4.2, 2.0);
  drawWebNetwork('#14171F', 2.7, 0);
  drawWebNetwork('rgba(255, 230, 230, 0.22)', 0.95, -0.8);

  // 4. Iconic Expressive Movie Spider-Man Lenses (Symmetrical Left & Right)
  const drawLens = (side: -1 | 1) => {
    ctx.save();
    // Mirror horizontally around cx for side === 1 vs -1
    ctx.translate(cx, bridgeY);
    ctx.scale(side, 1);

    // Outer black mechanical frame path (in local coordinates from nose bridge outward)
    const traceOuterLens = () => {
      ctx.beginPath();
      // Inner nasal corner (sharp fierce brow dip)
      ctx.moveTo(22, 10);
      // Fierce upper brow sweeping up & outward toward temple
      ctx.bezierCurveTo(46, -24, 108, -56, 156, -42);
      // Outer temple corner curving down
      ctx.bezierCurveTo(166, -12, 146, 36, 104, 52);
      // Lower cheekbone curve sweeping back to nasal corner
      ctx.bezierCurveTo(66, 64, 30, 40, 22, 10);
      ctx.closePath();
    };

    // Drop shadow under black lens frame
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    traceOuterLens();
    ctx.fillStyle = '#0B0E14';
    ctx.fill();
    ctx.restore();

    // Subtle metallic rim sheen on black frame
    traceOuterLens();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner White Reflective Mesh Eye Lens
    const traceInnerWhiteLens = () => {
      ctx.beginPath();
      ctx.moveTo(35, 8);
      ctx.bezierCurveTo(54, -15, 104, -39, 141, -29);
      ctx.bezierCurveTo(147, -9, 132, 24, 99, 37);
      ctx.bezierCurveTo(68, 47, 41, 29, 35, 8);
      ctx.closePath();
    };

    ctx.save();
    traceInnerWhiteLens();
    ctx.clip();

    const whiteGrad = ctx.createLinearGradient(35, -38, 142, 46);
    whiteGrad.addColorStop(0, '#FFFFFF');
    whiteGrad.addColorStop(0.55, '#E2E8F0');
    whiteGrad.addColorStop(1, '#94A3B8');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(20, -55, 155, 120);

    // Fine tactical micro-mesh inside white lens
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 20; x < 170; x += 5) {
      ctx.beginPath();
      ctx.moveTo(x, -55);
      ctx.lineTo(x - 18, 65);
      ctx.stroke();
    }

    // Inner ambient shadow along top brow edge of white lens
    traceInnerWhiteLens();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Glossy diagonal studio glass reflection across lens
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(62, -35);
    ctx.lineTo(84, -35);
    ctx.lineTo(58, 45);
    ctx.lineTo(42, 45);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    ctx.restore();
  };

  drawLens(-1);
  drawLens(1);

  // 5. Outer 3D Fresnel Edge Rim Shadow & Soft Studio Rim Light
  ctx.save();
  traceMaskHeadPath(ctx, w, h);
  ctx.strokeStyle = 'rgba(10, 2, 4, 0.55)';
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  cachedMaskCanvas = canvas;
  return canvas;
}

/**
 * Draws the Spider-Man chest emblem + suit red/navy overlay onto a torso region,
 * meant to be composited onto the person's cutout body while preserving real clothing folds.
 */
export function drawSpiderTorsoSuitOverlay(
  ctx: CanvasRenderingContext2D,
  chestX: number,
  neckY: number,
  shoulderWidth: number,
  torsoHeight: number,
  angleRad: number
) {
  ctx.save();
  ctx.translate(chestX, neckY);
  ctx.rotate(angleRad * 0.5);

  // Red chest & shoulder V-panel
  const panelGrad = ctx.createRadialGradient(
    0,
    torsoHeight * 0.25,
    shoulderWidth * 0.05,
    0,
    torsoHeight * 0.3,
    shoulderWidth * 0.62
  );
  panelGrad.addColorStop(0, 'rgba(220, 30, 38, 0.86)');
  panelGrad.addColorStop(0.62, 'rgba(165, 20, 26, 0.82)');
  panelGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');

  ctx.fillStyle = panelGrad;
  ctx.beginPath();
  ctx.moveTo(-shoulderWidth * 0.55, -torsoHeight * 0.06);
  ctx.quadraticCurveTo(0, -torsoHeight * 0.12, shoulderWidth * 0.55, -torsoHeight * 0.06);
  ctx.lineTo(shoulderWidth * 0.34, torsoHeight * 0.88);
  ctx.quadraticCurveTo(0, torsoHeight * 0.98, -shoulderWidth * 0.34, torsoHeight * 0.88);
  ctx.closePath();
  ctx.fill();

  // Subtle torso web lines radiating from chest emblem
  const emblemY = torsoHeight * 0.3;
  ctx.strokeStyle = 'rgba(12, 15, 24, 0.52)';
  ctx.lineWidth = Math.max(1.4, shoulderWidth * 0.006);
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0, emblemY);
    ctx.lineTo(i * shoulderWidth * 0.14, torsoHeight * 0.92);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, emblemY);
    ctx.lineTo(i * shoulderWidth * 0.14, -torsoHeight * 0.08);
    ctx.stroke();
  }
  for (let r = 1; r <= 4; r++) {
    ctx.beginPath();
    ctx.ellipse(
      0,
      emblemY,
      r * shoulderWidth * 0.13,
      r * torsoHeight * 0.14,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
  }

  // Iconic sharp black Spider emblem on chest
  const s = shoulderWidth * 0.13;
  ctx.save();
  ctx.translate(0, emblemY);
  ctx.fillStyle = '#090D16';
  ctx.strokeStyle = '#090D16';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Thorax & Abdomen
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.18, s * 0.14, s * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -s * 0.02);
  ctx.lineTo(s * 0.2, s * 0.24);
  ctx.lineTo(0, s * 0.56);
  ctx.lineTo(-s * 0.2, s * 0.24);
  ctx.closePath();
  ctx.fill();

  // 8 sharp architectural spider legs
  ctx.lineWidth = Math.max(2, s * 0.085);
  const drawLegPair = (ky1: number, kx: number, ky2: number, tx: number, ty: number) => {
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.1, ky1 * s);
      ctx.lineTo(dir * kx * s, ky2 * s);
      ctx.lineTo(dir * tx * s, ty * s);
      ctx.stroke();
    }
  };

  drawLegPair(-0.22, 0.46, -0.52, 0.34, -0.98);
  drawLegPair(-0.14, 0.58, -0.26, 0.52, -0.72);
  drawLegPair(-0.04, 0.58, 0.18, 0.48, 0.68);
  drawLegPair(0.05, 0.44, 0.42, 0.32, 0.98);

  ctx.restore();
  ctx.restore();
}
