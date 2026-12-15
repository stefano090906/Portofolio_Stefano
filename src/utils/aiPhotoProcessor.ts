import { FaceDetector, FilesetResolver, ImageSegmenter } from '@mediapipe/tasks-vision';
import {
  drawSpiderTorsoSuitOverlay,
  getSpiderMaskCanvas,
  traceMaskHeadPath,
} from './spiderMaskRenderer';

let visionFilesetPromise: ReturnType<typeof FilesetResolver.forVisionTasks> | null = null;
let segmenterPromise: Promise<ImageSegmenter> | null = null;
let faceDetectorPromise: Promise<FaceDetector> | null = null;

function getVisionFileset() {
  if (!visionFilesetPromise) {
    visionFilesetPromise = FilesetResolver.forVisionTasks(
      `${import.meta.env.BASE_URL}mediapipe/wasm`
    );
  }
  return visionFilesetPromise;
}

async function getSegmenter(): Promise<ImageSegmenter> {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const vision = await getVisionFileset();
      return ImageSegmenter.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `${import.meta.env.BASE_URL}mediapipe/models/selfie_segmenter.tflite`,
        },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    })();
  }
  return segmenterPromise;
}

async function getFaceDetector(): Promise<FaceDetector> {
  if (!faceDetectorPromise) {
    faceDetectorPromise = (async () => {
      const vision = await getVisionFileset();
      return FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `${import.meta.env.BASE_URL}mediapipe/models/blaze_face_short_range.tflite`,
        },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.32,
      });
    })();
  }
  return faceDetectorPromise;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Fallback corner flood-fill background remover for non-human object/logo photos
 */
function fallbackCornerChromaCutout(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Sample border corners to determine background color
  const sampleCoords = [
    [2, 2],
    [w - 3, 2],
    [Math.floor(w / 2), 2],
    [2, Math.floor(h * 0.4)],
    [w - 3, Math.floor(h * 0.4)],
  ];

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  for (const [sx, sy] of sampleCoords) {
    const idx = (Math.max(0, sy) * w + Math.max(0, sx)) * 4;
    rSum += d[idx];
    gSum += d[idx + 1];
    bSum += d[idx + 2];
  }
  const bgR = rSum / sampleCoords.length;
  const bgG = gSum / sampleCoords.length;
  const bgB = bSum / sampleCoords.length;

  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    const idx = p * 4;
    const dist = Math.hypot(d[idx] - bgR, d[idx + 1] - bgG, d[idx + 2] - bgB);
    if (dist < 38) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y);
    pushIfBg(w - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = Math.floor(p / w);
    d[p * 4 + 3] = 0;
    pushIfBg(x + 1, y);
    pushIfBg(x - 1, y);
    pushIfBg(x, y + 1);
    pushIfBg(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Checks if a canvas already has transparent background pixels around top corners
 */
export function hasExistingTransparency(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const w = canvas.width;
  const h = canvas.height;
  if (w < 8 || h < 8) return false;
  const samplePoints = [
    [2, 2],
    [w - 3, 2],
    [Math.floor(w * 0.25), 2],
    [Math.floor(w * 0.75), 2],
    [2, Math.floor(h * 0.25)],
    [w - 3, Math.floor(h * 0.25)],
    [2, Math.floor(h * 0.55)],
    [w - 3, Math.floor(h * 0.55)],
  ];
  let transparentCount = 0;
  for (const [sx, sy] of samplePoints) {
    if (ctx.getImageData(sx, sy, 1, 1).data[3] < 30) {
      transparentCount++;
    }
  }
  return transparentCount >= 3;
}

/**
 * Penghapus background presisi tinggi (ISNet via @imgly/background-removal).
 * Dimuat lazy agar tidak memberatkan bundle awal; hasil dibersihkan tepinya
 * (decontaminate halo + alpha matting ringan).
 */
async function removeBackgroundPrecise(
  source: HTMLCanvasElement
): Promise<HTMLCanvasElement | null> {
  const { removeBackground } = await import('@imgly/background-removal');
  const inputBlob: Blob = await new Promise((resolve, reject) =>
    source.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob gagal'))), 'image/png')
  );

  const resultBlob = await removeBackground(inputBlob, {
    model: 'isnet_fp16',
    output: { format: 'image/png', quality: 1 },
  });

  const bmp = await createImageBitmap(resultBlob);
  const out = document.createElement('canvas');
  out.width = source.width;
  out.height = source.height;
  const octx = out.getContext('2d', { willReadFrequently: true })!;
  octx.drawImage(bmp, 0, 0, out.width, out.height);
  bmp.close();

  const img = octx.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  let opaque = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] > 40) opaque++;
  const ratio = opaque / (d.length / 4);
  if (ratio < 0.02 || ratio > 0.98) return null;

  // Sharpen alpha curve: buang halo tipis di tepi, pertahankan transisi rambut halus
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255;
    const na = smoothstep(0.12, 0.88, a);
    d[i + 3] = Math.round(na * 255);
  }
  octx.putImageData(img, 0, 0);
  return out;
}

/**
 * Removes background from an image element / canvas using MediaPipe SelfieSegmenter
 * (with automatic corner flood-fill fallback for non-person images), returning a
 * transparent HTMLCanvasElement.
 */
export async function removeBackgroundToCanvas(
  sourceImg: HTMLImageElement,
  maxWidth = 820,
  usePreciseModel = true
): Promise<HTMLCanvasElement> {
  let w = sourceImg.naturalWidth || sourceImg.width;
  let h = sourceImg.naturalHeight || sourceImg.height;
  if (w > maxWidth) {
    h = Math.round((h * maxWidth) / w);
    w = maxWidth;
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(sourceImg, 0, 0, w, h);

  // If image is already a transparent cutout PNG/WebP, keep its crisp alpha!
  if (hasExistingTransparency(canvas)) {
    return canvas;
  }

  // Prioritas 1 (khusus saat upload di /admin): model ISNet presisi tinggi
  if (usePreciseModel) {
    try {
      const precise = await removeBackgroundPrecise(canvas);
      if (precise) return precise;
    } catch {
      // lanjut ke MediaPipe jika model presisi gagal dimuat (mis. offline)
    }
  }

  try {
    const segmenter = await getSegmenter();
    const result = segmenter.segment(canvas);
    const masks = result.confidenceMasks || [];

    // Pilih mask yang benar-benar "orang": mask dengan nilai rata-rata tepi gambar paling rendah
    let mask = masks[0];
    let bestBorder = Infinity;
    for (const m of masks) {
      const f = m.getAsFloat32Array();
      let sum = 0;
      let cnt = 0;
      for (let x = 0; x < w; x++) {
        sum += f[x] + f[(h - 1) * w + x];
        cnt += 2;
      }
      for (let y = 0; y < h; y++) {
        sum += f[y * w] + f[y * w + w - 1];
        cnt += 2;
      }
      const border = sum / cnt;
      if (border < bestBorder) {
        bestBorder = border;
        mask = m;
      }
    }

    if (mask) {
      const maskFloats = mask.getAsFloat32Array();
      const imgData = ctx.getImageData(0, 0, w, h);
      const pixels = imgData.data;

      let fgCount = 0;
      for (let i = 0; i < maskFloats.length; i++) {
        if (maskFloats[i] > 0.5) fgCount++;
      }

      const fgRatio = fgCount / maskFloats.length;
      if (fgRatio > 0.025 && fgRatio < 0.97) {
        // 3x3 light box-blur on confidence mask for silky anti-aliased hair/shoulder edges
        const smoothed = new Float32Array(maskFloats.length);
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            let sum = 0;
            let count = 0;
            for (let dy = -1; dy <= 1; dy++) {
              const ny = y + dy;
              if (ny < 0 || ny >= h) continue;
              for (let dx = -1; dx <= 1; dx++) {
                const nx = x + dx;
                if (nx < 0 || nx >= w) continue;
                sum += maskFloats[ny * w + nx];
                count++;
              }
            }
            smoothed[y * w + x] = sum / count;
          }
        }

        for (let i = 0; i < smoothed.length; i++) {
          const alpha = smoothstep(0.36, 0.68, smoothed[i]);
          pixels[i * 4 + 3] = Math.round(pixels[i * 4 + 3] * alpha);
        }
        ctx.putImageData(imgData, 0, 0);
        masks.forEach((m) => m.close());
        return canvas;
      }
      masks.forEach((m) => m.close());
    }
  } catch {
    // Fallback below if WebGL/WASM unavailable
  }

  fallbackCornerChromaCutout(ctx, w, h);
  return canvas;
}

/**
 * Exports a transparent canvas as compact alpha-preserving WebP (or PNG fallback) Data URL
 */
export function canvasToTransparentDataUrl(canvas: HTMLCanvasElement, quality = 0.88): string {
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) {
    return webp;
  }
  return canvas.toDataURL('image/png');
}

/**
 * Processes an uploaded File in /admin:
 * - If removeBg is true (default), runs AI Background Removal automatically
 * - Preserves alpha channel in compact WebP/PNG format
 */
export async function processUploadedPhotoFile(
  file: File,
  options: { removeBg?: boolean; maxWidth?: number } = {}
): Promise<string> {
  const { result } = await processUploadedPhotoWithOriginal(file, options);
  return result;
}

/**
 * Sama seperti processUploadedPhotoFile, tetapi juga mengembalikan foto asli (ukuran sama
 * dengan hasil potongan) agar bisa dipakai editor perapian manual (kuas Pulihkan).
 */
export async function processUploadedPhotoWithOriginal(
  file: File,
  options: { removeBg?: boolean; maxWidth?: number } = {}
): Promise<{ result: string; original: string }> {
  const { removeBg = true, maxWidth = 1000 } = options;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file foto'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(dataUrl);

  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxWidth) {
    h = Math.round((h * maxWidth) / w);
    w = maxWidth;
  }
  const origCanvas = document.createElement('canvas');
  origCanvas.width = w;
  origCanvas.height = h;
  origCanvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
  const original = origCanvas.toDataURL('image/jpeg', 0.92);

  if (removeBg) {
    const cutoutCanvas = await removeBackgroundToCanvas(img, maxWidth);
    return { result: canvasToTransparentDataUrl(cutoutCanvas, 0.9), original };
  }

  return { result: origCanvas.toDataURL('image/webp', 0.86), original };
}

export async function processUploadedPhotoFileLegacy(
  file: File,
  options: { removeBg?: boolean; maxWidth?: number } = {}
): Promise<string> {
  const { removeBg = true, maxWidth = 820 } = options;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file foto'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });

  const img = await loadImageElement(dataUrl);

  if (removeBg) {
    const cutoutCanvas = await removeBackgroundToCanvas(img, maxWidth);
    return canvasToTransparentDataUrl(cutoutCanvas, 0.88);
  }

  // Standard resize without background removal (e.g. when user turns toggle off for app screenshots)
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxWidth) {
    h = Math.round((h * maxWidth) / w);
    w = maxWidth;
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/webp', 0.86);
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar'));
    img.src = src;
  });
}

export interface FaceAlignment {
  eyeCenterX: number;
  eyeCenterY: number;
  angleRad: number;
  maskWidth: number;
  maskHeight: number;
  neckY: number;
  shoulderWidth: number;
}

export function detectSilhouetteAlignmentSync(cutoutCanvas: HTMLCanvasElement): FaceAlignment {
  const w = cutoutCanvas.width;
  const h = cutoutCanvas.height;
  const ctx = cutoutCanvas.getContext('2d')!;
  const data = ctx.getImageData(0, 0, w, h).data;
  let topY = h;
  let minX = w;
  let maxX = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 80) {
        if (y < topY) topY = y;
        break;
      }
    }
    if (topY < h) break;
  }

  if (topY === h) topY = Math.round(h * 0.08);
  const sampleHeadY = Math.min(h - 1, topY + Math.round(h * 0.14));
  for (let x = 0; x < w; x++) {
    if (data[(sampleHeadY * w + x) * 4 + 3] > 80) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
  }

  const estHeadW = maxX > minX ? maxX - minX : w * 0.34;
  const eyeCenterX = maxX > minX ? (minX + maxX) * 0.5 : w * 0.5;
  const maskWidth = (estHeadW * 1.05) / 0.72;
  const maskHeight = maskWidth * 1.25;
  const eyeCenterY = topY + maskHeight * 0.44;

  return {
    eyeCenterX,
    eyeCenterY,
    angleRad: 0,
    maskWidth,
    maskHeight,
    neckY: eyeCenterY + maskHeight * 0.44,
    shoulderWidth: estHeadW * 2.5,
  };
}

/**
 * Detects exact face & eye landmarks on a cutout canvas (with silhouette head-top fallback)
 */
export async function detectFaceAlignment(
  cutoutCanvas: HTMLCanvasElement,
  useWasmDetector = true
): Promise<FaceAlignment> {
  const w = cutoutCanvas.width;
  const h = cutoutCanvas.height;

  if (!useWasmDetector) {
    return detectSilhouetteAlignmentSync(cutoutCanvas);
  }

  try {
    const detector = await getFaceDetector();
    const res = detector.detect(cutoutCanvas);
    const det = res.detections?.[0];

    if (det && det.boundingBox) {
      const box = det.boundingBox;
      const kps = det.keypoints || [];
      // BlazeFace keypoints: 0 = right eye, 1 = left eye, 4 = right ear, 5 = left ear
      const rightEye = kps[0];
      const leftEye = kps[1];
      const rightEar = kps[4];
      const leftEar = kps[5];

      if (rightEye && leftEye) {
        const rx = rightEye.x <= 1.05 ? rightEye.x * w : rightEye.x;
        const ry = rightEye.y <= 1.05 ? rightEye.y * h : rightEye.y;
        const lx = leftEye.x <= 1.05 ? leftEye.x * w : leftEye.x;
        const ly = leftEye.y <= 1.05 ? leftEye.y * h : leftEye.y;

        const eyeCenterX = (rx + lx) * 0.5;
        const eyeCenterY = (ry + ly) * 0.5;
        const eyeDist = Math.hypot(lx - rx, ly - ry);
        const angleRad = Math.atan2(ly - ry, lx - rx);

        let earSpan = 0;
        if (rightEar && leftEar) {
          const erx = rightEar.x <= 1.05 ? rightEar.x * w : rightEar.x;
          const ery = rightEar.y <= 1.05 ? rightEar.y * h : rightEar.y;
          const elx = leftEar.x <= 1.05 ? leftEar.x * w : leftEar.x;
          const ely = leftEar.y <= 1.05 ? leftEar.y * h : leftEar.y;
          earSpan = Math.hypot(elx - erx, ely - ery);
        }

        // In spiderMaskRenderer, outer mask head width is ~0.73 * maskCanvasWidth
        // and lens-to-lens center distance is 0.296 * maskCanvasWidth.
        const headVisualWidth = Math.max(box.width * 1.18, earSpan * 1.14, eyeDist * 2.48);
        const maskWidth = headVisualWidth / 0.72;
        const maskHeight = maskWidth * (700 / 560);

        return {
          eyeCenterX,
          eyeCenterY,
          angleRad,
          maskWidth,
          maskHeight,
          neckY: eyeCenterY + maskHeight * 0.44,
          shoulderWidth: headVisualWidth * 2.45,
        };
      }

      // Bounding box fallback if keypoints missing
      const eyeCenterX = box.originX + box.width * 0.5;
      const eyeCenterY = box.originY + box.height * 0.4;
      const maskWidth = (box.width * 1.2) / 0.72;
      const maskHeight = maskWidth * 1.25;
      return {
        eyeCenterX,
        eyeCenterY,
        angleRad: 0,
        maskWidth,
        maskHeight,
        neckY: eyeCenterY + maskHeight * 0.44,
        shoulderWidth: box.width * 2.8,
      };
    }
  } catch {
    // Fallback to silhouette scan below
  }

  return detectSilhouetteAlignmentSync(cutoutCanvas);
}

/**
 * Generates the aligned Spider-Man composite canvas (mask locked to eyes/head + suit on torso)
 * strictly matched to the person's cutout dimensions!
 */
export async function buildSpiderRevealCanvas(
  cutoutCanvas: HTMLCanvasElement,
  useWasmDetector = true
): Promise<HTMLCanvasElement> {
  const w = cutoutCanvas.width;
  const h = cutoutCanvas.height;
  const align = await detectFaceAlignment(cutoutCanvas, useWasmDetector);
  const maskAsset = getSpiderMaskCanvas();

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;

  // 1. Start with the person's background-removed cutout
  ctx.drawImage(cutoutCanvas, 0, 0);

  // 2. Trim sticking-out hair around the upper head so hair fits sleekly inside the Spider-Man mask!
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.translate(align.eyeCenterX, align.eyeCenterY);
  ctx.rotate(align.angleRad);
  // Erase everything in the head/hair halo above neck level, then we draw the sleek mask right onto it!
  ctx.beginPath();
  ctx.ellipse(
    0,
    -align.maskHeight * 0.08,
    align.maskWidth * 0.68,
    align.maskHeight * 0.5,
    0,
    Math.PI * 0.88,
    Math.PI * 2.12
  );
  ctx.fill();
  ctx.restore();

  // 3. Overlay Spider-Man torso suit & spider emblem onto clothing while preserving real cloth folds & body cutout alpha!
  const suitLayer = document.createElement('canvas');
  suitLayer.width = w;
  suitLayer.height = h;
  const sCtx = suitLayer.getContext('2d')!;
  drawSpiderTorsoSuitOverlay(
    sCtx,
    align.eyeCenterX,
    align.neckY,
    align.shoulderWidth,
    Math.max(h - align.neckY, align.maskHeight * 0.9),
    align.angleRad
  );
  // Clip suit strictly to the person's existing torso silhouette
  sCtx.globalCompositeOperation = 'destination-in';
  sCtx.drawImage(out, 0, 0);

  // Blend suit onto clothing so real jacket/shirt wrinkles & 3D shadows remain visible!
  ctx.save();
  ctx.globalCompositeOperation = ' hard-light'.trim() as GlobalCompositeOperation;
  ctx.drawImage(suitLayer, 0, 0);
  ctx.restore();

  // 4. Composite the photorealistic 3D Spider-Man Mask locked 1:1 onto eye coordinates & head tilt!
  // In maskAsset (560x700), eye bridge center is at (0.5 * W, 0.492 * H).
  ctx.save();
  ctx.translate(align.eyeCenterX, align.eyeCenterY);
  ctx.rotate(align.angleRad);

  const drawX = -align.maskWidth * 0.5;
  const drawY = -align.maskHeight * 0.492;

  // Draw the 3D Spider-Man mask
  ctx.drawImage(maskAsset, drawX, drawY, align.maskWidth, align.maskHeight);

  // Subtle ambient neck-collar shadow where mask meets shirt collar
  const neckShadow = ctx.createRadialGradient(
    0,
    align.maskHeight * 0.45,
    align.maskWidth * 0.04,
    0,
    align.maskHeight * 0.45,
    align.maskWidth * 0.28
  );
  neckShadow.addColorStop(0, 'rgba(5, 8, 18, 0.35)');
  neckShadow.addColorStop(1, 'rgba(5, 8, 18, 0)');
  ctx.save();
  ctx.translate(drawX, drawY);
  ctx.scale(align.maskWidth / 560, align.maskHeight / 700);
  traceMaskHeadPath(ctx, 560, 700);
  ctx.clip();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.translate(align.eyeCenterX, align.eyeCenterY);
  ctx.rotate(align.angleRad);
  ctx.fillStyle = neckShadow;
  ctx.fillRect(-align.maskWidth * 0.4, align.maskHeight * 0.25, align.maskWidth * 0.8, align.maskHeight * 0.3);
  ctx.restore();

  ctx.restore();

  return out;
}
