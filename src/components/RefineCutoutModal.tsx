import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Paintbrush, RotateCcw, Undo2, X } from 'lucide-react';
import { canvasToTransparentDataUrl, loadImageElement } from '../utils/aiPhotoProcessor';

interface RefineCutoutModalProps {
  originalUrl: string;
  cutoutUrl: string;
  onApply: (dataUrl: string) => void;
  onClose: () => void;
}

type Tool = 'erase' | 'restore';

/**
 * Editor perapian manual ala Canva: kuas "Hapus" membuang sisa background,
 * kuas "Pulihkan" mengembalikan bagian tubuh/rambut yang ikut terhapus AI.
 */
export const RefineCutoutModal: React.FC<RefineCutoutModalProps> = ({
  originalUrl,
  cutoutUrl,
  onApply,
  onClose,
}) => {
  const viewRef = useRef<HTMLCanvasElement | null>(null);
  const origRef = useRef<HTMLCanvasElement | null>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const aiMaskRef = useRef<ImageData | null>(null);
  const undoRef = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);

  const [ready, setReady] = useState(false);
  const [tool, setTool] = useState<Tool>('erase');
  const [brush, setBrush] = useState(34);
  const [hardness, setHardness] = useState(0.7);
  const [previewBg, setPreviewBg] = useState<'checker' | 'dark' | 'light'>('checker');
  const [cursor, setCursor] = useState<{ x: number; y: number; show: boolean }>({
    x: 0,
    y: 0,
    show: false,
  });

  const render = () => {
    const view = viewRef.current;
    const orig = origRef.current;
    const mask = maskRef.current;
    if (!view || !orig || !mask) return;
    const ctx = view.getContext('2d')!;
    ctx.clearRect(0, 0, view.width, view.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(orig, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(mask, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [origImg, cutImg] = await Promise.all([
        loadImageElement(originalUrl),
        loadImageElement(cutoutUrl),
      ]);
      if (cancelled) return;
      const w = cutImg.naturalWidth;
      const h = cutImg.naturalHeight;

      const orig = document.createElement('canvas');
      orig.width = w;
      orig.height = h;
      orig.getContext('2d')!.drawImage(origImg, 0, 0, w, h);

      const mask = document.createElement('canvas');
      mask.width = w;
      mask.height = h;
      const mctx = mask.getContext('2d', { willReadFrequently: true })!;
      mctx.drawImage(cutImg, 0, 0, w, h);

      origRef.current = orig;
      maskRef.current = mask;
      aiMaskRef.current = mctx.getImageData(0, 0, w, h);

      const view = viewRef.current!;
      view.width = w;
      view.height = h;
      setReady(true);
      render();
    })().catch(() => setReady(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [originalUrl, cutoutUrl]);

  const toCanvasPoint = (e: React.PointerEvent) => {
    const view = viewRef.current!;
    const rect = view.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * view.width,
      y: ((e.clientY - rect.top) / rect.height) * view.height,
      scale: view.width / rect.width,
    };
  };

  const stamp = (x: number, y: number, scale: number) => {
    const mask = maskRef.current!;
    const mctx = mask.getContext('2d')!;
    const r = (brush * scale) / 2;
    const inner = Math.max(0.01, r * hardness);
    const g = mctx.createRadialGradient(x, y, inner, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    mctx.globalCompositeOperation = tool === 'erase' ? 'destination-out' : 'source-over';
    mctx.fillStyle = g;
    mctx.beginPath();
    mctx.arc(x, y, r, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'source-over';
  };

  const strokeTo = (x: number, y: number, scale: number) => {
    const last = lastRef.current;
    if (!last) {
      stamp(x, y, scale);
    } else {
      const dist = Math.hypot(x - last.x, y - last.y);
      const step = Math.max(1, (brush * scale) / 6);
      const n = Math.ceil(dist / step);
      for (let i = 1; i <= n; i++) {
        stamp(last.x + ((x - last.x) * i) / n, last.y + ((y - last.y) * i) / n, scale);
      }
    }
    lastRef.current = { x, y };
    render();
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!ready) return;
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
    const mask = maskRef.current!;
    undoRef.current.push(
      mask.getContext('2d')!.getImageData(0, 0, mask.width, mask.height)
    );
    if (undoRef.current.length > 20) undoRef.current.shift();
    drawingRef.current = true;
    lastRef.current = null;
    const p = toCanvasPoint(e);
    strokeTo(p.x, p.y, p.scale);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = viewRef.current!.getBoundingClientRect();
    setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top, show: true });
    if (!drawingRef.current) return;
    const p = toCanvasPoint(e);
    strokeTo(p.x, p.y, p.scale);
  };

  const endStroke = () => {
    drawingRef.current = false;
    lastRef.current = null;
  };

  const undo = () => {
    const snap = undoRef.current.pop();
    if (!snap || !maskRef.current) return;
    maskRef.current.getContext('2d')!.putImageData(snap, 0, 0);
    render();
  };

  const resetToAi = () => {
    if (!aiMaskRef.current || !maskRef.current) return;
    const mctx = maskRef.current.getContext('2d')!;
    undoRef.current.push(mctx.getImageData(0, 0, maskRef.current.width, maskRef.current.height));
    mctx.putImageData(aiMaskRef.current, 0, 0);
    render();
  };

  const apply = () => {
    if (!viewRef.current) return;
    render();
    onApply(canvasToTransparentDataUrl(viewRef.current, 0.92));
  };

  const displayBrush = (() => {
    const view = viewRef.current;
    if (!view) return brush;
    const rect = view.getBoundingClientRect();
    return brush * (rect.width / view.width || 1);
  })();

  return (
    <div className="refine-backdrop" role="dialog" aria-modal="true">
      <div className="refine-box">
        <div className="refine-head">
          <h3>Rapikan Hasil Potongan (Manual)</h3>
          <button type="button" className="adm-btn-icon" onClick={onClose} aria-label="Tutup">
            <X size={16} />
          </button>
        </div>

        <div className="refine-toolbar">
          <button
            type="button"
            className={`adm-btn-ghost ${tool === 'erase' ? 'is-tool-active' : ''}`}
            onClick={() => setTool('erase')}
          >
            <Eraser size={15} />
            <span>Hapus</span>
          </button>
          <button
            type="button"
            className={`adm-btn-ghost ${tool === 'restore' ? 'is-tool-active' : ''}`}
            onClick={() => setTool('restore')}
          >
            <Paintbrush size={15} />
            <span>Pulihkan</span>
          </button>

          <label className="refine-slider">
            <span>Ukuran {brush}px</span>
            <input
              type="range"
              min={6}
              max={140}
              value={brush}
              onChange={(e) => setBrush(Number(e.target.value))}
            />
          </label>
          <label className="refine-slider">
            <span>Ketajaman tepi</span>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={hardness}
              onChange={(e) => setHardness(Number(e.target.value))}
            />
          </label>

          <select
            className="refine-bg-select"
            value={previewBg}
            onChange={(e) => setPreviewBg(e.target.value as 'checker' | 'dark' | 'light')}
          >
            <option value="checker">Latar: Kotak-kotak</option>
            <option value="dark">Latar: Gelap</option>
            <option value="light">Latar: Terang</option>
          </select>

          <button type="button" className="adm-btn-ghost" onClick={undo}>
            <Undo2 size={15} />
            <span>Undo</span>
          </button>
          <button type="button" className="adm-btn-ghost" onClick={resetToAi}>
            <RotateCcw size={15} />
            <span>Reset ke hasil AI</span>
          </button>
        </div>

        <div className={`refine-stage bg-${previewBg}`}>
          {!ready && <div className="refine-loading">Memuat foto...</div>}
          <canvas
            ref={viewRef}
            className="refine-canvas"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
            onPointerLeave={() => {
              endStroke();
              setCursor((c) => ({ ...c, show: false }));
            }}
          />
          {cursor.show && (
            <span
              className="refine-cursor"
              style={{
                width: displayBrush,
                height: displayBrush,
                left: cursor.x,
                top: cursor.y,
                borderColor: tool === 'erase' ? '#f87171' : '#4ade80',
              }}
            />
          )}
        </div>

        <p className="refine-tip">
          Tips: zoom browser (Ctrl +) untuk presisi lebih tinggi. Pakai &quot;Hapus&quot; untuk sisa
          latar, &quot;Pulihkan&quot; untuk rambut/badan yang terpotong.
        </p>

        <div className="refine-actions">
          <button type="button" className="adm-btn-ghost" onClick={onClose}>
            Batal
          </button>
          <button type="button" className="btn-primary-blue btn-compact" onClick={apply}>
            Terapkan Hasil
          </button>
        </div>
      </div>
    </div>
  );
};
