import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Layers,
  RotateCcw,
  Repeat,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  CheckCircle2,
  Info
} from 'lucide-react';
import StepFooter from '../components/layout/StepFooter';
import ModuleDocumentation from '../components/experiment/ModuleDocumentation';

/**
 * Renders an optical light ray in animated dotted form with a directional arrow.
 * Uses a luminous translucent core in the ray's own hue to guarantee vibrant color
 * continuity, overlaid with animated propagating photon pulses.
 */
function drawDottedRay(ctx, x1, y1, x2, y2, color, isPlaying, animTime, isLight, options = {}) {
  const {
    showArrow = true,
    arrowPos = 'tip', // 'tip' | 'mid'
    arrowLen = 13,
    lineWidth = 3.2,
    dash = [5, 7],
    glow = true,
    timeOffset = 0
  } = options;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;

  const angle = Math.atan2(dy, dx);

  ctx.save();

  // 1. Luminous translucent core beam in ray's own color for rich contrast
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = isLight ? 0.35 : 0.45;
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = isLight ? 4 : 8;
  }
  ctx.stroke();

  // 2. Animated bright photon pulses propagating in travel direction
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = isLight ? color : '#FFFFFF';
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = 1.0;
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  const period = dash[0] + dash[1];
  const effectiveTime = (animTime + timeOffset) % 1;
  ctx.lineDashOffset = isPlaying ? -effectiveTime * (period * 2) : 0;
  ctx.stroke();

  ctx.restore();

  // 3. Crisp directional arrowhead
  if (showArrow) {
    const ax = arrowPos === 'mid' ? (x1 + x2) * 0.5 : x2;
    const ay = arrowPos === 'mid' ? (y1 + y2) * 0.5 : y2;
    const arrowAngle = Math.PI / 6.5;

    ctx.save();
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = isLight ? 3 : 7;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(
      ax - arrowLen * Math.cos(angle - arrowAngle),
      ay - arrowLen * Math.sin(angle - arrowAngle)
    );
    ctx.lineTo(
      ax - (arrowLen * 0.55) * Math.cos(angle),
      ay - (arrowLen * 0.55) * Math.sin(angle)
    );
    ctx.lineTo(
      ax - arrowLen * Math.cos(angle + arrowAngle),
      ay - arrowLen * Math.sin(angle + arrowAngle)
    );
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Renders a clean Cartesian square grid on the canvas background.
 * Simple, elegant, high contrast math grid; no busy polar rings or crosshairs.
 */
function drawCanvasGrid(ctx, width, height, isLight, options = {}) {
  const {
    gridSize = 25,
    majorEvery = 4,
    showOrigin = false,
    originX = width / 2,
    originY = height / 2,
  } = options;

  ctx.save();

  // 1. Clean, elegant background fill
  ctx.fillStyle = isLight ? '#FFFFFF' : '#0F172A';
  ctx.fillRect(0, 0, width, height);

  // 2. Minor Grid Lines
  ctx.lineWidth = 0.75;
  ctx.strokeStyle = isLight ? '#F1F5F9' : 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  for (let x = 0; x <= width; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += gridSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // 3. Major Grid Lines
  const majorSize = gridSize * majorEvery;
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = isLight ? '#E2E8F0' : 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  for (let x = 0; x <= width; x += majorSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y <= height; y += majorSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // 4. Coordinate Axes
  if (showOrigin) {
    ctx.strokeStyle = isLight ? '#94A3B8' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(width, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, height);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws a clean, bounded angle arc between ang1 and ang2.
 * Uses parametric sampling along the shortest angular displacement.
 * Guaranteed NEVER to draw a reflex angle (>180°) or full circle.
 */
function drawCleanAngleArc(ctx, cx, cy, radius, ang1, ang2, strokeColor, fillColor, labelText, isLight) {
  let delta = ang2 - ang1;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;

  if (Math.abs(delta) < 0.02) return;

  const steps = 24;
  const pts = [];
  for (let k = 0; k <= steps; k++) {
    const frac = k / steps;
    const a = ang1 + frac * delta;
    pts.push({
      x: cx + radius * Math.cos(a),
      y: cy + radius * Math.sin(a)
    });
  }

  ctx.save();
  // Fill sector wedge
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    pts.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
    ctx.fill();
  }

  // Stroke arc curve
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  // Label badge along bisector
  if (labelText) {
    const midAngle = ang1 + delta * 0.5;
    const labelDist = radius + 20;
    const lx = cx + labelDist * Math.cos(midAngle);
    const ly = cy + labelDist * Math.sin(midAngle);

    ctx.font = 'bold 12px var(--font-mono, monospace)';
    const tm = ctx.measureText(labelText);
    const bw = tm.width + 12;
    const bh = 22;

    ctx.fillStyle = isLight ? '#FFFFFF' : '#1E293B';
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.3;
    ctx.shadowColor = 'rgba(0,0,0,0.12)';
    ctx.shadowBlur = 3;
    ctx.beginPath();
    ctx.roundRect(lx - bw / 2, ly - bh / 2, bw, bh, 4);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = strokeColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, lx, ly + 0.5);
  }

  ctx.restore();
}

/**
 * Draws a solid, crisp, elegant light ray with an arrowhead and label badge.
 */
function drawOpticRay(ctx, fromX, fromY, toX, toY, color, label, isLight, isPlaying, animTime, timeOffset = 0) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();

  // 1. Solid Ray Line
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = 3;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 2. Subtle animated light photon packet
  if (isPlaying) {
    const t = (((animTime + timeOffset) % 1) + 1) % 1;
    const px = fromX + t * dx;
    const py = fromY + t * dy;
    ctx.fillStyle = isLight ? '#FFFFFF' : '#FEF3C7';
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Arrowhead at midpoint (55% along ray)
  const arrowX = fromX + dx * 0.55;
  const arrowY = fromY + dy * 0.55;
  const arrowLen = 13;
  const arrowAngle = 0.42;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(arrowX, arrowY);
  ctx.lineTo(
    arrowX - arrowLen * Math.cos(angle - arrowAngle),
    arrowY - arrowLen * Math.sin(angle - arrowAngle)
  );
  ctx.lineTo(
    arrowX - (arrowLen * 0.6) * Math.cos(angle),
    arrowY - (arrowLen * 0.6) * Math.sin(angle)
  );
  ctx.lineTo(
    arrowX - arrowLen * Math.cos(angle + arrowAngle),
    arrowY - arrowLen * Math.sin(angle + arrowAngle)
  );
  ctx.closePath();
  ctx.fill();

  // 4. Label Badge offset perpendicularly to the ray
  if (label) {
    const perpX = -Math.sin(angle);
    const perpY = Math.cos(angle);
    const labelDist = 20;
    const lx = fromX + dx * 0.35 + perpX * labelDist;
    const ly = fromY + dy * 0.35 + perpY * labelDist;

    ctx.font = 'bold 11px var(--font-mono, monospace)';
    const tm = ctx.measureText(label);
    const bw = tm.width + 12;
    const bh = 20;

    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(15, 23, 42, 0.95)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(lx - bw / 2, ly - bh / 2, bw, bh, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx, ly + 0.5);
  }

  ctx.restore();
}

export default function Step17RayOptics({ onSelectStep }) {
  // Reordered Navigation Tabs:
  // 1. vector      -> "1. Rays as Vectors"
  // 2. rotation    -> "2. Rotation of a Light Ray" (moved before reflection)
  // 3. reflection  -> "3. Plane Mirror Reflection"
  // 4. successive  -> "4. Successive Double Reflection"
  const [activeTab, setActiveTab] = useState('vector');

  // Animation Play/Pause & Reduced-Motion state
  const [isPlaying, setIsPlaying] = useState(true);
  const [animTime, setAnimTime] = useState(0);

  // Theme tracking for canvas renderers
  const [theme, setTheme] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') || 'dark' : 'dark'
  );

  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      setTheme(currentTheme);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const isLight = theme === 'light';

  // Animation loop for optical ray dotted propagation
  useEffect(() => {
    if (!isPlaying) return;
    const prefersReducedMotion = typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animId;
    const animate = () => {
      setAnimTime((t) => (t + 0.012) % 1);
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  // --- TAB 1: RAY AS A VECTOR ---
  const [vecDx, setVecDx] = useState(2);
  const [vecDy, setVecDy] = useState(1);

  // --- TAB 2 (PREVIOUSLY 3): ROTATION OF A LIGHT RAY ---
  const [rotAngle, setRotAngle] = useState(30); // in degrees: -180 to 180
  const [baseDx, setBaseDx] = useState(2);
  const [baseDy, setBaseDy] = useState(1);

  // --- TAB 3 (PREVIOUSLY 2): PLANE MIRROR REFLECTION ---
  // Slider 1: Angle of incidence i (measured from the mirror's normal, 0° to 80°, default 45°)
  const [incAngle, setIncAngle] = useState(45);
  // Slider 2: Angle θ of the mirror with the x-axis (0° to 180°, step 1°, default 0°)
  const [mirrorTheta, setMirrorTheta] = useState(0);
  const [isDoubleReflected, setIsDoubleReflected] = useState(false);
  const [showSingleArc, setShowSingleArc] = useState(false);
  const [openQuestion, setOpenQuestion] = useState(null);

  // --- TAB 4: SUCCESSIVE DOUBLE REFLECTION ---
  // Controls for incident direction vector d_i (directed into corner between mirrors):
  const [retroDix, setRetroDix] = useState(-1.5);
  const [retroDiy, setRetroDiy] = useState(-1.5);
  const [reflectionOrder, setReflectionOrder] = useState('xThenY'); // 'xThenY' | 'yThenX' | 'compare'
  const [mirrorAngle, setMirrorAngle] = useState(90); // Angle α between mirrors: 30° to 120°

  // Canvas Refs
  const vectorCanvasRef = useRef(null);
  const rotationCanvasRef = useRef(null);
  const reflectionCanvasRef = useRef(null);
  const successiveCanvasRef = useRef(null);

  // Helper for slider fill percentage
  const getSliderPct = (val, min, max) => {
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    return `${pct}%`;
  };

  // ----------------------------------------------------------------------
  // CANVAS RENDERER 1: RAY AS A VECTOR
  // ----------------------------------------------------------------------
  useEffect(() => {
    if (activeTab !== 'vector') return;
    const canvas = vectorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    const originX = width / 2;
    const originY = height / 2;
    const scale = Math.min(width, height) / 11;

    // Technical Grid & Axes
    drawCanvasGrid(ctx, width, height, isLight, {
      showOrigin: true,
      originX,
      originY,
      gridSize: 25,
      majorEvery: 4
    });

    ctx.fillStyle = isLight ? 'rgba(51, 65, 85, 0.7)' : 'rgba(255, 255, 255, 0.7)';
    ctx.font = 'bold 11px var(--font-mono, monospace)';
    ctx.fillText('+x', width - 26, originY - 8);
    ctx.fillText('+y', originX + 8, 18);

    const tipX = originX + vecDx * scale;
    const tipY = originY - vecDy * scale;

    // Component projections
    ctx.strokeStyle = isLight ? 'rgba(217, 119, 6, 0.45)' : 'rgba(245, 158, 11, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(tipX, originY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tipX, originY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = isLight ? '#B45309' : '#FBBF24';
    ctx.font = 'bold 11px var(--font-mono, monospace)';
    ctx.fillText(`dx = ${vecDx.toFixed(1)}`, originX + (vecDx * scale) / 2 - 22, originY + (vecDy >= 0 ? 15 : -8));
    ctx.fillText(`dy = ${vecDy.toFixed(1)}`, tipX + (vecDx >= 0 ? 8 : -50), originY - (vecDy * scale) / 2 + 4);

    // Angle Arc
    const angleRad = Math.atan2(vecDy, vecDx);
    ctx.beginPath();
    ctx.arc(originX, originY, 28, 0, -angleRad, vecDy < 0);
    ctx.strokeStyle = isLight ? '#D97706' : '#F59E0B';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Animated Light Ray
    const rayColor = isLight ? '#D97706' : '#F59E0B'; // Vivid Amber
    drawDottedRay(ctx, originX, originY, tipX, tipY, rayColor, isPlaying, animTime, isLight, {
      showArrow: true,
      arrowPos: 'tip',
      arrowLen: 14,
      lineWidth: 3.2
    });

    // Vector d label badge
    ctx.save();
    ctx.font = 'bold 12px var(--font-mono, monospace)';
    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(15, 23, 18, 0.95)';
    ctx.strokeStyle = rayColor;
    ctx.lineWidth = 1;
    const lblX = tipX + (vecDx >= 0 ? 12 : -20);
    const lblY = tipY + (vecDy >= 0 ? -10 : 14);
    ctx.beginPath();
    ctx.roundRect(lblX - 10, lblY - 8, 20, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = rayColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('d', lblX, lblY);
    ctx.restore();

    ctx.fillStyle = rayColor;
    ctx.beginPath();
    ctx.arc(originX, originY, 4, 0, Math.PI * 2);
    ctx.fill();
  }, [activeTab, vecDx, vecDy, animTime, isPlaying, isLight]);

  // ----------------------------------------------------------------------
  // CANVAS RENDERER 2: ROTATION OF A LIGHT RAY (Now Module 2)
  // ----------------------------------------------------------------------
  useEffect(() => {
    if (activeTab !== 'rotation') return;
    const canvas = rotationCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);
    const originX = width / 2;
    const originY = height / 2;
    const scale = Math.min(width, height) / 9.5;

    // Technical Grid (clean Cartesian math grid)
    drawCanvasGrid(ctx, width, height, isLight, {
      originX,
      originY,
      showOrigin: false
    });

    // Polar circles for angular perspective (like previous version)
    ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.12)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    [1, 2, 3, 4].forEach((r) => {
      ctx.beginPath();
      ctx.arc(originX, originY, r * scale, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Coordinate Axes (+x, +y)
    ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.35)' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(originX - 4.2 * scale, originY);
    ctx.lineTo(originX + 4.2 * scale, originY);
    ctx.moveTo(originX, originY - 4.2 * scale);
    ctx.lineTo(originX, originY + 4.2 * scale);
    ctx.stroke();

    ctx.fillStyle = isLight ? 'rgba(51, 65, 85, 0.7)' : 'rgba(255, 255, 255, 0.7)';
    ctx.font = 'bold 11px var(--font-mono, monospace)';
    ctx.fillText('+x', width - 26, originY - 8);
    ctx.fillText('+y', originX + 8, 20);

    // 1. Base Ray (Original d) in cool slate
    const baseTipX = originX + baseDx * scale;
    const baseTipY = originY - baseDy * scale;
    ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.65)' : 'rgba(148, 163, 184, 0.65)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(baseTipX, baseTipY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Rotated Ray d' = R(theta) d in Emerald
    const thetaRad = (rotAngle * Math.PI) / 180;
    const rotDx = Math.cos(thetaRad) * baseDx - Math.sin(thetaRad) * baseDy;
    const rotDy = Math.sin(thetaRad) * baseDx + Math.cos(thetaRad) * baseDy;
    const rotTipX = originX + rotDx * scale;
    const rotTipY = originY - rotDy * scale;

    const baseAngle = Math.atan2(baseDy, baseDx);
    const rotTargetAngle = Math.atan2(rotDy, rotDx);

    if (Math.abs(rotAngle) > 0.5) {
      drawCleanAngleArc(
        ctx,
        originX,
        originY,
        42,
        -baseAngle,
        -rotTargetAngle,
        isLight ? '#697951' : '#A3BD8B',
        isLight ? 'rgba(105, 121, 81, 0.15)' : 'rgba(163, 189, 139, 0.18)',
        `${rotAngle > 0 ? '+' : ''}${rotAngle}°`,
        isLight
      );
    }

    const rotColor = isLight ? '#697951' : '#FFFFFF';
    drawDottedRay(
      ctx,
      originX,
      originY,
      rotTipX,
      rotTipY,
      rotColor,
      isPlaying,
      animTime,
      isLight,
      { showArrow: true, arrowPos: 'tip', arrowLen: 12, lineWidth: 3.2 }
    );

    ctx.fillStyle = rotColor;
    ctx.beginPath();
    ctx.arc(originX, originY, 4, 0, Math.PI * 2);
    ctx.fill();
  }, [activeTab, rotAngle, baseDx, baseDy, animTime, isPlaying, isLight]);

  // ----------------------------------------------------------------------
  // CANVAS RENDERER 3: PLANE MIRROR REFLECTION WITH ROTATING MIRROR LINE
  // Computed strictly via d_r = R(θ) d_i
  // ----------------------------------------------------------------------
  useEffect(() => {
    if (activeTab !== 'reflection') return;
    const canvas = reflectionCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Pivot reflection point in canvas coordinates
    const originX = width / 2;
    const originY = height * 0.60;

    // 1. Simple, elegant Cartesian math grid in background
    drawCanvasGrid(ctx, width, height, isLight, {
      gridSize: 25,
      majorEvery: 4,
      showOrigin: false,
      originX,
      originY
    });

    // Angles converted to radians
    const thetaRad = (mirrorTheta * Math.PI) / 180;
    const twoTheta = 2 * thetaRad;
    const iRad = (incAngle * Math.PI) / 180;

    // Reflection Matrix R(θ)
    const r11 = Math.abs(Math.cos(twoTheta)) < 1e-10 ? 0 : Math.cos(twoTheta);
    const r12 = Math.abs(Math.sin(twoTheta)) < 1e-10 ? 0 : Math.sin(twoTheta);
    const r21 = r12;
    const r22 = -r11;

    // Tangent unit vector of mirror line: T = [cos θ, sin θ]
    // Normal unit vector: N = [-sin θ, cos θ]
    // Canvas Y-axis is inverted: +y_cartesian corresponds to -y_canvas
    const tCanvasX = Math.cos(thetaRad);
    const tCanvasY = -Math.sin(thetaRad);

    const nCanvasX = -Math.sin(thetaRad);
    const nCanvasY = -Math.cos(thetaRad);

    // 2. Draw Rotating Plane Mirror Line
    const mirrorLength = 195;
    const mStartX = originX - mirrorLength * tCanvasX;
    const mStartY = originY - mirrorLength * tCanvasY;
    const mEndX = originX + mirrorLength * tCanvasX;
    const mEndY = originY + mirrorLength * tCanvasY;

    // Mirror surface line (solid, crisp, elegant slate)
    ctx.save();
    ctx.strokeStyle = isLight ? '#1E293B' : '#F8FAFC';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mStartX, mStartY);
    ctx.lineTo(mEndX, mEndY);
    ctx.stroke();
    ctx.restore();

    // Mirror Hatching (silvered backing marks pointing in -N direction)
    const hatchBackX = -nCanvasX;
    const hatchBackY = -nCanvasY;
    ctx.strokeStyle = isLight ? '#94A3B8' : '#64748B';
    ctx.lineWidth = 1.3;
    for (let s = -mirrorLength + 10; s <= mirrorLength - 10; s += 14) {
      const px = originX + s * tCanvasX;
      const py = originY + s * tCanvasY;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 9 * hatchBackX - 4 * tCanvasX, py + 9 * hatchBackY - 4 * tCanvasY);
      ctx.stroke();
    }

    // Mirror Line Label Badge
    ctx.save();
    const labelX = mEndX + 20 * hatchBackX;
    const labelY = mEndY + 20 * hatchBackY;
    const mirrorLabelText = `Mirror Line (θ = ${mirrorTheta}°)`;
    ctx.font = 'bold 10px var(--font-mono, monospace)';
    const mTextW = ctx.measureText(mirrorLabelText).width;
    ctx.fillStyle = isLight ? '#FFFFFF' : '#1E293B';
    ctx.strokeStyle = isLight ? '#94A3B8' : '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(labelX - mTextW / 2 - 6, labelY - 9, mTextW + 12, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isLight ? '#334155' : '#E2E8F0';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mirrorLabelText, labelX, labelY);
    ctx.restore();

    // 3. Normal Line (perpendicular to mirror, pointing into reflective half-plane)
    const normalLen = 140;
    const normColor = isLight ? '#475569' : '#94A3B8';
    ctx.save();
    ctx.strokeStyle = normColor;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(originX - 15 * nCanvasX, originY - 15 * nCanvasY);
    ctx.lineTo(originX + normalLen * nCanvasX, originY + normalLen * nCanvasY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Right-angle marker at reflection origin
    const sqSize = 11;
    ctx.strokeStyle = normColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(originX + sqSize * tCanvasX, originY + sqSize * tCanvasY);
    ctx.lineTo(
      originX + sqSize * tCanvasX + sqSize * nCanvasX,
      originY + sqSize * tCanvasY + sqSize * nCanvasY
    );
    ctx.lineTo(originX + sqSize * nCanvasX, originY + sqSize * nCanvasY);
    ctx.stroke();

    // Normal Label Badge
    const normTipX = originX + (normalLen + 15) * nCanvasX;
    const normTipY = originY + (normalLen + 15) * nCanvasY;
    const normText = 'Normal (n̂)';
    ctx.font = 'bold 11px var(--font-mono, monospace)';
    const nTextW = ctx.measureText(normText).width;
    ctx.fillStyle = isLight ? '#FFFFFF' : '#1E293B';
    ctx.strokeStyle = normColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(normTipX - nTextW / 2 - 6, normTipY - 10, nTextW + 12, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = normColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(normText, normTipX, normTipY);
    ctx.restore();

    // 4. Compute Incident Ray Vector d_i and Reflected Ray Vector d_r
    // Measured with angle of incidence i from mirror normal N:
    // d_i = sin(i + θ) x̂ - cos(i + θ) ŷ
    const dix = Math.sin(iRad + thetaRad);
    const diy = -Math.cos(iRad + thetaRad);

    // Reflected ray strictly computed via d_r = R(θ) · d_i
    let drx = r11 * dix + r12 * diy;
    let dry = r21 * dix + r22 * diy;

    if (isDoubleReflected) {
      drx = dix;
      dry = diy;
    }

    const rayDistance = 140;
    // Incident ray source: arrives at (originX, originY) along d_i
    const incSourceX = originX - rayDistance * dix;
    const incSourceY = originY - rayDistance * (-diy);

    // Reflected ray target: leaves (originX, originY) along d_r
    const refTargetX = originX + rayDistance * drx;
    const refTargetY = originY + rayDistance * (-dry);

    // Basic & elegant colors
    const incColor = isLight ? '#EA580C' : '#F97316'; // Vivid Amber / Orange
    const refColor = isDoubleReflected
      ? (isLight ? '#9333EA' : '#C084FC')
      : (isLight ? '#2563EB' : '#38BDF8'); // Royal Blue

    // 5. Draw Angle Arcs between Normal and Rays (Clean, Bounded, Never looping)
    if (incAngle > 2) {
      const normAngleCanvas = Math.atan2(nCanvasY, nCanvasX);
      const incDirAngleCanvas = Math.atan2(incSourceY - originY, incSourceX - originX);
      const refDirAngleCanvas = Math.atan2(refTargetY - originY, refTargetX - originX);

      // 1. Incident Angle Arc (i)
      drawCleanAngleArc(
        ctx,
        originX,
        originY,
        38,
        normAngleCanvas,
        incDirAngleCanvas,
        incColor,
        isLight ? 'rgba(234, 88, 12, 0.15)' : 'rgba(249, 115, 22, 0.18)',
        `i = ${incAngle}°`,
        isLight
      );

      // 2. Reflected Angle Arc (r) - only drawn if not in single-arc mode
      if (!showSingleArc) {
        drawCleanAngleArc(
          ctx,
          originX,
          originY,
          48,
          normAngleCanvas,
          refDirAngleCanvas,
          refColor,
          isLight ? 'rgba(37, 99, 235, 0.15)' : 'rgba(56, 189, 248, 0.18)',
          `r = ${incAngle}°`,
          isLight
        );
      }
    } else {
      // Normal incidence badge (i = 0°)
      ctx.save();
      ctx.fillStyle = isLight ? '#FFFFFF' : '#1E293B';
      ctx.strokeStyle = normColor;
      ctx.lineWidth = 1.2;
      const badgeW = 280;
      const badgeH = 26;
      ctx.beginPath();
      ctx.roundRect(originX - badgeW / 2, originY - 110, badgeW, badgeH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLight ? '#0F172A' : '#F8FAFC';
      ctx.font = 'bold 11px var(--font-sans, sans-serif)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Normal Incidence: i = 0°, r = 0° (d_r = −d_i)', originX, originY - 97);
      ctx.restore();
    }

    // 6. Draw Incident Ray (Source to Origin)
    // Emitter dot
    ctx.save();
    ctx.fillStyle = incColor;
    ctx.beginPath();
    ctx.arc(incSourceX, incSourceY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    drawOpticRay(
      ctx,
      incSourceX,
      incSourceY,
      originX,
      originY,
      incColor,
      'Incident (d_i)',
      isLight,
      isPlaying,
      animTime,
      0
    );

    // 7. Draw Reflected Ray (Origin to Target)
    drawOpticRay(
      ctx,
      originX,
      originY,
      refTargetX,
      refTargetY,
      refColor,
      isDoubleReflected ? 'd_r (R²=I)' : 'Reflected (d_r)',
      isLight,
      isPlaying,
      animTime,
      0.5
    );

    // 8. Pivot reflection point dot
    ctx.save();
    ctx.fillStyle = isLight ? '#1E293B' : '#FFFFFF';
    ctx.beginPath();
    ctx.arc(originX, originY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(originX, originY, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }, [activeTab, incAngle, mirrorTheta, isDoubleReflected, showSingleArc, animTime, isPlaying, isLight]);

  // ----------------------------------------------------------------------
  // CANVAS RENDERER 4: SUCCESSIVE REFLECTIONS (M1 -> M2 or M2 -> M1)
  // Fixes bug: Incident ray d_i clearly visible with arrowhead, distinct color, and label
  // ----------------------------------------------------------------------
  useEffect(() => {
    if (activeTab !== 'successive') return;
    const canvas = successiveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Corner vertex placement
    const cornerX = mirrorAngle > 95 ? width * 0.42 : mirrorAngle < 45 ? width * 0.22 : width * 0.32;
    const cornerY = height * 0.72;
    const arm1Length = Math.min(width, height) * 0.58;
    const arm2Length = Math.min(width, height) * 0.52;
    const alphaRad = (mirrorAngle * Math.PI) / 180;

    // Background Technical Grid
    drawCanvasGrid(ctx, width, height, isLight, {
      originX: cornerX,
      originY: cornerY
    });

    // 1. Draw Mirror 1 (Horizontal along x-axis, θ1 = 0°)
    ctx.strokeStyle = isLight ? '#697951' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cornerX - 30, cornerY);
    ctx.lineTo(cornerX + arm1Length, cornerY);
    ctx.stroke();

    // Hatching under Horizontal Mirror 1
    ctx.strokeStyle = isLight ? 'rgba(41, 47, 37, 0.2)' : 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.2;
    for (let x = cornerX - 20; x <= cornerX + arm1Length - 10; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, cornerY + 1);
      ctx.lineTo(x - 7, cornerY + 10);
      ctx.stroke();
    }
    ctx.fillStyle = isLight ? '#55683E' : '#FFFFFF';
    ctx.font = '11px var(--font-sans, sans-serif)';
    ctx.fillText('Mirror 1 (Rx, 0°)', cornerX + arm1Length - 90, cornerY + 20);

    // 2. Draw Mirror 2 (Inclined at angle α with x-axis)
    const m2EndX = cornerX + arm2Length * Math.cos(alphaRad);
    const m2EndY = cornerY - arm2Length * Math.sin(alphaRad);

    ctx.strokeStyle = isLight ? '#526640' : 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cornerX, cornerY);
    ctx.lineTo(m2EndX, m2EndY);
    ctx.stroke();

    // Hatching behind Mirror 2
    const nOutX = -Math.sin(alphaRad);
    const nOutY = -Math.cos(alphaRad);
    const tX = Math.cos(alphaRad);
    const tY = -Math.sin(alphaRad);
    for (let s = 14; s <= arm2Length - 10; s += 14) {
      const px = cornerX + s * tX;
      const py = cornerY + s * tY;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 9 * nOutX - 4 * tX, py + 9 * nOutY - 4 * tY);
      ctx.stroke();
    }

    ctx.fillStyle = isLight ? '#526640' : '#FFFFFF';
    ctx.font = '11px var(--font-sans, sans-serif)';
    const m2LabelDist = arm2Length * 0.72;
    ctx.fillText(
      mirrorAngle === 90 ? 'Mirror 2 (Ry, 90°)' : `Mirror 2 (Rα, ${mirrorAngle}°)`,
      cornerX + m2LabelDist * tX + 14 * nOutX,
      cornerY + m2LabelDist * tY + 14 * nOutY
    );

    // 3. Corner Angle Arc
    if (mirrorAngle === 90) {
      ctx.strokeStyle = isLight ? 'rgba(41, 47, 37, 0.4)' : 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(cornerX, cornerY - 12, 12, 12);
    } else {
      ctx.strokeStyle = isLight ? 'rgba(105, 121, 81, 0.7)' : 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cornerX, cornerY, 30, 0, -alphaRad, true);
      ctx.stroke();
      ctx.fillStyle = isLight ? '#55683E' : '#FFFFFF';
      ctx.font = 'bold 11px var(--font-mono, monospace)';
      ctx.fillText(
        `α=${mirrorAngle}°`,
        cornerX + 40 * Math.cos(-alphaRad / 2) - 8,
        cornerY + 40 * Math.sin(-alphaRad / 2) + 3
      );
    }

    // Normalized incident ray vector from user controls
    const retroMag = Math.hypot(retroDix, retroDiy) || 1;
    const uDix = retroDix / retroMag;
    const uDiy = retroDiy / retroMag;

    // Distinct, highly visible colors
    const incColor = isLight ? '#D97706' : '#F59E0B'; // Vivid Amber for Incident Ray d_i
    const r1Color = isLight ? '#16A34A' : '#10B981';  // Emerald for intermediate ray d_r1
    const r2Color = isLight ? '#2563EB' : '#38BDF8';  // Bright Blue/Cyan for exit ray d_r2

    const showPathA = reflectionOrder === 'xThenY' || reflectionOrder === 'compare';
    const showPathB = reflectionOrder === 'yThenX' || reflectionOrder === 'compare';

    // PATH A: Mirror 1 -> Mirror 2
    if (showPathA) {
      const s1A = 125;
      const p1A = { x: cornerX + s1A, y: cornerY };

      // Incident ray start point: enters wedge towards p1A
      const inRayLen = 135;
      const pStartA = {
        x: p1A.x - uDix * inRayLen,
        y: p1A.y + uDiy * inRayLen
      };

      // Exact geometric intersection of ray from p1A with Mirror 2
      const sinA = Math.sin(alphaRad);
      const cosA = Math.cos(alphaRad);
      const denomA = uDix + (uDiy * cosA) / sinA;
      let s2A = 120;
      if (Math.abs(denomA) > 1e-4) {
        const tInter = (cornerX - p1A.x) / denomA;
        if (tInter > 10) {
          s2A = Math.max(25, Math.min(arm2Length - 15, -tInter * (uDiy / sinA)));
        }
      }
      const p2A = {
        x: cornerX + s2A * cosA,
        y: cornerY - s2A * sinA
      };

      // Reflected vector after Mirror 2:
      const vr1x = uDix;
      const vr1y = -uDiy;
      const cos2AVal = Math.cos(2 * alphaRad);
      const sin2AVal = Math.sin(2 * alphaRad);
      const vr2x = cos2AVal * vr1x + sin2AVal * vr1y;
      const vr2y = sin2AVal * vr1x - cos2AVal * vr1y;
      const pFinalA = {
        x: p2A.x + vr2x * 125,
        y: p2A.y - vr2y * 125
      };

      // 1. INCIDENT RAY d_i: SOLID GLOWING SHAFT + ANIMATED PULSE + BOLD ARROWHEAD + BADGE
      // Base emitter dot
      ctx.save();
      ctx.fillStyle = incColor;
      ctx.beginPath();
      ctx.arc(pStartA.x, pStartA.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isLight ? '#FFFFFF' : '#0D120E';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Solid glowing beam
      ctx.save();
      ctx.strokeStyle = incColor;
      ctx.lineWidth = 3.6;
      ctx.shadowColor = incColor;
      ctx.shadowBlur = isLight ? 4 : 8;
      ctx.beginPath();
      ctx.moveTo(pStartA.x, pStartA.y);
      ctx.lineTo(p1A.x, p1A.y);
      ctx.stroke();
      ctx.restore();

      // Animated overlay pulses
      ctx.save();
      ctx.strokeStyle = isLight ? '#FFFFFF' : '#FFFBEB';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([4, 8]);
      ctx.lineDashOffset = isPlaying ? -animTime * 24 : 0;
      ctx.beginPath();
      ctx.moveTo(pStartA.x, pStartA.y);
      ctx.lineTo(p1A.x, p1A.y);
      ctx.stroke();
      ctx.restore();

      // Arrowhead on incident ray
      const arrowMidX = pStartA.x + (p1A.x - pStartA.x) * 0.52;
      const arrowMidY = pStartA.y + (p1A.y - pStartA.y) * 0.52;
      const arrowAngleA = Math.atan2(p1A.y - pStartA.y, p1A.x - pStartA.x);
      const arrowLen = 14;
      ctx.save();
      ctx.fillStyle = incColor;
      ctx.shadowColor = incColor;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(arrowMidX, arrowMidY);
      ctx.lineTo(
        arrowMidX - arrowLen * Math.cos(arrowAngleA - Math.PI / 6),
        arrowMidY - arrowLen * Math.sin(arrowAngleA - Math.PI / 6)
      );
      ctx.lineTo(
        arrowMidX - arrowLen * Math.cos(arrowAngleA + Math.PI / 6),
        arrowMidY - arrowLen * Math.sin(arrowAngleA + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Label badge for d_i
      ctx.save();
      ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(15, 20, 16, 0.92)';
      ctx.strokeStyle = incColor;
      ctx.lineWidth = 1.2;
      const badgeX = arrowMidX + 10;
      const badgeY = arrowMidY - 20;
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, 34, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = incColor;
      ctx.font = 'bold 11px var(--font-mono, monospace)';
      ctx.textAlign = 'center';
      ctx.fillText('d_i', badgeX + 17, badgeY + 13);
      ctx.restore();

      // 2. INTERMEDIATE RAY AFTER MIRROR 1 (LABEL "d_r1")
      drawDottedRay(ctx, p1A.x, p1A.y, p2A.x, p2A.y, r1Color, isPlaying, animTime, isLight, {
        showArrow: true,
        arrowPos: 'mid',
        arrowLen: 12,
        lineWidth: 3.0,
        timeOffset: 0.33
      });
      ctx.fillStyle = r1Color;
      ctx.font = 'bold 11px var(--font-mono, monospace)';
      ctx.fillText('d_r1', (p1A.x + p2A.x) / 2 + 8, (p1A.y + p2A.y) / 2 - 6);

      // 3. EXITING RAY AFTER MIRROR 2 (LABEL "d_r2")
      drawDottedRay(ctx, p2A.x, p2A.y, pFinalA.x, pFinalA.y, r2Color, isPlaying, animTime, isLight, {
        showArrow: true,
        arrowPos: 'mid',
        arrowLen: 12,
        lineWidth: 3.0,
        timeOffset: 0.66
      });
      ctx.fillStyle = r2Color;
      ctx.font = 'bold 11px var(--font-mono, monospace)';
      ctx.fillText(mirrorAngle === 90 ? 'd_r2 = −d_i (Exit A)' : `d_r2 (Exit A: +${2 * mirrorAngle}°)`, pFinalA.x + 6, pFinalA.y + 4);

      // Bounce points
      [p1A, p2A].forEach((p) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    // PATH B: Mirror 2 -> Mirror 1
    if (showPathB) {
      const s2B = 125;
      const cosA = Math.cos(alphaRad);
      const sinA = Math.sin(alphaRad);
      const p1B = { x: cornerX + s2B * cosA, y: cornerY - s2B * sinA };

      const bColor = isLight ? '#9333EA' : '#C084FC'; // Purple for Order B
      const inRayLen = 135;
      const pStartB = {
        x: p1B.x - uDix * inRayLen,
        y: p1B.y + uDiy * inRayLen
      };

      // Reflected vector from M2:
      const cos2AVal = Math.cos(2 * alphaRad);
      const sin2AVal = Math.sin(2 * alphaRad);
      const vr1Bx = cos2AVal * uDix + sin2AVal * uDiy;
      const vr1By = sin2AVal * uDix - cos2AVal * uDiy;

      // Intersection with Mirror 1 (y = cornerY)
      let s1B = 125;
      if (Math.abs(vr1By) > 1e-4) {
        const tInter = (p1B.y - cornerY) / vr1By;
        if (tInter > 10) {
          s1B = Math.max(25, Math.min(arm1Length - 15, (p1B.x + tInter * vr1Bx) - cornerX));
        }
      }
      const p2B = { x: cornerX + s1B, y: cornerY };

      // Exit ray after M1:
      const vr2Bx = vr1Bx;
      const vr2By = -vr1By;
      const pFinalB = {
        x: p2B.x + vr2Bx * 125,
        y: p2B.y - vr2By * 125
      };

      // Incident ray into Mirror 2
      drawDottedRay(ctx, pStartB.x, pStartB.y, p1B.x, p1B.y, bColor, isPlaying, animTime, isLight, {
        showArrow: true,
        arrowPos: 'mid',
        arrowLen: 12,
        lineWidth: 3.0,
        timeOffset: 0.16
      });
      ctx.fillStyle = bColor;
      ctx.font = 'bold 11px var(--font-mono, monospace)';
      ctx.fillText('d_i (B)', (pStartB.x + p1B.x) / 2 - 22, (pStartB.y + p1B.y) / 2 - 8);

      // Intermediate segment
      drawDottedRay(ctx, p1B.x, p1B.y, p2B.x, p2B.y, bColor, isPlaying, animTime, isLight, {
        showArrow: true,
        arrowPos: 'mid',
        arrowLen: 12,
        lineWidth: 3.0,
        timeOffset: 0.5
      });

      // Exiting segment
      drawDottedRay(ctx, p2B.x, p2B.y, pFinalB.x, pFinalB.y, bColor, isPlaying, animTime, isLight, {
        showArrow: true,
        arrowPos: 'mid',
        arrowLen: 12,
        lineWidth: 3.0,
        timeOffset: 0.83
      });
      ctx.fillStyle = bColor;
      ctx.font = 'bold 11px var(--font-mono, monospace)';
      ctx.fillText(mirrorAngle === 90 ? 'Exit B (−180°)' : `Exit B (−${2 * mirrorAngle}°)`, pFinalB.x + 6, pFinalB.y + 12);

      [p1B, p2B].forEach((p) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    // Mini Cartesian Compass Inset (showing unit vectors d_i, d_r1, d_r2)
    ctx.save();
    const compassBoxW = 128;
    const compassBoxH = 96;
    const compassBoxX = width - compassBoxW - 12;
    const compassBoxY = 40;
    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(17, 24, 19, 0.92)';
    ctx.strokeStyle = isLight ? 'rgba(105, 121, 81, 0.35)' : 'rgba(139, 168, 113, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(compassBoxX, compassBoxY, compassBoxW, compassBoxH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isLight ? '#55683E' : '#A3BD8B';
    ctx.font = 'bold 10px var(--font-sans, sans-serif)';
    ctx.textAlign = 'center';
    ctx.fillText('Unit Vectors Inset', compassBoxX + compassBoxW / 2, compassBoxY + 13);

    const cX = compassBoxX + compassBoxW / 2;
    const cY = compassBoxY + 54;
    const cR = 28;

    // Dashed coordinate axes
    ctx.strokeStyle = isLight ? 'rgba(41, 47, 37, 0.2)' : 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(cX - cR - 4, cY); ctx.lineTo(cX + cR + 4, cY);
    ctx.moveTo(cX, cY - cR - 4); ctx.lineTo(cX, cY + cR + 4);
    ctx.stroke();
    ctx.setLineDash([]);

    // Unit circle faint
    ctx.strokeStyle = isLight ? 'rgba(105, 121, 81, 0.18)' : 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.arc(cX, cY, cR, 0, Math.PI * 2);
    ctx.stroke();

    // Helper to draw mini vector arrow
    const drawMiniVector = (vx, vy, color, label) => {
      const tipX = cX + vx * cR;
      const tipY = cY - vy * cR;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cX, cY);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      const ang = Math.atan2(-vy, vx);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - 6 * Math.cos(ang - 0.45), tipY - 6 * Math.sin(ang - 0.45));
      ctx.lineTo(tipX - 6 * Math.cos(ang + 0.45), tipY - 6 * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = color;
      ctx.font = 'bold 9px var(--font-mono, monospace)';
      ctx.textAlign = 'center';
      ctx.fillText(label, tipX + (vx >= 0 ? 9 : -9), tipY + (vy >= 0 ? -4 : 9));
    };

    // d_i (Amber)
    drawMiniVector(uDix, uDiy, incColor, 'd_i');
    // d_r1 (Green: Rx d_i)
    drawMiniVector(uDix, -uDiy, r1Color, 'd_r1');
    // d_r2 (Cyan: Rα d_r1)
    const cos2AC = Math.cos(2 * alphaRad);
    const sin2AC = Math.sin(2 * alphaRad);
    const outAxC = cos2AC * uDix + sin2AC * (-uDiy);
    const outAyC = sin2AC * uDix - cos2AC * (-uDiy);
    drawMiniVector(outAxC, outAyC, r2Color, 'd_r2');

    ctx.restore();

    // Top Canvas Diagnostic Badge
    ctx.save();
    ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(13, 18, 14, 0.92)';
    ctx.strokeStyle = mirrorAngle === 90
      ? isLight ? 'rgba(105, 121, 81, 0.4)' : 'rgba(139, 168, 113, 0.4)'
      : isLight ? 'rgba(225, 29, 72, 0.35)' : 'rgba(244, 63, 94, 0.35)';
    ctx.lineWidth = 1;
    const topBadgeW = 380;
    const topBadgeH = 26;
    ctx.beginPath();
    ctx.roundRect(width / 2 - topBadgeW / 2, 10, topBadgeW, topBadgeH, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 11px var(--font-sans, sans-serif)';
    ctx.textAlign = 'center';
    if (mirrorAngle === 90) {
      ctx.fillStyle = isLight ? '#55683E' : '#A3BD8B';
      ctx.fillText('α = 90°: Commutative! Rx·Ry = Ry·Rx = −I (Retroreflection: d_r2 = −d_i)', width / 2, 27);
    } else {
      ctx.fillStyle = isLight ? '#BE123C' : '#FDA4AF';
      ctx.fillText(`α = ${mirrorAngle}°: Non-Commutative! Rα·Rx ≠ Rx·Rα (Exits diverge by ${Math.abs(4 * mirrorAngle) % 360}°)`, width / 2, 27);
    }
    ctx.restore();
  }, [activeTab, retroDix, retroDiy, reflectionOrder, mirrorAngle, animTime, isPlaying, isLight]);

  // Derived metrics for Tab 1
  const vecAngleDeg = (Math.atan2(vecDy, vecDx) * (180 / Math.PI)).toFixed(1);
  const vecMagnitude = Math.hypot(vecDx, vecDy).toFixed(2);

  // Derived metrics for Tab 2 (Rotation)
  const thetaRadVal = (rotAngle * Math.PI) / 180;
  const rawCosT = Math.cos(thetaRadVal);
  const rawSinT = Math.sin(thetaRadVal);
  const cosT = Math.abs(rawCosT) < 1e-10 ? 0 : rawCosT;
  const sinT = Math.abs(rawSinT) < 1e-10 ? 0 : rawSinT;
  const negSinT = Math.abs(sinT) < 1e-10 ? 0 : -sinT;
  const rotDxVal = cosT * baseDx - sinT * baseDy;
  const rotDyVal = sinT * baseDx + cosT * baseDy;

  // Derived metrics for Tab 3 (Plane Mirror Reflection with Live R(θ))
  const mirrorThetaRad = (mirrorTheta * Math.PI) / 180;
  const twoMirrorTheta = 2 * mirrorThetaRad;
  const incAngleRad = (incAngle * Math.PI) / 180;

  const matR11 = Math.abs(Math.cos(twoMirrorTheta)) < 1e-10 ? 0 : parseFloat(Math.cos(twoMirrorTheta).toFixed(3));
  const matR12 = Math.abs(Math.sin(twoMirrorTheta)) < 1e-10 ? 0 : parseFloat(Math.sin(twoMirrorTheta).toFixed(3));
  const matR21 = matR12;
  const matR22 = -matR11;

  // Incident ray vector d_i (measured from mirror normal)
  const calcDix = Math.abs(Math.sin(incAngleRad + mirrorThetaRad)) < 1e-10 ? 0 : parseFloat(Math.sin(incAngleRad + mirrorThetaRad).toFixed(3));
  const calcDiy = Math.abs(Math.cos(incAngleRad + mirrorThetaRad)) < 1e-10 ? 0 : parseFloat((-Math.cos(incAngleRad + mirrorThetaRad)).toFixed(3));

  // Reflected ray vector d_r = R(θ) · d_i
  const calcDrx = parseFloat((matR11 * calcDix + matR12 * calcDiy).toFixed(3));
  const calcDry = parseFloat((matR21 * calcDix + matR22 * calcDiy).toFixed(3));

  // Derived metrics for Tab 4 (Successive Double Reflections with Live Vectors)
  const retroMagVal = Math.hypot(retroDix, retroDiy) || 1;
  const normDixVal = parseFloat((retroDix / retroMagVal).toFixed(3));
  const normDiyVal = parseFloat((retroDiy / retroMagVal).toFixed(3));

  const alphaRadVal = (mirrorAngle * Math.PI) / 180;
  const twoAlphaVal = 2 * alphaRadVal;
  const cos2A = Math.abs(Math.cos(twoAlphaVal)) < 1e-10 ? 0 : parseFloat(Math.cos(twoAlphaVal).toFixed(3));
  const sin2A = Math.abs(Math.sin(twoAlphaVal)) < 1e-10 ? 0 : parseFloat(Math.sin(twoAlphaVal).toFixed(3));

  // Order A: M1 then M2
  const vOutAx = parseFloat((cos2A * normDixVal + sin2A * (-normDiyVal)).toFixed(3));
  const vOutAy = parseFloat((sin2A * normDixVal - cos2A * (-normDiyVal)).toFixed(3));

  // Order B: M2 then M1
  const v1Bx = parseFloat((cos2A * normDixVal + sin2A * normDiyVal).toFixed(3));
  const v1By = parseFloat((sin2A * normDixVal - cos2A * normDiyVal).toFixed(3));
  const vOutBx = v1Bx;
  const vOutBy = -v1By;

  return (
    <div className="math-step-view" style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      {/* HEADER SECTION */}
      <div className="step-header-box" style={{ marginBottom: '1rem', padding: '1rem 1.15rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.3rem' }}>
          <h2 className="step-heading" style={{ margin: 0 }}>
            Ray Optics &amp; Optical Matrices
          </h2>
          <span className="badge-tag-mini" style={{ fontSize: '0.74rem', padding: '0.15rem 0.5rem' }}>
            Linear Transformations in Optics
          </span>
        </div>

        <p className="step-description" style={{ fontSize: '0.80rem', margin: 0 }}>
          Connect linear algebra with geometric optics: represent light rays as 2D spatial vectors,
          rotate beams via <code>R(θ)</code>, formalize specular plane mirror reflection using <code>d_r = R(θ)d_i</code>,
          and analyze successive double reflections (retroreflection: <code>R_y · R_x = R_x · R_y = −I</code>).
        </p>

        {/* CHANGE 1: REORDER MODULES (Rotation appears BEFORE Plane Mirror Reflection) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('vector')}
            className={`sub-chapter-pill ${activeTab === 'vector' ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Compass size={14} />
            <span>1. Rays as Vectors</span>
          </button>

          {/* Module 2: Rotation of a Light Ray (Moved before Plane Mirror Reflection) */}
          <button
            type="button"
            onClick={() => setActiveTab('rotation')}
            className={`sub-chapter-pill ${activeTab === 'rotation' ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <RotateCcw size={14} />
            <span>2. Rotation of a Light Ray</span>
          </button>

          {/* Module 3: Plane Mirror Reflection */}
          <button
            type="button"
            onClick={() => setActiveTab('reflection')}
            className={`sub-chapter-pill ${activeTab === 'reflection' ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Layers size={14} />
            <span>3. Plane Mirror Reflection</span>
          </button>

          {/* Module 4: Successive Double Reflection */}
          <button
            type="button"
            onClick={() => setActiveTab('successive')}
            className={`sub-chapter-pill ${activeTab === 'successive' ? 'active' : ''}`}
            style={{ fontSize: '0.78rem', padding: '0.3rem 0.7rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
          >
            <Repeat size={14} />
            <span>4. Successive Double Reflection</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: LIGHT RAYS AS VECTORS */}
      {/* ========================================================================= */}
      {activeTab === 'vector' && (
        <div className="step17-layout-grid">
          {/* Controls Column */}
          <div className="step17-controls-col">
            <div className="step17-card">
              <div className="step17-card-header">
                <h3 className="step17-card-title">
                  <Compass size={15} style={{ color: 'var(--accent-primary, #697951)' }} />
                  <span>Ray Direction Vector d</span>
                </h3>
                <span className="step17-badge">
                  d = [{vecDx.toFixed(1)}, {vecDy.toFixed(1)}]^T
                </span>
              </div>

              <p className="step17-desc">
                A light ray in the xy-plane is represented by its direction vector d:
                horizontal step dx and vertical step dy.
              </p>

              {/* Sliders */}
              <div className="step17-params-box">
                {/* dx */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Horizontal Component (dx):</span>
                    <span className="step17-slider-val">{vecDx.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-4"
                    max="4"
                    step="0.1"
                    value={vecDx}
                    onChange={(e) => setVecDx(parseFloat(e.target.value))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(vecDx, -4, 4) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>-4.0</span>
                    <span>0.0</span>
                    <span>+4.0</span>
                  </div>
                </div>

                {/* dy */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Vertical Component (dy):</span>
                    <span className="step17-slider-val">{vecDy.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="-4"
                    max="4"
                    step="0.1"
                    value={vecDy}
                    onChange={(e) => setVecDy(parseFloat(e.target.value))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(vecDy, -4, 4) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>-4.0</span>
                    <span>0.0</span>
                    <span>+4.0</span>
                  </div>
                </div>
              </div>

              {/* Direction Presets */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Preset Directions:</span>
                <div className="step17-pill-grid">
                  {[
                    { label: '[2, 1] Example', dx: 2, dy: 1 },
                    { label: '[3, 0] Horizontal', dx: 3, dy: 0 },
                    { label: '[0, 3] Vertical', dx: 0, dy: 3 },
                    { label: '[2, 2] 45°', dx: 2, dy: 2 },
                    { label: '[-2, 1] Left-Up', dx: -2, dy: 1 },
                    { label: '[2, -1] Right-Down', dx: 2, dy: -1 }
                  ].map((p) => {
                    const isActive = Math.abs(vecDx - p.dx) < 0.05 && Math.abs(vecDy - p.dy) < 0.05;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setVecDx(p.dx);
                          setVecDy(p.dy);
                        }}
                        className={`step17-pill-btn ${isActive ? 'active' : ''}`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Vector Mathematical Specifications */}
            <div className="step17-card">
              <div className="step17-card-header">
                <h4 className="step17-card-title">Mathematical Specification</h4>
                <span className="step17-badge">2D Vector</span>
              </div>

              <div className="step17-spec-grid">
                <div className="step17-spec-cell">
                  <span className="step17-spec-lbl">Angle to x-axis</span>
                  <span className="step17-spec-val">{vecAngleDeg}°</span>
                </div>
                <div className="step17-spec-cell">
                  <span className="step17-spec-lbl">Magnitude ‖d‖</span>
                  <span className="step17-spec-val">{vecMagnitude}</span>
                </div>
              </div>

              <div className="step17-formula-box">
                <div>Vector: <span className="step17-formula-accent">d = [{vecDx.toFixed(2)}, {vecDy.toFixed(2)}]^T</span></div>
                <div>Slope: <span className="step17-formula-accent">m = dy/dx = {(vecDy / (vecDx || 0.001)).toFixed(2)}</span></div>
              </div>
            </div>
          </div>

          {/* Interactive Canvas Column */}
          <div className="step17-canvas-col">
            <div className="step17-canvas-card">
              <div className="step17-card-header">
                <span className="step17-card-title">Interactive xy-Plane Ray Simulation</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="step17-play-btn"
                    title={isPlaying ? 'Pause ray propagation' : 'Play ray propagation'}
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <span className="step17-badge">Origin (0, 0)</span>
                </div>
              </div>

              <div className="step17-canvas-frame">
                <canvas
                  ref={vectorCanvasRef}
                  width={560}
                  height={400}
                />
              </div>

              <div className="step17-legend-bar">
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#697951' : '#FFFFFF'} strokeWidth="2.4" strokeDasharray="2 3" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#697951' : '#FFFFFF'} />
                  </svg>
                  <span>Light Ray Vector d: [{vecDx.toFixed(1)}, {vecDy.toFixed(1)}]ᵀ</span>
                </div>
                <div className="step17-legend-item">
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '1px 6px',
                      borderRadius: '4px',
                      background: isLight ? 'rgba(105, 121, 81, 0.12)' : 'rgba(255, 255, 255, 0.08)',
                      border: `1px solid ${isLight ? 'rgba(105, 121, 81, 0.25)' : 'rgba(255, 255, 255, 0.18)'}`,
                      fontSize: '0.66rem',
                      fontFamily: 'var(--font-mono, monospace)',
                      color: isLight ? '#55683E' : '#FFFFFF'
                    }}
                  >
                    {isPlaying ? '● ● ● Dotted Propagation' : '❚❚ Paused'}
                  </span>
                </div>
                <div className="step17-legend-item">
                  <svg width="18" height="10" viewBox="0 0 18 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="17" y2="5" stroke={isLight ? '#55683E' : 'rgba(255, 255, 255, 0.45)'} strokeWidth="1.6" strokeDasharray="3 3" />
                  </svg>
                  <span>Cartesian Projections (dx, dy)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: ROTATION OF A LIGHT RAY (Now rendered BEFORE reflection)       */}
      {/* ========================================================================= */}
      {activeTab === 'rotation' && (
        <div className="step17-layout-grid">
          {/* Controls Column */}
          <div className="step17-controls-col">
            <div className="step17-card">
              <div className="step17-card-header">
                <h3 className="step17-card-title">
                  <RotateCcw size={15} style={{ color: 'var(--accent-primary, #697951)' }} />
                  <span>Rotation Matrix R(θ)</span>
                </h3>
                <span className="step17-badge">
                  θ = {rotAngle}°
                </span>
              </div>

              <p className="step17-desc">
                Rotate the ray direction by angle θ: d' = R(θ)d, where
                R(θ) = [cosθ, −sinθ; sinθ, cosθ].
              </p>

              {/* Rotation Slider (-180° to +180°) */}
              <div className="step17-params-box">
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Rotation Angle (θ):</span>
                    <span className="step17-slider-val">{rotAngle}° ({((rotAngle * Math.PI) / 180).toFixed(2)} rad)</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="1"
                    value={rotAngle}
                    onChange={(e) => setRotAngle(parseInt(e.target.value, 10))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(rotAngle, -180, 180) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>-180°</span>
                    <span>-90°</span>
                    <span>0°</span>
                    <span>+90°</span>
                    <span>+180°</span>
                  </div>
                </div>
              </div>

              {/* Quick Angle Presets */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Angle Presets:</span>
                <div className="step17-pill-grid">
                  {[0, 30, 45, 60, 90, 180, -45, -90].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setRotAngle(deg)}
                      className={`step17-pill-btn ${rotAngle === deg ? 'active' : ''}`}
                    >
                      {deg > 0 ? `+${deg}°` : `${deg}°`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Initial Vector Presets */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Initial Ray Vector Presets:</span>
                <div className="step17-pill-grid">
                  {[
                    { label: '[2, 1] Example', dx: 2, dy: 1 },
                    { label: '[3, 0] Horizontal', dx: 3, dy: 0 },
                    { label: '[0, 3] Vertical', dx: 0, dy: 3 },
                    { label: '[2, 2] 45°', dx: 2, dy: 2 }
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setBaseDx(p.dx);
                        setBaseDy(p.dy);
                      }}
                      className={`step17-pill-btn ${baseDx === p.dx && baseDy === p.dy ? 'active' : ''}`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2x2 Matrix Display */}
              <div className="step17-formula-box">
                <span style={{ fontSize: '0.70rem', color: 'var(--text-muted)' }}>Evaluated 2×2 Rotation Matrix:</span>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>R({rotAngle}°) =</span>
                  <div style={{ display: 'inline-flex', flexDirection: 'column', padding: '0.35rem 0.65rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', gap: '0.15rem' }}>
                    <div style={{ display: 'flex', gap: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.15rem' }}>
                      <span className="step17-formula-accent">{cosT.toFixed(3)}</span>
                      <span className="step17-formula-accent">{negSinT.toFixed(3)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.85rem', paddingTop: '0.15rem' }}>
                      <span className="step17-formula-accent">{sinT.toFixed(3)}</span>
                      <span className="step17-formula-accent">{cosT.toFixed(3)}</span>
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'center', paddingTop: '0.2rem', borderTop: '1px solid var(--border-color)' }}>
                  Original: [{baseDx}, {baseDy}]^T &nbsp;→&nbsp; <strong className="step17-formula-accent">Rotated: [{rotDxVal.toFixed(2)}, {rotDyVal.toFixed(2)}]^T</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Canvas Column */}
          <div className="step17-canvas-col">
            <div className="step17-canvas-card">
              <div className="step17-card-header">
                <span className="step17-card-title">Angular Ray Rotation Visualizer</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="step17-play-btn"
                    title={isPlaying ? 'Pause ray propagation' : 'Play ray propagation'}
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <span className="step17-badge">R(θ) Transformation</span>
                </div>
              </div>

              <div className="step17-canvas-frame">
                <canvas
                  ref={rotationCanvasRef}
                  width={560}
                  height={400}
                />
              </div>

              <div className="step17-legend-bar">
                <div className="step17-legend-item">
                  <svg width="20" height="10" viewBox="0 0 20 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="19" y2="5" stroke={isLight ? 'rgba(71,85,105,0.65)' : 'rgba(255,255,255,0.45)'} strokeWidth="1.6" strokeDasharray="3 3" />
                  </svg>
                  <span>Initial Ray Vector d: [{baseDx}, {baseDy}]ᵀ</span>
                </div>
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#697951' : '#FFFFFF'} strokeWidth="2.4" strokeDasharray="2 3" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#697951' : '#FFFFFF'} />
                  </svg>
                  <span>Rotated Ray d' = R(θ)d: [{rotDxVal.toFixed(2)}, {rotDyVal.toFixed(2)}]ᵀ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 3: PLANE MIRROR REFLECTION WITH ROTATING MIRROR (CHANGE 2)        */}
      {/* ========================================================================= */}
      {activeTab === 'reflection' && (
        <div className="step17-layout-grid">
          {/* Controls Column */}
          <div className="step17-controls-col">
            <div className="step17-card">
              <div className="step17-card-header">
                <h3 className="step17-card-title">
                  <Layers size={15} style={{ color: 'var(--accent-primary, #697951)' }} />
                  <span>Plane Mirror Reflection</span>
                </h3>
                <span className="step17-badge">
                  Law of Reflection: θ_i = θ_r
                </span>
              </div>

              <p className="step17-desc">
                Rotate the mirror line by angle θ and adjust the angle of incidence i.
                The reflected ray is computed strictly via the linear transformation <strong>d_r = R(θ) d_i</strong>.
              </p>

              {/* Sliders: Change 2a & 2b */}
              <div className="step17-params-box">
                {/* 2a: Angle of Incidence Slider */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Angle of Incidence (i):</span>
                    <span className="step17-slider-val">
                      {incAngle}° {incAngle === 0 ? '(Normal Incidence)' : ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="80"
                    step="1"
                    value={incAngle}
                    onChange={(e) => setIncAngle(parseInt(e.target.value, 10))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(incAngle, 0, 80) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>0° (Normal)</span>
                    <span>20°</span>
                    <span>40°</span>
                    <span>60°</span>
                    <span>80° (Grazing)</span>
                  </div>
                </div>

                {/* 2b: Mirror Angle with x-axis Slider (0° - 180°, default 0°) */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Mirror Angle with x-axis (θ):</span>
                    <span className="step17-slider-val">{mirrorTheta}°</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="180"
                    step="1"
                    value={mirrorTheta}
                    onChange={(e) => setMirrorTheta(parseInt(e.target.value, 10))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(mirrorTheta, 0, 180) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>0° (Horizontal)</span>
                    <span>45°</span>
                    <span>90° (Vertical)</span>
                    <span>135°</span>
                    <span>180°</span>
                  </div>
                </div>
              </div>

              {/* Angle Presets */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Incident Angle Presets:</span>
                <div className="step17-pill-grid">
                  {[0, 30, 45, 60, 75].map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => setIncAngle(deg)}
                      className={`step17-pill-btn ${incAngle === deg ? 'active' : ''}`}
                    >
                      {deg === 0 ? 'Normal: 0°' : `${deg}°`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Mirror Orientation Presets (θ):</span>
                <div className="step17-pill-grid">
                  {[
                    { label: '0° Horizontal', deg: 0 },
                    { label: '30° Tilt', deg: 30 },
                    { label: '45° Diagonal', deg: 45 },
                    { label: '90° Vertical', deg: 90 },
                    { label: '135° Oblique', deg: 135 },
                    { label: '180° Inverted', deg: 180 }
                  ].map((m) => (
                    <button
                      key={m.deg}
                      type="button"
                      onClick={() => setMirrorTheta(m.deg)}
                      className={`step17-pill-btn ${mirrorTheta === m.deg ? 'active' : ''}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* CHANGE 2c: Display the reflection matrix */}
              <div className="step17-formula-box" style={{ marginTop: '0.65rem' }}>
                <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-primary, #697951)' }}>
                  Display the reflection matrix
                </h4>
                <p style={{ margin: '0 0 0.45rem 0', fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                  For a mirror inclined at an angle θ with respect to the x-axis, the corresponding reflection matrix is:
                </p>

                {/* Symbolic Matrix */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', margin: '0.35rem 0', flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 600 }}>R(θ) =</span>
                  <div style={{ display: 'inline-flex', flexDirection: 'column', padding: '0.4rem 0.75rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', gap: '0.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1.2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem', fontFamily: 'var(--font-mono, monospace)', fontSize: '0.75rem' }}>
                      <span className="step17-formula-accent">cos 2θ</span>
                      <span className="step17-formula-accent">sin 2θ</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1.2rem', paddingTop: '0.2rem', fontFamily: 'var(--font-mono, monospace)', fontSize: '0.75rem' }}>
                      <span className="step17-formula-accent">sin 2θ</span>
                      <span className="step17-formula-accent">−cos 2θ</span>
                    </div>
                  </div>

                  <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>=</span>

                  {/* Live Numeric Evaluated Matrix */}
                  <div style={{ display: 'inline-flex', flexDirection: 'column', padding: '0.4rem 0.75rem', borderRadius: '6px', background: 'var(--bg-primary)', border: '1px solid var(--accent-primary, #697951)', gap: '0.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1.1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem', fontFamily: 'var(--font-mono, monospace)', fontSize: '0.75rem', fontWeight: 700 }}>
                      <span className="step17-formula-accent">{matR11.toFixed(3)}</span>
                      <span className="step17-formula-accent">{matR12.toFixed(3)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1.1rem', paddingTop: '0.2rem', fontFamily: 'var(--font-mono, monospace)', fontSize: '0.75rem', fontWeight: 700 }}>
                      <span className="step17-formula-accent">{matR21.toFixed(3)}</span>
                      <span className="step17-formula-accent">{matR22.toFixed(3)}</span>
                    </div>
                  </div>
                </div>

                {/* CHANGE 2d: Display d = R(θ) d and live numeric calculation */}
                <div style={{ marginTop: '0.6rem', paddingTop: '0.45rem', borderTop: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    Mathematical operation responsible for determining the reflected ray:
                  </div>
                  <div style={{ margin: '0.2rem 0 0.35rem 0', fontFamily: 'var(--font-mono, monospace)', fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.79rem' }}>
                    𝑑 = 𝑅(𝜃)𝑑 &nbsp;<span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 400 }}>(where 𝑑 is the incident ray vector)</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', background: 'rgba(0,0,0,0.15)', padding: '0.45rem 0.6rem', borderRadius: '6px', fontFamily: 'var(--font-mono, monospace)', lineHeight: 1.5 }}>
                    <div>
                      [d_rx, d_ry]ᵀ = R({mirrorTheta}°) · [d_ix, d_iy]ᵀ
                    </div>
                    <div style={{ color: 'var(--accent-primary, #697951)', fontWeight: 700, marginTop: '0.15rem' }}>
                      [{calcDrx.toFixed(3)}, {calcDry.toFixed(3)}]ᵀ = [{matR11.toFixed(3)}, {matR12.toFixed(3)}; {matR21.toFixed(3)}, {matR22.toFixed(3)}] · [{calcDix.toFixed(3)}, {calcDiy.toFixed(3)}]ᵀ
                    </div>
                  </div>
                </div>

                {/* CHANGE 2e: Concluding note in bold */}
                <p style={{ margin: '0.65rem 0 0.15rem 0', fontSize: '0.76rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>
                  <strong>This shows that the direction of the reflected ray is governed by both the incident ray direction and the orientation of the mirror plane.</strong>
                </p>
              </div>

              {/* Involution Toggle Button */}
              <button
                type="button"
                onClick={() => setIsDoubleReflected((prev) => !prev)}
                className={`step17-pill-btn ${isDoubleReflected ? 'active' : ''}`}
                style={{ padding: '0.45rem 0.8rem', width: '100%', justifyContent: 'center', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.74rem', marginTop: '0.65rem' }}
              >
                <Repeat size={14} />
                <span>{isDoubleReflected ? 'Double Reflected: R² = I Restores Ray Direction' : 'Test Involution: Apply Reflection Twice (R² = I)'}</span>
              </button>
            </div>

            {/* Questions for Learners Accordion */}
            <div className="step17-card">
              <div className="step17-card-header">
                <h4 className="step17-card-title">
                  <HelpCircle size={14} style={{ color: 'var(--accent-primary, #697951)' }} />
                  <span>Curriculum Questions</span>
                </h4>
              </div>

              {[
                {
                  id: 1,
                  q: '1. What happens when the incident angle is zero (i = 0°)?',
                  a: 'At normal incidence i = 0°, the ray strikes directly along the mirror normal n̂. The reflected ray satisfies d_r = −d_i, retracing its incoming trajectory with a 180° turnaround.'
                },
                {
                  id: 2,
                  q: '2. How does rotating the mirror plane change the reflection matrix?',
                  a: 'As the mirror rotates by angle θ, the reflection axis rotates by θ. In the reflection matrix R(θ), trigonometric terms use 2θ because reflection doubles angular deviation.'
                },
                {
                  id: 3,
                  q: '3. What happens if the reflection matrix is applied twice?',
                  a: 'Since R(θ) is an orthogonal symmetric reflection matrix, R(θ)² = I (the identity matrix). Reflecting a reflected ray restores the initial vector direction (mathematical involution).'
                }
              ].map((item) => (
                <div key={item.id} className="step17-accordion-item">
                  <button
                    type="button"
                    onClick={() => setOpenQuestion(openQuestion === item.id ? null : item.id)}
                    className="step17-accordion-trigger"
                  >
                    <span>{item.q}</span>
                    {openQuestion === item.id ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                  {openQuestion === item.id && (
                    <div className="step17-accordion-body">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Canvas Column */}
          <div className="step17-canvas-col">
            <div className="step17-canvas-card">
              <div className="step17-card-header">
                <span className="step17-card-title">Specular Reflection on Rotatable Mirror Line</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setShowSingleArc((prev) => !prev)}
                    className="step17-play-btn"
                    title={showSingleArc ? "Show both angle arcs (incidence i and reflection r)" : "Show single angle arc (incidence i only)"}
                    style={{ padding: '0.2rem 0.55rem', fontSize: '0.68rem' }}
                  >
                    <span>{showSingleArc ? 'Arc: Single (i)' : 'Arcs: Both (i & r)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="step17-play-btn"
                    title={isPlaying ? 'Pause ray propagation' : 'Play ray propagation'}
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <span className="step17-badge">
                    {isDoubleReflected ? 'Double Reflection (R² = I)' : 'Single Reflection (d_r = R(θ)d_i)'}
                  </span>
                </div>
              </div>

              <div className="step17-canvas-frame">
                <canvas
                  ref={reflectionCanvasRef}
                  width={560}
                  height={400}
                />
              </div>

              <div className="step17-legend-bar">
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#EA580C' : '#F97316'} strokeWidth="2.8" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#EA580C' : '#F97316'} />
                  </svg>
                  <span>Incident Ray d_i: [{calcDix.toFixed(2)}, {calcDiy.toFixed(2)}]ᵀ</span>
                </div>
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="21" y2="5" stroke={isLight ? '#475569' : '#94A3B8'} strokeWidth="2.2" strokeDasharray="3 3" />
                  </svg>
                  <span>Normal (n̂)</span>
                </div>
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#2563EB' : '#38BDF8'} strokeWidth="2.8" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#2563EB' : '#38BDF8'} />
                  </svg>
                  <span>Reflected Ray d_r: [{calcDrx.toFixed(2)}, {calcDry.toFixed(2)}]ᵀ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 4: SUCCESSIVE DOUBLE REFLECTION (CHANGE 3)                        */}
      {/* ========================================================================= */}
      {activeTab === 'successive' && (
        <div className="step17-layout-grid">
          {/* Controls Column */}
          <div className="step17-controls-col">
            <div className="step17-card">
              <div className="step17-card-header">
                <h3 className="step17-card-title">
                  <Repeat size={15} style={{ color: 'var(--accent-primary, #697951)' }} />
                  <span>Successive Double Reflection</span>
                </h3>
                <span className={mirrorAngle === 90 ? 'step17-badge' : 'step17-badge-rose'}>
                  {mirrorAngle === 90 ? 'Rx · Ry = Ry · Rx = −I' : 'Rx · Rα ≠ Rα · Rx'}
                </span>
              </div>

              <p className="step17-desc">
                Adjust the incident direction vector d_i and the angle α between two plane mirrors.
                Observe the incident ray and the intermediate and final reflected vectors update live.
              </p>

              {/* CHANGE 3: CONTROLS TO MODIFY INCIDENT DIRECTION VECTOR d_i */}
              <div className="step17-params-box">
                {/* Incoming Angle θ_in Slider */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Incoming Ray Angle (θ_in):</span>
                    <span className="step17-slider-val">
                      {Math.round(Math.atan2(Math.abs(retroDiy), Math.abs(retroDix)) * (180 / Math.PI))}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="75"
                    step="1"
                    value={Math.round(Math.atan2(Math.abs(retroDiy), Math.abs(retroDix)) * (180 / Math.PI))}
                    onChange={(e) => {
                      const deg = parseFloat(e.target.value);
                      const rad = (deg * Math.PI) / 180;
                      const mag = Math.hypot(retroDix, retroDiy) || 2.12;
                      setRetroDix(-mag * Math.cos(rad));
                      setRetroDiy(-mag * Math.sin(rad));
                    }}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(Math.round(Math.atan2(Math.abs(retroDiy), Math.abs(retroDix)) * (180 / Math.PI)), 15, 75) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>15° (Shallow)</span>
                    <span>45° (Balanced)</span>
                    <span>75° (Steep)</span>
                  </div>
                </div>

                {/* Horizontal component of d_i (directed towards corner -X) */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Incident Ray d_ix:</span>
                    <span className="step17-slider-val">{retroDix.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="-3.0"
                    max="-0.2"
                    step="0.05"
                    value={retroDix}
                    onChange={(e) => setRetroDix(parseFloat(e.target.value))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(retroDix, -3.0, -0.2) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>-3.0 (Left)</span>
                    <span>-1.5</span>
                    <span>-0.2</span>
                  </div>
                </div>

                {/* Vertical component of d_i (directed downward into wedge -Y) */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Incident Ray d_iy:</span>
                    <span className="step17-slider-val">{retroDiy.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="-3.0"
                    max="-0.2"
                    step="0.05"
                    value={retroDiy}
                    onChange={(e) => setRetroDiy(parseFloat(e.target.value))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(retroDiy, -3.0, -0.2) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>-3.0 (Down)</span>
                    <span>-1.5</span>
                    <span>-0.2</span>
                  </div>
                </div>

                {/* Unit Vector Normalized Indicator */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', padding: '0.3rem 0.5rem', background: 'rgba(245, 158, 11, 0.10)', border: '1px solid rgba(245, 158, 11, 0.25)', borderRadius: '5px', fontFamily: 'var(--font-mono, monospace)' }}>
                  <span>Normalized Unit Vector d̂_i:</span>
                  <strong style={{ color: isLight ? '#D97706' : '#F59E0B' }}>
                    [{normDixVal.toFixed(3)}, {normDiyVal.toFixed(3)}]ᵀ
                  </strong>
                </div>

                {/* Mirror Angle α Slider */}
                <div className="step17-slider-row">
                  <div className="step17-slider-header">
                    <span>Angle Between Mirrors (α):</span>
                    <span className="step17-slider-val" style={{ color: mirrorAngle === 90 ? undefined : (isLight ? '#BE123C' : '#FDA4AF') }}>
                      {mirrorAngle}° {mirrorAngle === 90 ? '(Perpendicular: Commutative)' : '(Non-Commutative)'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="120"
                    step="1"
                    value={mirrorAngle}
                    onChange={(e) => setMirrorAngle(parseInt(e.target.value, 10))}
                    className="step17-range-input"
                    style={{ '--slider-pct': getSliderPct(mirrorAngle, 30, 120) }}
                  />
                  <div className="step17-slider-ticks">
                    <span>30°</span>
                    <span>45°</span>
                    <span>60°</span>
                    <span style={{ fontWeight: 700, color: 'var(--accent-primary, #697951)' }}>90° (Retro)</span>
                    <span>120°</span>
                  </div>
                </div>
              </div>

              {/* Quick Incident Direction Presets */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Incident Direction Presets:</span>
                <div className="step17-pill-grid">
                  {[
                    { label: '45° Balanced [-1.5, -1.5]', dx: -1.5, dy: -1.5 },
                    { label: '26° Shallow [-2.0, -1.0]', dx: -2.0, dy: -1.0 },
                    { label: '63° Steep [-1.0, -2.0]', dx: -1.0, dy: -2.0 },
                    { label: '75° Grazing [-0.6, -2.2]', dx: -0.6, dy: -2.2 }
                  ].map((p) => {
                    const isActive = Math.abs(retroDix - p.dx) < 0.1 && Math.abs(retroDiy - p.dy) < 0.1;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setRetroDix(p.dx);
                          setRetroDiy(p.dy);
                        }}
                        className={`step17-pill-btn ${isActive ? 'active' : ''}`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mirror Angle Presets */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Mirror Angle Presets:</span>
                <div className="step17-pill-grid">
                  {[
                    { label: '90° (Retroreflector)', deg: 90 },
                    { label: '60° (Kaleidoscope)', deg: 60 },
                    { label: '45° (Octant)', deg: 45 },
                    { label: '30° (Narrow Wedge)', deg: 30 },
                    { label: '75° (Oblique)', deg: 75 },
                    { label: '120° (Obtuse)', deg: 120 }
                  ].map((p) => (
                    <button
                      key={p.deg}
                      type="button"
                      onClick={() => setMirrorAngle(p.deg)}
                      className={`step17-pill-btn ${mirrorAngle === p.deg ? 'active' : ''}`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Order of Operations Switcher */}
              <div className="step17-presets-wrap">
                <span className="step17-presets-label">Reflection Order:</span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                  <button
                    type="button"
                    onClick={() => setReflectionOrder('xThenY')}
                    className={`step17-pill-btn ${reflectionOrder === 'xThenY' ? 'active' : ''}`}
                    style={{ textAlign: 'center', padding: '0.35rem 0.2rem' }}
                  >
                    1st: M1 (Rx)<br />2nd: M2 (Rα)<br />
                    <span style={{ fontSize: '0.62rem', opacity: 0.85 }}>Rot(+{2 * mirrorAngle}°)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReflectionOrder('yThenX')}
                    className={`step17-pill-btn ${reflectionOrder === 'yThenX' ? 'active' : ''}`}
                    style={{ textAlign: 'center', padding: '0.35rem 0.2rem' }}
                  >
                    1st: M2 (Rα)<br />2nd: M1 (Rx)<br />
                    <span style={{ fontSize: '0.62rem', opacity: 0.85 }}>Rot(−{2 * mirrorAngle}°)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReflectionOrder('compare')}
                    className={`step17-pill-btn ${reflectionOrder === 'compare' ? 'active' : ''}`}
                    style={{ textAlign: 'center', padding: '0.35rem 0.2rem' }}
                  >
                    Compare Both<br />Simultaneously<br />
                    <span style={{ fontSize: '0.62rem', opacity: 0.85 }}>Rx·Rα vs Rα·Rx</span>
                  </button>
                </div>
              </div>

              {/* CHANGE 3: LIVE REFLECTED VECTORS DISPLAY AFTER MIRROR 1 AND MIRROR 2 */}
              <div className="step17-formula-box">
                <h4 style={{ margin: '0 0 0.35rem 0', fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-primary, #697951)' }}>
                  Live Ray Vector Progression
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.72rem', fontFamily: 'var(--font-mono, monospace)' }}>
                  {/* Normalized Incident Vector */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                    <span>Incident Ray d_i (Unit Length):</span>
                    <strong style={{ color: isLight ? '#D97706' : '#F59E0B' }}>
                      [{normDixVal.toFixed(3)}, {normDiyVal.toFixed(3)}]ᵀ
                    </strong>
                  </div>

                  {/* Reflected after Mirror 1 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                    <span>After Mirror 1 (d_r1 = Rx·d_i):</span>
                    <strong style={{ color: isLight ? '#16A34A' : '#10B981' }}>
                      [{normDixVal.toFixed(3)}, {(-normDiyVal).toFixed(3)}]ᵀ
                    </strong>
                  </div>

                  {/* Reflected after Mirror 2 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0.4rem', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
                    <span>After Mirror 2 (d_r2 = Rα·d_r1):</span>
                    <strong style={{ color: isLight ? '#2563EB' : '#38BDF8' }}>
                      [{vOutAx.toFixed(3)}, {vOutAy.toFixed(3)}]ᵀ
                    </strong>
                  </div>
                </div>

                {/* Commutative & Retroreflection Status */}
                {mirrorAngle === 90 ? (
                  <div style={{ fontSize: '0.70rem', padding: '0.35rem 0.5rem', borderRadius: '6px', background: 'rgba(105, 121, 81, 0.12)', border: '1px solid rgba(105, 121, 81, 0.25)', marginTop: '0.4rem' }}>
                    <strong style={{ color: 'var(--accent-primary, #697951)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.1rem' }}>
                      <CheckCircle2 size={12} /> Retroreflection: d_r2 = −d_i
                    </strong>
                    At α = 90°, the composite matrix is Rx·Ry = Ry·Rx = −I. The emerging beam is exactly antiparallel: [{vOutAx.toFixed(3)}, {vOutAy.toFixed(3)}]ᵀ = −[{normDixVal.toFixed(3)}, {normDiyVal.toFixed(3)}]ᵀ.
                  </div>
                ) : (
                  <div style={{ fontSize: '0.70rem', padding: '0.35rem 0.5rem', borderRadius: '6px', background: 'rgba(225, 29, 72, 0.10)', border: '1px solid rgba(225, 29, 72, 0.25)', marginTop: '0.4rem' }}>
                    <strong style={{ color: isLight ? '#BE123C' : '#FDA4AF', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.1rem' }}>
                      <Info size={12} /> Non-Commutative: Rα·Rx ≠ Rx·Rα
                    </strong>
                    Order A yields exit vector [{vOutAx.toFixed(2)}, {vOutAy.toFixed(2)}]ᵀ, while Order B yields [{vOutBx.toFixed(2)}, {vOutBy.toFixed(2)}]ᵀ. The two reflected beams diverge by {Math.abs(4 * mirrorAngle) % 360}°.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Canvas Column */}
          <div className="step17-canvas-col">
            <div className="step17-canvas-card">
              <div className="step17-card-header">
                <span className="step17-card-title">
                  {mirrorAngle === 90
                    ? 'Perpendicular 90° Corner Reflector (Retroreflector)'
                    : `Inclined Two-Mirror System (α = ${mirrorAngle}°)`}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="step17-play-btn"
                    title={isPlaying ? 'Pause ray propagation' : 'Play ray propagation'}
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <span className={mirrorAngle === 90 ? 'step17-badge' : 'step17-badge-rose'}>
                    {mirrorAngle === 90 ? 'Commutative: d_r2 = −d_i' : 'Non-Commutative: R₁R₂ ≠ R₂R₁'}
                  </span>
                </div>
              </div>

              <div className="step17-canvas-frame">
                <canvas
                  ref={successiveCanvasRef}
                  width={560}
                  height={400}
                />
              </div>

              <div className="step17-legend-bar">
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#D97706' : '#F59E0B'} strokeWidth="2.4" strokeDasharray="2 3" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#D97706' : '#F59E0B'} />
                  </svg>
                  <span>Incident Ray d_i: [{normDixVal.toFixed(2)}, {normDiyVal.toFixed(2)}]ᵀ</span>
                </div>
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#16A34A' : '#10B981'} strokeWidth="2.4" strokeDasharray="2 3" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#16A34A' : '#10B981'} />
                  </svg>
                  <span>After M1: d_r1</span>
                </div>
                <div className="step17-legend-item">
                  <svg width="22" height="10" viewBox="0 0 22 10" style={{ verticalAlign: 'middle', flexShrink: 0 }}>
                    <line x1="1" y1="5" x2="16" y2="5" stroke={isLight ? '#2563EB' : '#38BDF8'} strokeWidth="2.4" strokeDasharray="2 3" strokeLinecap="round" />
                    <polygon points="15,2 21,5 15,8" fill={isLight ? '#2563EB' : '#38BDF8'} />
                  </svg>
                  <span>After M2: d_r2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STANDARDIZED EDUCATIONAL DOCUMENTATION */}
      <div style={{ marginTop: '1.25rem' }}>
        <ModuleDocumentation stepNumber={17} defaultOpen={false} />
      </div>

      {/* STEP NAVIGATION FOOTER */}
      <StepFooter stepNumber={17} onSelectStep={onSelectStep} />
    </div>
  );
}
