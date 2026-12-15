import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PortfolioConfig } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { removeBackgroundToCanvas } from '../utils/aiPhotoProcessor';

function createStrapTexture(lanyard: PortfolioConfig['lanyard']): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c101b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 2;
  for (let x = 0; x < canvas.width; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.setLineDash([10, 6]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(canvas.width, 14);
  ctx.moveTo(0, canvas.height - 14);
  ctx.lineTo(canvas.width, canvas.height - 14);
  ctx.stroke();
  ctx.setLineDash([]);

  const drawMark = (offsetX: number) => {
    ctx.save();
    ctx.translate(offsetX, canvas.height / 2);

    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#3B82F6';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((lanyard.strapMonogram || 'SF').slice(0, 3), 0, 1);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(lanyard.strapName || 'Developer', 42, 2);
    ctx.restore();
  };

  drawMark(110);
  drawMark(622);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2.4, 1);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function drawBadgeFrontCanvas(
  canvas: HTMLCanvasElement,
  lanyard: PortfolioConfig['lanyard'],
  avatarSource: HTMLImageElement | HTMLCanvasElement | null
) {
  const w = 800;
  const h = 1120;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#F1F5F9');
  bgGrad.addColorStop(0.65, '#E2E8F0');
  bgGrad.addColorStop(1, '#CBD5E1');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(w / 2 - 58, 26, 116, 20, 10);
  ctx.fill();

  // Top-left tilted role pill
  ctx.save();
  ctx.translate(230, 102);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(-135, -24, 270, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((lanyard.roleBadge || 'FULLSTACK').toUpperCase(), 0, 1);
  ctx.restore();

  // Top-right badge emblem
  ctx.save();
  ctx.translate(w - 115, 102);
  ctx.fillStyle = '#1E3A8A';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((lanyard.strapMonogram || 'SF').slice(0, 3), 0, 1);
  ctx.fillStyle = '#334155';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VERIFIED DEV', 0, 46);
  ctx.restore();

  // Giant bold condensed header
  const headline = (lanyard.roleHeadline || 'DEVELOPER').toUpperCase();
  const headlineFontSize = headline.length > 10 ? Math.max(66, Math.floor(980 / headline.length)) : 104;
  ctx.save();
  ctx.fillStyle = '#0F172A';
  ctx.font = `900 ${headlineFontSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(headline, w / 2, 232);
  ctx.restore();

  const frameX = 68;
  const frameY = 266;
  const frameW = 548;
  const frameH = 620;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 20);
  ctx.clip();

  const portraitBg = ctx.createLinearGradient(frameX, frameY, frameX, frameY + frameH);
  portraitBg.addColorStop(0, '#1E3A8A');
  portraitBg.addColorStop(0.5, '#0F172A');
  portraitBg.addColorStop(1, '#020617');
  ctx.fillStyle = portraitBg;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  const glow = ctx.createRadialGradient(
    frameX + frameW / 2,
    frameY + frameH * 0.42,
    30,
    frameX + frameW / 2,
    frameY + frameH * 0.42,
    300
  );
  glow.addColorStop(0, 'rgba(59, 130, 246, 0.55)');
  glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(frameX, frameY, frameW, frameH);

  if (avatarSource) {
    const srcW =
      avatarSource instanceof HTMLCanvasElement ? avatarSource.width : avatarSource.naturalWidth;
    const srcH =
      avatarSource instanceof HTMLCanvasElement ? avatarSource.height : avatarSource.naturalHeight;
    if (srcW > 0 && srcH > 0) {
      const imgRatio = srcW / srcH;
      const boxRatio = frameW / frameH;
      let drawW = frameW;
      let drawH = frameH;
      let drawX = frameX;
      let drawY = frameY;
      if (imgRatio > boxRatio) {
        drawH = frameH;
        drawW = frameH * imgRatio;
        drawX = frameX - (drawW - frameW) / 2;
      } else {
        drawW = frameW;
        drawH = frameW / imgRatio;
        drawY = frameY - (drawH - frameH) / 2;
      }
      const sc = lanyard.avatarScale ?? 1;
      const oy = ((lanyard.avatarOffsetY ?? 0) / 100) * frameH;
      const sw = drawW * sc;
      const sh = drawH * sc;
      ctx.drawImage(
        avatarSource,
        frameX + frameW / 2 - sw / 2,
        frameY + frameH / 2 - sh / 2 + oy,
        sw,
        sh
      );
    }
  } else {
    ctx.fillStyle = '#3B82F6';
    ctx.beginPath();
    ctx.arc(frameX + frameW / 2, frameY + 230, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(frameX + frameW / 2, frameY + 560, 210, Math.PI, 0);
    ctx.fill();
  }

  const vig = ctx.createLinearGradient(0, frameY + frameH * 0.55, 0, frameY + frameH);
  vig.addColorStop(0, 'rgba(2, 6, 23, 0)');
  vig.addColorStop(1, 'rgba(2, 6, 23, 0.88)');
  ctx.fillStyle = vig;
  ctx.fillRect(frameX, frameY, frameW, frameH);
  ctx.restore();

  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(frameX, frameY, frameW, frameH, 20);
  ctx.stroke();

  // Vertical condensed right-side typography
  const sideText = (lanyard.sideBadge || 'WEB & MOBILE').toUpperCase();
  const sideSize = sideText.length > 13 ? 48 : 62;
  ctx.save();
  ctx.translate(700, 580);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#0F172A';
  ctx.font = `900 ${sideSize}px "Space Grotesk", "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(sideText, 0, 0);
  ctx.restore();

  // Overlapping angled name ribbon
  const fullName = (lanyard.cardFullName || 'DEVELOPER').toUpperCase();
  const nameFontSize = fullName.length > 22 ? 23 : 29;
  ctx.save();
  ctx.translate(345, 818);
  ctx.rotate(-0.045);
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(2, 6, 23, 0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.beginPath();
  ctx.roundRect(-255, -34, 510, 68, 10);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = `800 ${nameFontSize}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fullName, 0, 2);
  ctx.restore();

  // Dark Navy Footer Bar
  const footerY = 936;
  const footerGrad = ctx.createLinearGradient(0, footerY, w, h);
  footerGrad.addColorStop(0, '#091124');
  footerGrad.addColorStop(1, '#172554');
  ctx.fillStyle = footerGrad;
  ctx.fillRect(0, footerY, w, h - footerY);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 52px "Space Grotesk", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText((lanyard.footerLeft || 'PORTFOLIO').toUpperCase(), 56, 1034);

  ctx.fillStyle = '#60A5FA';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(lanyard.footerId || 'ID // 001', w - 56, 1018);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lanyard.footerDomain || 'PORTFOLIO.DEV', w - 56, 1048);
}

function createBadgeBackTexture(lanyard: PortfolioConfig['lanyard']): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const w = 800;
  const h = 1120;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#070D1F');
  bg.addColorStop(1, '#0F172A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  ctx.fillStyle = '#1D4ED8';
  ctx.beginPath();
  ctx.arc(w / 2, 260, 88, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 68px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((lanyard.strapMonogram || 'SF').slice(0, 3), w / 2, 264);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 40px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((lanyard.cardFullName || 'DEVELOPER').toUpperCase(), w / 2, 430);

  ctx.fillStyle = '#60A5FA';
  ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText((lanyard.backSubtitle || 'FULLSTACK DEVELOPER').toUpperCase(), w / 2, 486);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lanyard.backSkillsLine || 'Web & Mobile Engineering', w / 2, 575);

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(140, 770, w - 280, 140, 16);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  for (let x = 175; x < w - 175; x += 14) {
    const barW = (x * 7) % 9 > 4 ? 7 : 3;
    ctx.fillRect(x, 796, barW, 88);
  }

  ctx.fillStyle = '#64748B';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lanyard.backUrl || 'portfolio.dev', w / 2, 985);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface RopeNode {
  pos: THREE.Vector3;
  prev: THREE.Vector3;
}

const SEGMENTS = 18;
const ROPE_LENGTH = 2.55;
const SEG_LEN = ROPE_LENGTH / SEGMENTS;

const PhysicsLanyardScene: React.FC<{
  lanyard: PortfolioConfig['lanyard'];
  onGrabChange: (grabbing: boolean) => void;
}> = ({ lanyard, onGrabChange }) => {
  const { viewport, camera } = useThree();
  const isMobileViewport = viewport.width < 3.9;
  const anchor = useMemo(
    () => new THREE.Vector3(isMobileViewport ? 0 : 0.15, 3.35, 0),
    [isMobileViewport]
  );

  const nodesRef = useRef<RopeNode[]>([]);
  if (nodesRef.current.length === 0) {
    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;
      const p = new THREE.Vector3(
        anchor.x + Math.sin(t * 1.4) * 0.42,
        anchor.y - t * ROPE_LENGTH,
        Math.sin(t * 2.0) * 0.08
      );
      nodesRef.current.push({ pos: p.clone(), prev: p.clone() });
    }
  }

  const cardGroupRef = useRef<THREE.Group | null>(null);
  const draggingRef = useRef(false);
  const pointerDownPosRef = useRef({ x: 0, y: 0, type: 'mouse', moved: false });
  const dragTargetRef = useRef(new THREE.Vector3());
  const dragOffsetRef = useRef(new THREE.Vector3());
  const pointerDownTimeRef = useRef(0);
  const flipAngleTargetRef = useRef(0);
  const flipAngleCurrentRef = useRef(0);
  const spinVelocityRef = useRef(0);
  const cardTiltRef = useRef({ rotZ: -0.1, rotX: 0.04 });

  const strapTexture = useMemo(() => createStrapTexture(lanyard), [lanyard]);
  const backTexture = useMemo(() => createBadgeBackTexture(lanyard), [lanyard]);

  const frontTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    drawBadgeFrontCanvas(canvas, lanyard, null);
    const tex = new THREE.CanvasTexture(canvas);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    if (lanyard.avatarUrl) {
      const img = new Image();
      if (!lanyard.avatarUrl.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = async () => {
        drawBadgeFrontCanvas(canvas, lanyard, img);
        tex.needsUpdate = true;
        try {
          const cutout = await removeBackgroundToCanvas(img, 520, false);
          drawBadgeFrontCanvas(canvas, lanyard, cutout);
          tex.needsUpdate = true;
        } catch {
          // Keep standard image if CORS blocks pixel extraction
        }
      };
      img.src = lanyard.avatarUrl;
    }
    return tex;
  }, [lanyard]);

  const ribbonGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const vertexCount = (SEGMENTS + 1) * 2;
    const positions = new Float32Array(vertexCount * 3);
    const uvs = new Float32Array(vertexCount * 2);
    const indices: number[] = [];

    for (let i = 0; i <= SEGMENTS; i++) {
      const u = i / SEGMENTS;
      uvs[i * 4 + 0] = u;
      uvs[i * 4 + 1] = 0;
      uvs[i * 4 + 2] = u;
      uvs[i * 4 + 3] = 1;
    }

    for (let i = 0; i < SEGMENTS; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    return geo;
  }, []);

  useEffect(() => {
    const endGrab = (allowTapFlip: boolean) => {
      if (draggingRef.current) {
        draggingRef.current = false;
        onGrabChange(false);
        document.body.style.cursor = '';
        const heldMs = performance.now() - pointerDownTimeRef.current;
        if (allowTapFlip && !pointerDownPosRef.current.moved && heldMs < 250) {
          flipAngleTargetRef.current += Math.PI;
          spinVelocityRef.current += 0.14;
        }
      }
    };

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;

      const dx = e.clientX - pointerDownPosRef.current.x;
      const dy = e.clientY - pointerDownPosRef.current.y;
      if (Math.hypot(dx, dy) > 10) {
        pointerDownPosRef.current.moved = true;
      }

      // On touch screens, if the user swipes vertically, release grab immediately so page scrolls natively
      if (
        pointerDownPosRef.current.type === 'touch' &&
        Math.abs(dy) > Math.abs(dx) * 1.15 &&
        Math.abs(dy) > 10
      ) {
        endGrab(false);
        return;
      }

      const canvasEl = document.querySelector('.lanyard-canvas-wrap canvas');
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const vec = new THREE.Vector3(ndcX, ndcY, 0.5);
      vec.unproject(camera);
      const dir = vec.sub(camera.position).normalize();
      const dist = -camera.position.z / dir.z;
      const worldPos = camera.position.clone().add(dir.multiplyScalar(dist));

      dragTargetRef.current.copy(worldPos).add(dragOffsetRef.current);
      dragTargetRef.current.x = THREE.MathUtils.clamp(
        dragTargetRef.current.x,
        -viewport.width * 0.65,
        viewport.width * 0.65
      );
      dragTargetRef.current.y = THREE.MathUtils.clamp(dragTargetRef.current.y, -3.2, 2.9);
      dragTargetRef.current.z = 0.25;
    };

    const handleWindowPointerUp = () => endGrab(true);
    const handleWindowPointerCancel = () => endGrab(false);

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', handleWindowPointerUp);
    window.addEventListener('pointercancel', handleWindowPointerCancel);
    window.addEventListener('blur', handleWindowPointerCancel);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerCancel);
      window.removeEventListener('blur', handleWindowPointerCancel);
    };
  }, [camera, onGrabChange, viewport.width]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.032);
    const nodes = nodesRef.current;
    const gravity = -15.5;
    const damping = 0.986;

    for (let i = 1; i <= SEGMENTS; i++) {
      const n = nodes[i];
      if (draggingRef.current && i === SEGMENTS) {
        n.prev.copy(n.pos);
        n.pos.lerp(dragTargetRef.current, 0.45);
        continue;
      }

      const vx = (n.pos.x - n.prev.x) * damping;
      const vy = (n.pos.y - n.prev.y) * damping;
      const vz = (n.pos.z - n.prev.z) * damping;

      n.prev.copy(n.pos);
      const breeze = Math.sin(state.clock.elapsedTime * 1.35 + i * 0.2) * 0.00055;
      n.pos.x += vx + breeze;
      n.pos.y += vy + gravity * dt * dt;
      n.pos.z += vz * 0.94;
    }

    for (let iter = 0; iter < 14; iter++) {
      nodes[0].pos.copy(anchor);
      if (draggingRef.current) {
        nodes[SEGMENTS].pos.lerp(dragTargetRef.current, 0.35);
      }

      for (let i = 0; i < SEGMENTS; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const diff = b.pos.clone().sub(a.pos);
        const dist = diff.length() || 0.0001;
        const maxSeg = draggingRef.current ? SEG_LEN * 1.12 : SEG_LEN;
        const targetLen = dist > maxSeg ? maxSeg : SEG_LEN;
        const error = (dist - targetLen) / dist;

        if (i === 0) {
          b.pos.sub(diff.multiplyScalar(error));
        } else if (draggingRef.current && i + 1 === SEGMENTS) {
          a.pos.add(diff.multiplyScalar(error * 0.88));
          b.pos.sub(diff.multiplyScalar(error * 0.12));
        } else {
          const half = diff.multiplyScalar(error * 0.5);
          a.pos.add(half);
          b.pos.sub(half);
        }
      }
    }

    const curve = new THREE.CatmullRomCurve3(nodes.map((n) => n.pos));
    const sampled = curve.getPoints(SEGMENTS);
    const posAttr = ribbonGeo.getAttribute('position') as THREE.BufferAttribute;
    const strapHalfWidth = 0.115;
    const camDir = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i <= SEGMENTS; i++) {
      const p = sampled[i];
      const prevP = sampled[Math.max(0, i - 1)];
      const nextP = sampled[Math.min(SEGMENTS, i + 1)];
      const tangent = nextP.clone().sub(prevP).normalize();
      const side = new THREE.Vector3().crossVectors(tangent, camDir).normalize();

      const left = p.clone().addScaledVector(side, strapHalfWidth);
      const right = p.clone().addScaledVector(side, -strapHalfWidth);

      posAttr.setXYZ(i * 2, left.x, left.y, left.z);
      posAttr.setXYZ(i * 2 + 1, right.x, right.y, right.z);
    }
    posAttr.needsUpdate = true;
    ribbonGeo.computeVertexNormals();

    const tip = nodes[SEGMENTS];
    const above = nodes[SEGMENTS - 2];
    const ropeDir = tip.pos.clone().sub(above.pos).normalize();

    if (cardGroupRef.current) {
      cardGroupRef.current.position.copy(tip.pos);

      const targetAngleZ = Math.atan2(ropeDir.x, -ropeDir.y) * 0.72 - 0.08;
      const velX = tip.pos.x - tip.prev.x;
      const velY = tip.pos.y - tip.prev.y;

      cardTiltRef.current.rotZ = THREE.MathUtils.lerp(
        cardTiltRef.current.rotZ,
        targetAngleZ + velX * 1.4,
        0.16
      );
      cardTiltRef.current.rotX = THREE.MathUtils.lerp(
        cardTiltRef.current.rotX,
        THREE.MathUtils.clamp(-velY * 1.6, -0.38, 0.38),
        0.15
      );

      spinVelocityRef.current *= 0.94;
      flipAngleCurrentRef.current = THREE.MathUtils.lerp(
        flipAngleCurrentRef.current,
        flipAngleTargetRef.current,
        0.12
      );
      const idleY = Math.sin(state.clock.elapsedTime * 1.1) * 0.14 + velX * 2.1;

      cardGroupRef.current.rotation.set(
        cardTiltRef.current.rotX,
        flipAngleCurrentRef.current + idleY + spinVelocityRef.current,
        cardTiltRef.current.rotZ
      );
    }
  });

  const handleCardPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    pointerDownTimeRef.current = performance.now();
    pointerDownPosRef.current = {
      x: e.nativeEvent.clientX,
      y: e.nativeEvent.clientY,
      type: e.nativeEvent.pointerType || 'mouse',
      moved: false,
    };
    draggingRef.current = true;
    onGrabChange(true);

    const tipPos = nodesRef.current[SEGMENTS].pos;
    dragOffsetRef.current.copy(tipPos).sub(e.point);
    dragOffsetRef.current.z = 0;
    dragTargetRef.current.copy(tipPos);
  };

  return (
    <group>
      <mesh geometry={ribbonGeo}>
        <meshStandardMaterial
          map={strapTexture}
          side={THREE.DoubleSide}
          roughness={0.72}
          metalness={0.08}
        />
      </mesh>

      <group ref={cardGroupRef}>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.26, 0.11, 0.055]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.22} />
        </mesh>

        <mesh position={[0, -0.12, 0]}>
          <torusGeometry args={[0.065, 0.018, 14, 28]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.18} />
        </mesh>

        <mesh position={[0, -0.21, 0]}>
          <boxGeometry args={[0.13, 0.13, 0.045]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.25} />
        </mesh>

        <group
          position={[0, -1.32, 0]}
          onPointerDown={handleCardPointerDown}
          onPointerOver={() => {
            document.body.style.cursor = draggingRef.current ? 'grabbing' : 'grab';
          }}
          onPointerOut={() => {
            if (!draggingRef.current) document.body.style.cursor = '';
          }}
        >
          <mesh>
            <boxGeometry args={[1.64, 2.26, 0.055]} />
            <meshPhysicalMaterial
              color="#0B1325"
              roughness={0.22}
              metalness={0.35}
              clearcoat={0.9}
              clearcoatRoughness={0.15}
            />
          </mesh>

          <mesh>
            <boxGeometry args={[1.655, 2.275, 0.032]} />
            <meshBasicMaterial color="#2563EB" transparent opacity={0.22} />
          </mesh>

          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[1.54, 2.15]} />
            <meshPhysicalMaterial
              map={frontTexture}
              roughness={0.28}
              metalness={0.04}
              clearcoat={0.65}
              clearcoatRoughness={0.2}
            />
          </mesh>

          <mesh position={[0, 0, -0.03]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.54, 2.15]} />
            <meshPhysicalMaterial
              map={backTexture}
              roughness={0.3}
              metalness={0.08}
              clearcoat={0.6}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

export const Lanyard3D: React.FC = () => {
  const { config } = usePortfolio();
  const [grabbing, setGrabbing] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className={`lanyard-canvas-wrap ${grabbing ? 'is-grabbing' : ''}`}>
      <Canvas
        camera={{ position: [0, 0.15, isMobile ? 5.85 : 5.4], fov: 42 }}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{ alpha: true, antialias: !isMobile, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y' }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[3.5, 5, 5]} intensity={1.7} color="#ffffff" />
        <directionalLight position={[-4, 2, 3]} intensity={0.85} color="#60A5FA" />
        <pointLight position={[0, -2, 3]} intensity={0.6} color="#3B82F6" />
        <PhysicsLanyardScene lanyard={config.lanyard} onGrabChange={setGrabbing} />
      </Canvas>
      <div className="lanyard-hint">
        {isMobile ? 'Geser kiri/kanan kartu • Ketuk untuk balik' : 'Drag to pull • Tap card to flip'}
      </div>
    </div>
  );
};
