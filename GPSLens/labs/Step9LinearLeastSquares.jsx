import React, { useMemo, useReducer, useRef, useState } from 'react';
import GPSLessonLayout from '../components/GPSLessonLayout.jsx';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  LINEAR_LS_DEFAULTS,
  LINEAR_LS_PRESETS,
  MAX_MULTI_SATELLITES,
  analyzeStep9LinearLS,
  evaluateLinearResiduals,
  formatObjectiveSSR,
  getStep9StatusText,
  computeNormalEquationsSummary,
  computePseudoinverseQR,
  multiplyMatrixVector,
  computePositionComparison,
  isPdfDefaultExample,
  validateMultiSatCoord,
  computeEqualScaleViewport
} from '../math/index.js';
import {
  createInitialMultiSatState,
  multiSatReducer
} from './step9MultiSatState.js';

const SAT_COLORS = [
  '#3b82f6',
  '#f97316',
  '#a855f7',
  '#10b981',
  '#ec4899',
  '#eab308',
  '#06b6d4',
  '#f43f5e',
  '#6366f1',
  '#14b8a6',
  '#84cc16',
  '#d946ef'
];
const LINE_COLORS = ['#2563eb', '#9333ea', '#ea580c', '#059669', '#db2777', '#0891b2'];

const SECTIONS = [
  { id: '9.1', label: '9.1 Measurement Errors' },
  { id: '9.2', label: '9.2 Estimated Position' },
  { id: '9.3', label: '9.3 Additional Satellite' },
  { id: '9.4', label: '9.4 Residuals' },
  { id: '9.5', label: '9.5 Least Squares' },
  { id: '9.6', label: '9.6 Least-Squares Solution' },
  { id: '9.8', label: '9.8 Pseudoinverse' },
  { id: '9.9', label: '9.9 Compare Positions' },
  { id: '9.10', label: '9.10 Multiple Satellites' }
];

const NORMAL_EQ_STEPS = [
  { id: 0, label: '1. Expand E' },
  { id: 1, label: '2. Differentiate' },
  { id: 2, label: '3. Normal Eqs' },
  { id: 3, label: '4. Matrices' },
  { id: 4, label: '5. Solve X*' }
];

const MULTI_SAT_PRESETS = [
  {
    id: 'pdf-4',
    label: 'Four Satellites (S3 +0.5)',
    satellites: [
      { x: 0, y: 0, label: 'S1' },
      { x: 6, y: 0, label: 'S2' },
      { x: 0, y: 8, label: 'S3' },
      { x: 6, y: 8, label: 'S4' }
    ],
    errors: [0, 0, 0.5, 0]
  },
  {
    id: 'ring-6',
    label: '6-Sat Ring',
    satellites: [
      { x: 0, y: 0, label: 'S1' },
      { x: 6, y: 0, label: 'S2' },
      { x: 0, y: 8, label: 'S3' },
      { x: 6, y: 8, label: 'S4' },
      { x: -2, y: 4, label: 'S5' },
      { x: 8, y: 4, label: 'S6' }
    ],
    errors: [0.15, -0.1, 0.5, -0.15, 0.1, -0.05]
  },
  {
    id: 'noisy-outlier',
    label: 'Noisy S5 Outlier',
    satellites: [
      { x: 0, y: 0, label: 'S1' },
      { x: 6, y: 0, label: 'S2' },
      { x: 0, y: 8, label: 'S3' },
      { x: 6, y: 8, label: 'S4' },
      { x: 3, y: 10, label: 'S5' }
    ],
    errors: [0, 0, 0.5, 0, 1.8]
  },
  {
    id: 'collinear',
    label: 'Collinear (Rank 1)',
    satellites: [
      { x: 0, y: 0, label: 'S1' },
      { x: 2, y: 0, label: 'S2' },
      { x: 4, y: 0, label: 'S3' },
      { x: 6, y: 0, label: 'S4' }
    ],
    errors: [0, 0, 0, 0]
  },
  {
    id: 'underdetermined',
    label: 'Underdetermined (2)',
    satellites: [
      { x: 0, y: 0, label: 'S1' },
      { x: 6, y: 0, label: 'S2' }
    ],
    errors: [0, 0]
  }
];

// Isotropic full circle plane viewport (equal pixels-per-unit in X and Y)
const FULL_VIEW = computeEqualScaleViewport({
  width: 460,
  height: 440,
  pad: 36,
  xMin: -6,
  xMax: 14,
  yMin: -6,
  yMax: 14
});

// Zoomed linear-equations viewport dimensions (equal scale computed dynamically)
const ZOOM_W = 460;
const ZOOM_H = 340;
const ZOOM_PAD = 38;

const SAT_COORD_MIN = -4;
const SAT_COORD_MAX = 12;

function clampSatCoord(val) {
  return Math.max(SAT_COORD_MIN, Math.min(SAT_COORD_MAX, Math.round(val * 2) / 2));
}

function svgToFull(clientX, clientY, svgEl) {
  const rect = svgEl.getBoundingClientRect();
  const sx = ((clientX - rect.left) / rect.width) * FULL_VIEW.width;
  const sy = ((clientY - rect.top) / rect.height) * FULL_VIEW.height;
  const pt = FULL_VIEW.fromSvg(sx, sy);
  return {
    x: clampSatCoord(pt.x),
    y: clampSatCoord(pt.y)
  };
}

function fmt(val, digits = 4) {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  const rounded = Number(val.toFixed(digits));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function fmtExact6(val) {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  const rounded = Number(val.toFixed(6));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

function clipLineToBox(ax, ay, rhs, xMin, xMax, yMin, yMax) {
  const pts = [];
  const addUnique = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < xMin - 1e-6 || x > xMax + 1e-6 || y < yMin - 1e-6 || y > yMax + 1e-6) return;
    if (!pts.some((p) => Math.hypot(p.x - x, p.y - y) < 1e-5)) {
      pts.push({ x, y });
    }
  };
  if (Math.abs(ay) > 1e-12) {
    addUnique(xMin, (rhs - ax * xMin) / ay);
    addUnique(xMax, (rhs - ax * xMax) / ay);
  }
  if (Math.abs(ax) > 1e-12) {
    addUnique((rhs - ay * yMin) / ax, yMin);
    addUnique((rhs - ay * yMax) / ax, yMax);
  }
  return pts.length >= 2 ? [pts[0], pts[1]] : null;
}

function buildMatrixLatex(A, digits = 3) {
  const rows = A.map((row) => row.map((v) => fmt(v, digits)).join(' & ')).join(' \\\\ ');
  return `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
}

function buildVectorLatex(vec, digits = 4) {
  const rows = vec.map((v) => fmt(v, digits)).join(' \\\\ ');
  return `\\begin{bmatrix} ${rows} \\end{bmatrix}`;
}

function formatCircleLatex(sat, dist) {
  const term = (c, axis) => {
    const val = Number(c.toFixed(2));
    if (val === 0) return `(${axis} - 0)^2`;
    return val > 0 ? `(${axis} - ${val})^2` : `(${axis} + ${Math.abs(val)})^2`;
  };
  const dSq = fmt(dist * dist, 4);
  return `${term(sat.x, 'x')} + ${term(sat.y, 'y')} = ${dSq}`;
}

function formatSolverStatus(solver) {
  if (!solver) return '—';
  switch (solver.status) {
    case 'numerical-overflow':
      return 'Numerical overflow';
    case 'rank-deficient':
      return 'Rank-deficient';
    case 'ill-conditioned':
      return 'Ill-conditioned';
    case 'underdetermined':
      return 'Underdetermined';
    default:
      return solver.status;
  }
}

export default function Step9LinearLeastSquares({ level }) {
  const [activeSection, setActiveSection] = useState('9.1');
  const [satellites, setSatellites] = useState(() => LINEAR_LS_DEFAULTS.satellites.map((s) => ({ ...s })));
  const [errors, setErrors] = useState(() => [...LINEAR_LS_DEFAULTS.errors]);
  // D2: Default to 3 satellites for Sections 9.1 and 9.2; S4 is introduced in Section 9.3.
  const [showS4InEarlySteps, setShowS4InEarlySteps] = useState(false);
  const [showTrueCircles, setShowTrueCircles] = useState(true);
  const [satelliteAnnouncement, setSatelliteAnnouncement] = useState('');
  const [dragIdx, setDragIdx] = useState(null);
  const [probeMode, setProbeMode] = useState('ls'); // 'sub' | 'ls' | 'actual' | 'custom'
  const [customProbe, setCustomProbe] = useState({ x: 3.1, y: 3.8 });
  const [derivationStep, setDerivationStep] = useState(0);
  // F1: Coherent pure reducer for Section 9.10 satellites, paired errors, drafts, validation, and announcements
  const [multiSatState, dispatchMultiSat] = useReducer(
    multiSatReducer,
    undefined,
    createInitialMultiSatState
  );
  const {
    entries: multiSatEntries,
    coordDrafts,
    coordErrors,
    announcement: multiSatAnnouncement
  } = multiSatState;
  const svgRef = useRef(null);
  const tabRefs = useRef([]);

  const actualReceiver = LINEAR_LS_DEFAULTS.receiver;

  // D2: Keep the active satellite set strictly aligned with what is displayed.
  const isMultiSatStage = activeSection === '9.10';
  const isFourSatStage =
    activeSection === '9.3' ||
    activeSection === '9.4' ||
    activeSection === '9.5' ||
    activeSection === '9.6' ||
    activeSection === '9.8' ||
    activeSection === '9.9';
  const isOverdeterminedStage = isFourSatStage || isMultiSatStage;
  const effectiveSatCount = isMultiSatStage
    ? multiSatEntries.length
    : isFourSatStage || showS4InEarlySteps
      ? 4
      : 3;

  const activeSatellites = useMemo(
    () =>
      isMultiSatStage
        ? multiSatEntries.map(({ x, y, label }) => ({ x, y, label }))
        : satellites.slice(0, effectiveSatCount),
    [isMultiSatStage, multiSatEntries, satellites, effectiveSatCount]
  );
  const activeErrors = useMemo(
    () =>
      isMultiSatStage
        ? multiSatEntries.map((entry) => entry.error)
        : errors.slice(0, effectiveSatCount),
    [isMultiSatStage, multiSatEntries, errors, effectiveSatCount]
  );

  // D2: Analysis runs ONLY on the active satellite set (hidden S4 never leaks into 9.1–9.2).
  const analysis = useMemo(
    () => analyzeStep9LinearLS(activeSatellites, actualReceiver, activeErrors),
    [activeSatellites, actualReceiver, activeErrors]
  );

  const subSol = analysis.subtractionEstimate?.solution || null;
  const lsSol = effectiveSatCount >= 4 ? analysis.leastSquares?.solution || null : null;
  const activeSystem = analysis.systemFull;

  // Educational normal-equation summary (9.6) & stable QR pseudoinverse (9.8, 9.10)
  const normalEqSummary = useMemo(() => {
    if (!activeSystem || activeSystem.equationCount < 1) return null;
    try {
      return computeNormalEquationsSummary(activeSystem.A, activeSystem.b);
    } catch {
      return null;
    }
  }, [activeSystem]);

  const pseudoinverse = useMemo(() => {
    if (!activeSystem || activeSystem.equationCount < 1) return null;
    try {
      return computePseudoinverseQR(activeSystem.A);
    } catch {
      return null;
    }
  }, [activeSystem]);

  const pseudoinverseEstimate = useMemo(() => {
    if (!pseudoinverse || pseudoinverse.status !== 'solved' || !pseudoinverse.matrix || !activeSystem) {
      return null;
    }
    try {
      const prod = multiplyMatrixVector(pseudoinverse.matrix, activeSystem.b);
      if (prod.hasOverflow) return { hasOverflow: true, local: null, absolute: null, diff: null };
      const origin = activeSystem.referenceSatellite;
      const local = { x: prod.values[0], y: prod.values[1] };
      const absolute = { x: origin.x + local.x, y: origin.y + local.y };
      const qrAbs = analysis.leastSquares?.solution;
      const diff = qrAbs ? Math.hypot(absolute.x - qrAbs.x, absolute.y - qrAbs.y) : null;
      return { hasOverflow: false, local, absolute, diff };
    } catch {
      return null;
    }
  }, [pseudoinverse, activeSystem, analysis.leastSquares]);

  const comparison = useMemo(() => computePositionComparison(analysis), [analysis]);
  // F3: Check absolute coordinates, receiver, errors, and matrices (not just relative system)
  const isPdfExample = useMemo(
    () => isPdfDefaultExample(activeSystem, activeSatellites, actualReceiver, activeErrors),
    [activeSystem, activeSatellites, actualReceiver, activeErrors]
  );
  const isShiftedOrigin = useMemo(() => {
    if (!activeSystem?.referenceSatellite) return false;
    return (
      Math.abs(activeSystem.referenceSatellite.x) > 1e-9 ||
      Math.abs(activeSystem.referenceSatellite.y) > 1e-9
    );
  }, [activeSystem]);

  // Candidate X for Section 9.4 residual inspection
  const probePoint = useMemo(() => {
    if (probeMode === 'sub' && subSol) return subSol;
    if (probeMode === 'ls' && lsSol) return lsSol;
    if (probeMode === 'actual') return actualReceiver;
    return customProbe;
  }, [probeMode, subSol, lsSol, actualReceiver, customProbe]);

  const probeResiduals = useMemo(() => {
    if (!activeSystem || !isFourSatStage) return null;
    return evaluateLinearResiduals(activeSystem.A, activeSystem.b, probePoint, {
      origin: activeSystem.referenceSatellite
    });
  }, [activeSystem, isFourSatStage, probePoint]);

  // D1: Isotropic zoomed linear-equations viewport (equal X and Y pixels-per-unit)
  const zoomView = useMemo(() => {
    const anchors = [actualReceiver];
    if (subSol) anchors.push(subSol);
    if (lsSol) anchors.push(lsSol);
    if (activeSection === '9.4' && probeMode === 'custom') anchors.push(customProbe);
    const xs = anchors.map((p) => p.x);
    const ys = anchors.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const span = Math.max(
      1.2,
      (Math.max(...xs) - Math.min(...xs)) * 1.9,
      (Math.max(...ys) - Math.min(...ys)) * 1.9
    );
    const half = Math.min(4, span / 2);
    return computeEqualScaleViewport({
      width: ZOOM_W,
      height: ZOOM_H,
      pad: ZOOM_PAD,
      xMin: cx - half,
      xMax: cx + half,
      yMin: cy - half,
      yMax: cy + half
    });
  }, [actualReceiver, subSol, lsSol, activeSection, probeMode, customProbe]);

  const handleReset = () => {
    setSatellites(LINEAR_LS_DEFAULTS.satellites.map((s) => ({ ...s })));
    setErrors([...LINEAR_LS_DEFAULTS.errors]);
    dispatchMultiSat({ type: 'reset' });
    setShowS4InEarlySteps(false);
    setProbeMode('ls');
    setCustomProbe({ x: 3.1, y: 3.8 });
    setDerivationStep(0);
    setSatelliteAnnouncement('Satellite positions reset to their default coordinates.');
  };

  const applyPreset = (preset) => {
    setErrors([...preset.errors]);
  };

  const applyMultiPreset = (preset) => {
    dispatchMultiSat({ type: 'applyPreset', preset });
  };

  const handleErrorChange = (idx, value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return;
    if (isMultiSatStage) {
      dispatchMultiSat({ type: 'setError', idx, value: num });
    } else {
      setErrors((prev) => prev.map((e, i) => (i === idx ? num : e)));
    }
  };

  // F4: Validate without silently clamping; never pass invalid/out-of-range values to the solver
  const handleMultiCoordChange = (idx, axis, rawValue) => {
    const validation = validateMultiSatCoord(rawValue, SAT_COORD_MIN, SAT_COORD_MAX);
    dispatchMultiSat({ type: 'setCoordDraft', idx, axis, rawValue, validation });
  };

  // F1: Pure reducer transitions — always derived from latest queued state, never stale closures
  const handleAddSatellite = () => {
    dispatchMultiSat({ type: 'add' });
  };

  const handleRemoveSatellite = (idx) => {
    dispatchMultiSat({ type: 'remove', idx });
  };

  const handlePointerMove = (evt) => {
    if (dragIdx === null || !svgRef.current) return;
    const nextPt = svgToFull(evt.clientX, evt.clientY, svgRef.current);
    if (isMultiSatStage) {
      dispatchMultiSat({ type: 'moveTo', idx: dragIdx, x: nextPt.x, y: nextPt.y });
    } else {
      setSatellites((prev) =>
        prev.map((s, i) => (i === dragIdx ? { ...s, x: nextPt.x, y: nextPt.y } : s))
      );
    }
  };

  const handlePointerUp = () => {
    setDragIdx(null);
  };

  // D3: Keyboard control for satellite markers (arrow keys = 0.5, Shift+arrow = 1.0)
  const handleSatelliteKeyDown = (idx, evt) => {
    const step = evt.shiftKey ? 1.0 : 0.5;
    let dx = 0;
    let dy = 0;
    if (evt.key === 'ArrowLeft') dx = -step;
    else if (evt.key === 'ArrowRight') dx = step;
    else if (evt.key === 'ArrowUp') dy = step;
    else if (evt.key === 'ArrowDown') dy = -step;
    else return;

    evt.preventDefault();
    evt.stopPropagation();
    if (isMultiSatStage) {
      dispatchMultiSat({
        type: 'moveBy',
        idx,
        dx,
        dy,
        clamp: clampSatCoord,
        format: (v) => fmt(v, 1)
      });
      return;
    }
    const current = satellites[idx];
    if (!current) return;
    const x = clampSatCoord(current.x + dx);
    const y = clampSatCoord(current.y + dy);
    if (x === current.x && y === current.y) return;
    setSatellites((prev) => prev.map((sat, i) => (i === idx ? { ...sat, x, y } : sat)));
    setSatelliteAnnouncement(`Satellite ${current.label} moved to X ${fmt(x, 1)}, Y ${fmt(y, 1)}.`);
  };

  // D4: Complete WAI-ARIA tablist keyboard navigation (ArrowLeft/Right, Home, End)
  const handleTabKeyDown = (idx, evt) => {
    let nextIdx = idx;
    if (evt.key === 'ArrowRight') nextIdx = (idx + 1) % SECTIONS.length;
    else if (evt.key === 'ArrowLeft') nextIdx = (idx - 1 + SECTIONS.length) % SECTIONS.length;
    else if (evt.key === 'Home') nextIdx = 0;
    else if (evt.key === 'End') nextIdx = SECTIONS.length - 1;
    else return;

    evt.preventDefault();
    evt.stopPropagation();
    const target = SECTIONS[nextIdx];
    setActiveSection(target.id);
    tabRefs.current[nextIdx]?.focus();
  };

  const statusText = getStep9StatusText({
    valid: analysis.valid,
    effectiveSatCount,
    subtractionEstimate: analysis.subtractionEstimate,
    leastSquares: analysis.leastSquares
  });

  const statusTone =
    !analysis.valid
      ? '#ef4444'
      : effectiveSatCount < 3
        ? '#ef4444'
        : effectiveSatCount === 3
          ? analysis.subtractionEstimate?.status === 'solved'
            ? '#3b82f6'
            : '#ef4444'
          : analysis.leastSquares?.status === 'solved'
            ? analysis.leastSquares.isConsistent
              ? '#10b981'
              : '#f59e0b'
            : '#ef4444';

  const maxBarResidual = useMemo(() => {
    const vals = [];
    if (analysis.subtractionResidualsOnFull?.isFiniteObjective) {
      vals.push(...analysis.subtractionResidualsOnFull.residuals.map(Math.abs));
    }
    if (analysis.leastSquares?.residuals && !analysis.leastSquares.hasOverflow) {
      vals.push(...analysis.leastSquares.residuals.map(Math.abs));
    }
    if (probeResiduals?.isFiniteObjective) {
      vals.push(...probeResiduals.residuals.map(Math.abs));
    }
    return Math.max(1, ...vals);
  }, [analysis, probeResiduals]);

  const visualization = (
    <div className="gps-vis-panel">
      <div className="gps-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {isMultiSatStage ? multiSatAnnouncement : satelliteAnnouncement}
      </div>
      {/* D4: Accessible subsection progression tabs */}
      <div className="gps-subtabs" role="tablist" aria-label="Step 9 Subsections">
        {SECTIONS.map((sec, idx) => {
          const isSelected = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`step9-tab-${sec.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="step9-active-tabpanel"
              tabIndex={isSelected ? 0 : -1}
              className={`gps-subtab-btn ${isSelected ? 'active' : ''}`}
              onClick={() => setActiveSection(sec.id)}
              onKeyDown={(e) => handleTabKeyDown(idx, e)}
            >
              {sec.label}
            </button>
          );
        })}
      </div>

      {/* Status pill */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.6rem'
        }}
      >
        <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
          {`Active: ${effectiveSatCount} satellites (${effectiveSatCount - 1} subtracted eqs) — Drag or use arrow keys`}
        </span>
        <span
          role="status"
          aria-live="polite"
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '0.2rem 0.6rem',
            borderRadius: '999px',
            border: `1px solid ${statusTone}`,
            color: statusTone,
            background: 'var(--bg-secondary)'
          }}
        >
          {statusText}
        </span>
      </div>

      {/* D1: Isotropic Main 2D Circle Plot */}
      <div className="gps-plane-wrap">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${FULL_VIEW.width} ${FULL_VIEW.height}`}
          className="gps-plane-svg"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ width: '100%', height: 'auto', display: 'block', touchAction: 'none' }}
          aria-label={`2D satellite distance circles with ${effectiveSatCount} active satellites`}
        >
          {/* Equal-scale grid */}
          {Array.from({ length: 11 }, (_, i) => FULL_VIEW.xMin + i * 2).map((v) => (
            <g key={v}>
              <line
                x1={FULL_VIEW.toX(v)}
                y1={FULL_VIEW.plotTop}
                x2={FULL_VIEW.toX(v)}
                y2={FULL_VIEW.plotBottom}
                stroke={v === 0 ? 'var(--text-secondary)' : 'var(--border-color)'}
                strokeOpacity={v === 0 ? 0.55 : 0.35}
                strokeWidth={v === 0 ? 1.2 : 0.8}
              />
              <line
                x1={FULL_VIEW.plotLeft}
                y1={FULL_VIEW.toY(v)}
                x2={FULL_VIEW.plotRight}
                y2={FULL_VIEW.toY(v)}
                stroke={v === 0 ? 'var(--text-secondary)' : 'var(--border-color)'}
                strokeOpacity={v === 0 ? 0.55 : 0.35}
                strokeWidth={v === 0 ? 1.2 : 0.8}
              />
              <text
                x={FULL_VIEW.toX(v)}
                y={FULL_VIEW.plotBottom + 16}
                textAnchor="middle"
                fontSize="9.5"
                fill="var(--text-secondary)"
              >
                {v}
              </text>
              <text
                x={FULL_VIEW.plotLeft - 14}
                y={FULL_VIEW.toY(v) + 3}
                textAnchor="middle"
                fontSize="9.5"
                fill="var(--text-secondary)"
              >
                {v}
              </text>
            </g>
          ))}

          {/* True dashed reference circles */}
          {showTrueCircles &&
            activeSatellites.map((sat, i) => {
              const trueR = analysis.measurement.trueDistances[i];
              return (
                <circle
                  key={`true-${i}`}
                  cx={FULL_VIEW.toX(sat.x)}
                  cy={FULL_VIEW.toY(sat.y)}
                  r={Math.max(0, FULL_VIEW.toR(trueR))}
                  fill="none"
                  stroke={SAT_COLORS[i % SAT_COLORS.length]}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  strokeOpacity="0.45"
                />
              );
            })}

          {/* Measured circles */}
          {activeSatellites.map((sat, i) => {
            const measR = analysis.measurement.measuredDistances[i];
            if (!Number.isFinite(measR) || measR <= 0) return null;
            const color = SAT_COLORS[i % SAT_COLORS.length];
            return (
              <circle
                key={`meas-${i}`}
                cx={FULL_VIEW.toX(sat.x)}
                cy={FULL_VIEW.toY(sat.y)}
                r={Math.max(0, FULL_VIEW.toR(measR))}
                fill={color}
                fillOpacity="0.05"
                stroke={color}
                strokeWidth="2"
                strokeOpacity="0.88"
              />
            );
          })}

          {/* Error displacement vector: Actual P -> 3-Sat Subtraction Estimate */}
          {subSol && (
            <line
              x1={FULL_VIEW.toX(actualReceiver.x)}
              y1={FULL_VIEW.toY(actualReceiver.y)}
              x2={FULL_VIEW.toX(subSol.x)}
              y2={FULL_VIEW.toY(subSol.y)}
              stroke="#3b82f6"
              strokeWidth="1.8"
              strokeDasharray="3 2"
            />
          )}

          {/* Error displacement vector: Actual P -> Least-Squares Estimate */}
          {lsSol && effectiveSatCount >= 4 && (
            <line
              x1={FULL_VIEW.toX(actualReceiver.x)}
              y1={FULL_VIEW.toY(actualReceiver.y)}
              x2={FULL_VIEW.toX(lsSol.x)}
              y2={FULL_VIEW.toY(lsSol.y)}
              stroke="#ef4444"
              strokeWidth="2"
              strokeDasharray="3 2"
            />
          )}

          {/* D3: Pointer + Keyboard-accessible Satellites */}
          {activeSatellites.map((sat, i) => {
            const color = SAT_COLORS[i % SAT_COLORS.length];
            return (
              <g
                key={`sat-${i}`}
                className="gps-sat-handle"
                role="button"
                tabIndex={0}
                aria-roledescription="movable satellite marker"
                aria-label={`${sat.label} at (${fmt(sat.x, 1)}, ${fmt(sat.y, 1)}). Use arrow keys to move by 0.5 units, Shift plus arrow keys for 1 unit.`}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setDragIdx(i);
                }}
                onKeyDown={(e) => handleSatelliteKeyDown(i, e)}
                style={{ cursor: 'grab' }}
              >
                <circle
                  className="gps-sat-focus-ring"
                  cx={FULL_VIEW.toX(sat.x)}
                  cy={FULL_VIEW.toY(sat.y)}
                  r="11.5"
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                />
                <circle
                  cx={FULL_VIEW.toX(sat.x)}
                  cy={FULL_VIEW.toY(sat.y)}
                  r="7.5"
                  fill={color}
                  stroke="var(--bg-primary)"
                  strokeWidth="2"
                />
                <text
                  x={FULL_VIEW.toX(sat.x) + (sat.x >= 5 ? 10 : -10)}
                  y={FULL_VIEW.toY(sat.y) + (sat.y >= 6 ? -10 : 14)}
                  textAnchor={sat.x >= 5 ? 'start' : 'end'}
                  fontSize="10.5"
                  fontWeight="700"
                  fill={color}
                >
                  {sat.label} ({fmt(sat.x, 1)},{fmt(sat.y, 1)})
                </text>
              </g>
            );
          })}

          {/* Actual receiver P (fixed ground truth) */}
          <g>
            <circle
              cx={FULL_VIEW.toX(actualReceiver.x)}
              cy={FULL_VIEW.toY(actualReceiver.y)}
              r="6"
              fill="#10b981"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={FULL_VIEW.toX(actualReceiver.x) + 9}
              y={FULL_VIEW.toY(actualReceiver.y) - 8}
              fontSize="10"
              fontWeight="700"
              fill="#10b981"
            >
              Actual P (3,4)
            </text>
          </g>

          {/* 3-Sat subtraction estimate */}
          {subSol && (
            <g>
              <circle
                cx={FULL_VIEW.toX(subSol.x)}
                cy={FULL_VIEW.toY(subSol.y)}
                r="5.5"
                fill="#3b82f6"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={FULL_VIEW.toX(subSol.x) - 8}
                y={FULL_VIEW.toY(subSol.y) + 15}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="700"
                fill="#3b82f6"
              >
                Est ({fmt(subSol.x, 2)},{fmt(subSol.y, 2)})
              </text>
            </g>
          )}

          {/* N-Sat least squares estimate */}
          {lsSol && effectiveSatCount >= 4 && (
            <g>
              <circle
                cx={FULL_VIEW.toX(lsSol.x)}
                cy={FULL_VIEW.toY(lsSol.y)}
                r="5.5"
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <text
                x={FULL_VIEW.toX(lsSol.x) + 9}
                y={FULL_VIEW.toY(lsSol.y) + 14}
                fontSize="9.5"
                fontWeight="700"
                fill="#ef4444"
              >
                LS ({fmt(lsSol.x, 2)},{fmt(lsSol.y, 2)})
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="gps-legend-row" style={{ marginTop: '0.55rem' }}>
        <span className="gps-legend-item">
          <span className="gps-dot" style={{ background: '#10b981' }} /> Actual P (3, 4)
        </span>
        <span className="gps-legend-item">
          <span className="gps-dot" style={{ background: '#3b82f6' }} /> 3-Sat Estimate
        </span>
        {effectiveSatCount >= 4 && (
          <span className="gps-legend-item">
            <span className="gps-dot" style={{ background: '#ef4444' }} /> {effectiveSatCount}-Sat Least Squares
          </span>
        )}
        <span className="gps-legend-item">Dashed = True dᵢ, Solid = Measured dᵢ′</span>
      </div>

      {/* D1: Isotropic Zoomed Linearized Lines Plot (shown when 4+ satellites active) */}
      {effectiveSatCount >= 4 && activeSystem && activeSystem.equations.length >= 2 && (
        <div style={{ marginTop: '1rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.35rem'
            }}
          >
            <span className="gps-section-kicker" style={{ marginBottom: 0 }}>
              Zoomed Linear Equations Intersection (AX = b)
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              {activeSystem.equationCount} equations, 2 unknowns (equal X/Y scale)
            </span>
          </div>
          <div className="gps-plane-wrap">
            <svg
              viewBox={`0 0 ${zoomView.width} ${zoomView.height}`}
              style={{ width: '100%', height: 'auto', display: 'block' }}
              aria-label="Zoomed equal-scale plot of subtracted linear equations and least-squares point"
            >
              {/* Equal-scale frame */}
              <rect
                x={zoomView.plotLeft}
                y={zoomView.plotTop}
                width={zoomView.plotRight - zoomView.plotLeft}
                height={zoomView.plotBottom - zoomView.plotTop}
                fill="none"
                stroke="var(--border-color)"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />

              {/* Subtle axes ticks */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const xv = zoomView.xMin + t * (zoomView.xMax - zoomView.xMin);
                const yv = zoomView.yMin + t * (zoomView.yMax - zoomView.yMin);
                return (
                  <g key={t}>
                    <line
                      x1={zoomView.toX(xv)}
                      y1={zoomView.plotTop}
                      x2={zoomView.toX(xv)}
                      y2={zoomView.plotBottom}
                      stroke="var(--border-color)"
                      strokeOpacity="0.35"
                      strokeWidth="0.8"
                    />
                    <line
                      x1={zoomView.plotLeft}
                      y1={zoomView.toY(yv)}
                      x2={zoomView.plotRight}
                      y2={zoomView.toY(yv)}
                      stroke="var(--border-color)"
                      strokeOpacity="0.35"
                      strokeWidth="0.8"
                    />
                    <text
                      x={zoomView.toX(xv)}
                      y={zoomView.plotBottom + 16}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="var(--text-secondary)"
                    >
                      {fmt(xv, 2)}
                    </text>
                    <text
                      x={zoomView.plotLeft - 8}
                      y={zoomView.toY(yv) + 3}
                      textAnchor="end"
                      fontSize="9.5"
                      fill="var(--text-secondary)"
                    >
                      {fmt(yv, 2)}
                    </text>
                  </g>
                );
              })}

              {/* Clipped lines */}
              {activeSystem.equations.map((eq, idx) => {
                const seg = clipLineToBox(
                  eq.ax,
                  eq.ay,
                  eq.absRhs ?? eq.rhs,
                  zoomView.xMin,
                  zoomView.xMax,
                  zoomView.yMin,
                  zoomView.yMax
                );
                if (!seg) return null;
                return (
                  <g key={eq.label}>
                    <line
                      x1={zoomView.toX(seg[0].x)}
                      y1={zoomView.toY(seg[0].y)}
                      x2={zoomView.toX(seg[1].x)}
                      y2={zoomView.toY(seg[1].y)}
                      stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                      strokeWidth="2.2"
                    />
                  </g>
                );
              })}

              {/* Actual P */}
              <circle
                cx={zoomView.toX(actualReceiver.x)}
                cy={zoomView.toY(actualReceiver.y)}
                r="5.5"
                fill="#10b981"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <text
                x={zoomView.toX(actualReceiver.x) + 8}
                y={zoomView.toY(actualReceiver.y) - 6}
                fontSize="10"
                fontWeight="700"
                fill="#10b981"
              >
                Actual P
              </text>

              {/* 3-Sat Estimate */}
              {subSol && (
                <>
                  <circle
                    cx={zoomView.toX(subSol.x)}
                    cy={zoomView.toY(subSol.y)}
                    r="5.5"
                    fill="#3b82f6"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={zoomView.toX(subSol.x) - 8}
                    y={zoomView.toY(subSol.y) + 14}
                    textAnchor="end"
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#3b82f6"
                  >
                    3-Sat P
                  </text>
                </>
              )}

              {/* Least-Squares P */}
              {lsSol && (
                <>
                  <circle
                    cx={zoomView.toX(lsSol.x)}
                    cy={zoomView.toY(lsSol.y)}
                    r="6"
                    fill="#ef4444"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={zoomView.toX(lsSol.x) + 9}
                    y={zoomView.toY(lsSol.y) + 4}
                    fontSize="10"
                    fontWeight="700"
                    fill="#ef4444"
                  >
                    LS P*
                  </text>
                </>
              )}

              {/* Custom probe */}
              {activeSection === '9.4' && probeMode === 'custom' && (
                <>
                  <circle
                    cx={zoomView.toX(customProbe.x)}
                    cy={zoomView.toY(customProbe.y)}
                    r="5.5"
                    fill="#f59e0b"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                  <text
                    x={zoomView.toX(customProbe.x) + 8}
                    y={zoomView.toY(customProbe.y) - 7}
                    fontSize="9.5"
                    fontWeight="700"
                    fill="#f59e0b"
                  >
                    Probe X
                  </text>
                </>
              )}
            </svg>
          </div>
          <div className="gps-legend-row" style={{ marginTop: '0.45rem', flexWrap: 'wrap' }}>
            {activeSystem.equations.map((eq, idx) => (
              <span
                key={eq.label}
                className="gps-legend-item"
                style={{ fontFamily: 'monospace', fontSize: '0.73rem' }}
              >
                <span
                  className="gps-dot"
                  style={{ background: LINE_COLORS[idx % LINE_COLORS.length] }}
                />
                {eq.text}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const controls = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}
      >
        <span className="gps-section-kicker" style={{ marginBottom: 0, textTransform: 'none' }}>
          MEASUREMENT ERROR CONTROLS (dᵢ′ = dᵢ + εᵢ)
        </span>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <label
            style={{
              fontSize: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              color: 'var(--text-secondary)'
            }}
          >
            <input
              type="checkbox"
              checked={showTrueCircles}
              onChange={(e) => setShowTrueCircles(e.target.checked)}
            />
            True circles
          </label>
          {!isOverdeterminedStage && (
            <label
              style={{
                fontSize: '0.75rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                color: 'var(--text-secondary)'
              }}
            >
              <input
                type="checkbox"
                checked={showS4InEarlySteps}
                onChange={(e) => setShowS4InEarlySteps(e.target.checked)}
              />
              Show S4
            </label>
          )}
        </div>
      </div>

      {/* Presets */}
      {isMultiSatStage ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
            <button
              type="button"
              className="gps-subtab-btn active"
              onClick={handleAddSatellite}
              disabled={multiSatEntries.length >= MAX_MULTI_SATELLITES}
            >
              + Add Satellite ({multiSatEntries.length}/{MAX_MULTI_SATELLITES})
            </button>
            {MULTI_SAT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="gps-reset-btn"
                style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}
                onClick={() => applyMultiPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            UI supports 2 to {MAX_MULTI_SATELLITES} satellites ({Math.max(1, multiSatEntries.length - 1)} linear equations, 2 unknowns). Coordinate range: {SAT_COORD_MIN} to {SAT_COORD_MAX}. Drag markers or edit coordinates below.
          </span>
        </div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {LINEAR_LS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="gps-reset-btn"
              style={{ fontSize: '0.73rem', padding: '0.32rem 0.65rem' }}
              onClick={() => applyPreset(preset)}
              title={preset.description}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Independent error sliders (plus editable coords & remove button in 9.10) */}
      {isMultiSatStage ? (
        <div className="gps-multi-sat-list">
          {activeSatellites.map((sat, idx) => {
            const trueD = analysis.measurement.trueDistances[idx];
            const err = activeErrors[idx];
            const measD = analysis.measurement.measuredDistances[idx];
            const sliderId = `step9-multi-error-slider-${idx}`;
            const color = SAT_COLORS[idx % SAT_COLORS.length];
            return (
              <div key={sat.label} className="gps-multi-sat-row">
                <div className="gps-multi-sat-header">
                  <label
                    htmlFor={sliderId}
                    style={{ fontWeight: 700, color, fontSize: '0.78rem', cursor: 'pointer' }}
                  >
                    {sat.label}
                  </label>
                  <div className="gps-coord-inputs">
                    <label>
                      x{' '}
                      <input
                        type="number"
                        step="0.5"
                        min={SAT_COORD_MIN}
                        max={SAT_COORD_MAX}
                        value={coordDrafts[`${idx}-x`] ?? sat.x}
                        aria-label={`${sat.label} x coordinate`}
                        aria-invalid={Boolean(coordErrors[`${idx}-x`])}
                        className="gps-coord-input"
                        onChange={(e) => handleMultiCoordChange(idx, 'x', e.target.value)}
                      />
                    </label>
                    <label>
                      y{' '}
                      <input
                        type="number"
                        step="0.5"
                        min={SAT_COORD_MIN}
                        max={SAT_COORD_MAX}
                        value={coordDrafts[`${idx}-y`] ?? sat.y}
                        aria-label={`${sat.label} y coordinate`}
                        aria-invalid={Boolean(coordErrors[`${idx}-y`])}
                        className="gps-coord-input"
                        onChange={(e) => handleMultiCoordChange(idx, 'y', e.target.value)}
                      />
                    </label>
                    <button
                      type="button"
                      className="gps-remove-btn"
                      onClick={() => handleRemoveSatellite(idx)}
                      disabled={multiSatEntries.length <= 2}
                      aria-label={`Remove ${sat.label}`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                {(coordErrors[`${idx}-x`] || coordErrors[`${idx}-y`]) && (
                  <div
                    role="alert"
                    style={{ fontSize: '0.7rem', color: '#ef4444' }}
                  >
                    {coordErrors[`${idx}-x`] || coordErrors[`${idx}-y`]}
                  </div>
                )}
                <div className="gps-slider-label-row">
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    Error ε{idx + 1}
                  </span>
                  <span className="gps-slider-readout">
                    d={fmt(trueD, 2)} | ε={err >= 0 ? '+' : ''}
                    {fmt(err, 2)} | d′={fmt(measD, 2)}
                  </span>
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min="-2.0"
                  max="2.5"
                  step="0.05"
                  value={err}
                  onChange={(e) => handleErrorChange(idx, e.target.value)}
                  aria-label={`${sat.label} measurement error`}
                  style={{ width: '100%' }}
                />
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
          {activeSatellites.map((sat, idx) => {
            const trueD = analysis.measurement.trueDistances[idx];
            const err = activeErrors[idx];
            const measD = analysis.measurement.measuredDistances[idx];
            const sliderId = `step9-error-slider-${idx}`;
            return (
              <div key={sat.label} className="gps-slider-group">
                <div className="gps-slider-label-row">
                  <label
                    htmlFor={sliderId}
                    style={{ fontWeight: 700, color: SAT_COLORS[idx % SAT_COLORS.length], cursor: 'pointer' }}
                  >
                    {sat.label} ({fmt(sat.x, 1)}, {fmt(sat.y, 1)})
                  </label>
                  <span className="gps-slider-readout">
                    d={fmt(trueD, 2)} | ε={err >= 0 ? '+' : ''}
                    {fmt(err, 2)} | d′={fmt(measD, 2)}
                  </span>
                </div>
                <input
                  id={sliderId}
                  type="range"
                  min="-2.0"
                  max="2.5"
                  step="0.05"
                  value={err}
                  onChange={(e) => handleErrorChange(idx, e.target.value)}
                  aria-label={`${sat.label} measurement error`}
                  style={{ width: '100%' }}
                />
              </div>
            );
          })}
        </div>
      )}

      {!analysis.valid && (
        <div
          role="alert"
          style={{
            padding: '0.6rem 0.75rem',
            borderRadius: '10px',
            border: '1px solid #ef4444',
            color: '#ef4444',
            fontSize: '0.78rem'
          }}
        >
          {analysis.message}
        </div>
      )}

      {/* Section 9.4 Candidate X Probe Controls */}
      {activeSection === '9.4' && (
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.7rem' }}>
          <span className="gps-section-kicker" style={{ textTransform: 'none' }}>
            EVALUATE RESIDUALS r = AX − b AT CANDIDATE X
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.5rem' }}>
            {[
              { id: 'sub', label: '3-Sat Est.' },
              { id: 'ls', label: 'Least-Squares P*' },
              { id: 'actual', label: 'Actual P (3,4)' },
              { id: 'custom', label: 'Custom Probe' }
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={probeMode === opt.id}
                className={`gps-subtab-btn ${probeMode === opt.id ? 'active' : ''}`}
                onClick={() => setProbeMode(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {probeMode === 'custom' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
              <div className="gps-slider-group">
                <div className="gps-slider-label-row">
                  <label htmlFor="step9-probe-x">x</label>
                  <span className="gps-slider-readout">{fmt(customProbe.x, 3)}</span>
                </div>
                <input
                  id="step9-probe-x"
                  type="range"
                  min={zoomView.xMin}
                  max={zoomView.xMax}
                  step="0.01"
                  value={customProbe.x}
                  onChange={(e) => setCustomProbe((p) => ({ ...p, x: Number(e.target.value) }))}
                  style={{ width: '100%' }}
                />
              </div>
              <div className="gps-slider-group">
                <div className="gps-slider-label-row">
                  <label htmlFor="step9-probe-y">y</label>
                  <span className="gps-slider-readout">{fmt(customProbe.y, 3)}</span>
                </div>
                <input
                  id="step9-probe-y"
                  type="range"
                  min={zoomView.yMin}
                  max={zoomView.yMax}
                  step="0.01"
                  value={customProbe.y}
                  onChange={(e) => setCustomProbe((p) => ({ ...p, y: Number(e.target.value) }))}
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // D4: Associated tabpanel wrapping subsection equations & derivation
  const equations = (
    <div
      id="step9-active-tabpanel"
      role="tabpanel"
      aria-labelledby={`step9-tab-${activeSection}`}
      tabIndex={0}
      style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
    >
      <span className="gps-section-kicker" style={{ textTransform: 'none' }}>
        {activeSection === '9.1' && `CIRCLE EQUATIONS WITH MEASUREMENT ERRORS (${effectiveSatCount} SATELLITES)`}
        {activeSection === '9.2' && `SUBTRACTION-BASED LINEAR EQUATIONS (${effectiveSatCount} SATELLITES)`}
        {activeSection === '9.3' && 'OVERDETERMINED MATRIX SYSTEM AX = b (4 SATELLITES)'}
        {activeSection === '9.4' && 'RESIDUAL VECTOR r = AX − b'}
        {activeSection === '9.5' && 'LEAST-SQUARES OBJECTIVE (HOUSEHOLDER QR)'}
        {activeSection === '9.6' && 'MATHEMATICAL DERIVATION & NORMAL EQUATIONS'}
        {activeSection === '9.8' && 'MOORE–PENROSE PSEUDOINVERSE (A⁺)'}
        {activeSection === '9.9' && 'COMPARE ESTIMATED RECEIVER POSITIONS (3 vs 4 SATELLITES)'}
        {activeSection === '9.10' && `MULTIPLE SATELLITES (${effectiveSatCount} SATELLITES, ${activeSystem ? activeSystem.equationCount : 0}×2)`}
      </span>

      {!analysis.valid ? (
        <p className="gps-body-text">Fix the non-positive measured distance above to compute the equations.</p>
      ) : (
        <>
          {(activeSection === '9.1' || activeSection === '9.2') && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {activeSatellites.map((sat, i) => (
                <div key={sat.label} style={{ fontSize: '0.88rem' }}>
                  <MathView
                    math={formatCircleLatex(sat, analysis.measurement.measuredDistances[i])}
                    displayMode={false}
                  />
                </div>
              ))}
              {activeSection === '9.2' && activeSystem && (
                <div
                  style={{
                    marginTop: '0.45rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '10px',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--accent-primary)',
                      marginBottom: '0.3rem'
                    }}
                  >
                    Subtract Eq 1 from the remaining equations:
                  </div>
                  {activeSystem.equations.map((eq) => (
                    <div
                      key={eq.label}
                      style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--text-primary)' }}
                    >
                      {eq.label}: {eq.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === '9.3' && activeSystem && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <MathView
                math={`A X = b \\implies ${buildMatrixLatex(activeSystem.A)} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = ${buildVectorLatex(activeSystem.equations.map((eq) => eq.absRhs ?? eq.rhs), 4)}`}
                displayMode={true}
              />
              <p className="gps-body-text" style={{ fontSize: '0.79rem' }}>
                <strong>4 satellites</strong> produce <strong>{activeSystem.equationCount} subtracted linear equations</strong> in{' '}
                <strong>2 unknowns</strong> (overdetermined). An overdetermined system is <em>not</em> necessarily inconsistent:
                try the <strong>Accurate (No Error)</strong> preset to see all 3 lines intersect at (3, 4).
              </p>
            </div>
          )}

          {activeSection === '9.4' && activeSystem && probeResiduals && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <MathView
                math={`r = AX - b = ${buildVectorLatex(probeResiduals.predicted, 3)} - ${buildVectorLatex(activeSystem.b, 3)} = ${buildVectorLatex(probeResiduals.residuals, 3)}`}
                displayMode={true}
              />
              <p className="gps-body-text" style={{ fontSize: '0.78rem' }}>
                <strong>Residuals vs. Errors:</strong> Distance errors <code style={{ fontSize: '0.75rem' }}>εᵢ = dᵢ′ − dᵢ</code> are in range units, whereas algebraic residuals <code style={{ fontSize: '0.75rem' }}>rᵢ = (AX − b)ᵢ</code> measure how much each subtracted linear equation is violated (squared-range units).
              </p>
            </div>
          )}

          {activeSection === '9.5' && activeSystem && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <MathView
                math={`X^{*} = \\arg\\min_{X} \\|AX - b\\|_2^2 = \\arg\\min_{X} \\sum_{i=1}^{${activeSystem.equationCount}} r_i^2`}
                displayMode={true}
              />
              <p className="gps-body-text" style={{ fontSize: '0.78rem' }}>
                Solved numerically with equilibrated, column-pivoted <strong>Householder QR</strong> (avoiding explicit matrix inversion and avoiding squaring the condition number via normal equations <code style={{ fontSize: '0.75rem' }}>AᵀA</code>).
              </p>
            </div>
          )}

          {activeSection === '9.6' && activeSystem && normalEqSummary && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <div className="gps-derivation-steps" role="group" aria-label="Least-squares derivation steps">
                {NORMAL_EQ_STEPS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`gps-subtab-btn ${derivationStep === st.id ? 'active' : ''}`}
                    aria-pressed={derivationStep === st.id}
                    onClick={() => setDerivationStep(st.id)}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {derivationStep === 0 && (
                <div className="gps-derivation-card active">
                  <span className="gps-stat-label">Step 1 — Expand Squared Residual</span>
                  <MathView
                    math="E = \|AX - b\|^2 = (AX - b)^T(AX - b) = X^T A^T A X - 2 X^T A^T b + b^T b"
                    displayMode={true}
                  />
                  <p className="gps-body-text" style={{ fontSize: '0.78rem' }}>
                    Instead of dragging sliders manually, we express the sum of squared residuals <code style={{ fontSize: '0.74rem' }}>E</code> as a smooth quadratic function of <code style={{ fontSize: '0.74rem' }}>X</code>.
                  </p>
                </div>
              )}

              {derivationStep === 1 && (
                <div className="gps-derivation-card active">
                  <span className="gps-stat-label">Step 2 — Differentiate With Respect to X</span>
                  <MathView
                    math="\nabla_X E = 2 A^T A X - 2 A^T b"
                    displayMode={true}
                  />
                  <p className="gps-body-text" style={{ fontSize: '0.78rem' }}>
                    Because <code style={{ fontSize: '0.74rem' }}>AᵀA</code> is symmetric and positive semidefinite, setting the gradient to zero locates the global minimum of <code style={{ fontSize: '0.74rem' }}>E</code>.
                  </p>
                </div>
              )}

              {derivationStep === 2 && (
                <div className="gps-derivation-card active">
                  <span className="gps-stat-label">Step 3 — Normal Equations &amp; Full-Rank Solution</span>
                  <MathView
                    math="A^T A X = A^T b \implies X = (A^T A)^{-1} A^T b"
                    displayMode={true}
                  />
                  <p className="gps-body-text" style={{ fontSize: '0.78rem' }}>
                    When <code style={{ fontSize: '0.74rem' }}>A</code> has full column rank (rank 2), <code style={{ fontSize: '0.74rem' }}>AᵀA</code> is invertible. Numerically, this app computes <code style={{ fontSize: '0.74rem' }}>X*</code> with <strong>Householder QR</strong> rather than inverting <code style={{ fontSize: '0.74rem' }}>AᵀA</code> directly.
                  </p>
                </div>
              )}

              {derivationStep === 3 && (
                <div className="gps-derivation-card active">
                  <span className="gps-stat-label">
                    Step 4 — Inspect A, b, Aᵀ, AᵀA, and Aᵀb
                    {isShiftedOrigin && ` (Relative frame q = P − S₁, S₁ = (${fmt(activeSystem.referenceSatellite.x, 2)}, ${fmt(activeSystem.referenceSatellite.y, 2)}))`}
                  </span>
                  <MathView
                    math={`A = ${buildMatrixLatex(activeSystem.A, 2)}, \\quad b = ${buildVectorLatex(activeSystem.b, 3)}`}
                    displayMode={true}
                  />
                  <MathView
                    math={`A^T = ${buildMatrixLatex(normalEqSummary.transpose, 2)}`}
                    displayMode={true}
                  />
                  {normalEqSummary.hasOverflow ? (
                    <p className="gps-body-text" style={{ fontSize: '0.78rem', color: '#ef4444' }}>
                      Normal-equation products overflowed float64 range for these values.
                    </p>
                  ) : (
                    <MathView
                      math={`A^T A = ${buildMatrixLatex(normalEqSummary.AtA, 2)}, \\quad A^T b = ${buildVectorLatex(normalEqSummary.Atb, 2)}`}
                      displayMode={true}
                    />
                  )}
                </div>
              )}

              {derivationStep === 4 && (
                <div className="gps-derivation-card active">
                  <span className="gps-stat-label">Step 5 — Resulting Least-Squares Estimate &amp; Residual</span>
                  {analysis.leastSquares?.status === 'solved' ? (
                    <>
                      {isShiftedOrigin ? (
                        <>
                          <MathView
                            math={`q^* = ${buildVectorLatex([analysis.leastSquares.localSolution.x, analysis.leastSquares.localSolution.y], 6)}, \\quad P^* = S_1 + q^* = ${buildVectorLatex([analysis.leastSquares.solution.x, analysis.leastSquares.solution.y], 6)}`}
                            displayMode={true}
                          />
                          <MathView
                            math={`r = A q^* - b = ${buildVectorLatex(analysis.leastSquares.residuals, 4)}`}
                            displayMode={true}
                          />
                          <p className="gps-body-text" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                            Because reference satellite <code style={{ fontSize: '0.72rem' }}>S₁ = ({fmt(activeSystem.referenceSatellite.x, 2)}, {fmt(activeSystem.referenceSatellite.y, 2)})</code> is not at the origin, the linear system solves for relative offset <code style={{ fontSize: '0.72rem' }}>q*</code> first, then transforms back via <code style={{ fontSize: '0.72rem' }}>P* = S₁ + q*</code>.
                          </p>
                        </>
                      ) : (
                        <MathView
                          math={`X^* = ${buildVectorLatex([analysis.leastSquares.solution.x, analysis.leastSquares.solution.y], 6)}, \\quad r = AX^* - b = ${buildVectorLatex(analysis.leastSquares.residuals, 4)}`}
                          displayMode={true}
                        />
                      )}
                      <p className="gps-body-text" style={{ fontSize: '0.78rem' }}>
                        Sum of squared residuals: <strong>E = {formatObjectiveSSR(analysis.leastSquares, 4)}</strong>
                        {analysis.subtractionResidualsOnFull && (
                          <> (vs. 3-sat estimate <strong>E = {formatObjectiveSSR(analysis.subtractionResidualsOnFull, 4)}</strong>)</>
                        )}.
                      </p>
                      {isPdfExample && (
                        <p className="gps-body-text" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                          Analytical check: <strong>AᵀA = [[288, 192], [192, 512]]</strong>, <strong>Aᵀb = [1632, 2540]ᵀ</strong>, <strong>X* = [151/48, 121/32]ᵀ ≈ [3.145833, 3.78125]ᵀ</strong>, <strong>r = [1.75, 1.75, −1.75]ᵀ</strong>, <strong>E = 9.1875</strong>.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="gps-body-text" style={{ fontSize: '0.78rem', color: '#ef4444' }}>
                      {analysis.leastSquares?.message || 'Cannot compute a unique full-column-rank solution.'}
                    </p>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.2rem' }}>
                <button
                  type="button"
                  className="gps-reset-btn"
                  style={{ fontSize: '0.73rem', padding: '0.26rem 0.6rem' }}
                  disabled={derivationStep === 0}
                  onClick={() => setDerivationStep((s) => Math.max(0, s - 1))}
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  className="gps-reset-btn"
                  style={{ fontSize: '0.73rem', padding: '0.26rem 0.6rem' }}
                  disabled={derivationStep === NORMAL_EQ_STEPS.length - 1}
                  onClick={() => setDerivationStep((s) => Math.min(NORMAL_EQ_STEPS.length - 1, s + 1))}
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {activeSection === '9.8' && activeSystem && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <p className="gps-body-text" style={{ fontSize: '0.79rem' }}>
                Here <strong>A</strong> has dimensions <strong>{activeSystem.equationCount} × 2</strong> (rectangular), so its ordinary matrix inverse <code style={{ fontSize: '0.74rem' }}>A⁻¹</code> does not exist. For full column rank, the <strong>Moore–Penrose pseudoinverse</strong> is a <strong>2 × {activeSystem.equationCount}</strong> matrix:
              </p>
              <MathView
                math="A^{+} = (A^T A)^{-1} A^T, \qquad X^{*} = A^{+} b"
                displayMode={true}
              />

              {pseudoinverse?.status === 'solved' && pseudoinverse.matrix ? (
                <>
                  <MathView
                    math={`A^{+} = ${buildMatrixLatex(pseudoinverse.matrix, 5)}`}
                    displayMode={true}
                  />
                  {isPdfExample && (
                    <MathView
                      math="A^{+}_{\text{exact}} = \begin{bmatrix} \frac{1}{18} & -\frac{1}{36} & \frac{1}{36} \\ -\frac{1}{48} & \frac{1}{24} & \frac{1}{48} \end{bmatrix}"
                      displayMode={true}
                    />
                  )}
                  {pseudoinverseEstimate && !pseudoinverseEstimate.hasOverflow && (
                    <div className="gps-derivation-card active">
                      <span className="gps-stat-label">Verification: A⁺b vs. Householder QR Solver</span>
                      <MathView
                        math={`A^{+} b = ${buildVectorLatex([pseudoinverseEstimate.local.x, pseudoinverseEstimate.local.y], 6)}`}
                        displayMode={true}
                      />
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                        Absolute P* (A⁺b + S₁): ({fmtExact6(pseudoinverseEstimate.absolute.x)}, {fmtExact6(pseudoinverseEstimate.absolute.y)})
                        <br />
                        |A⁺b − X_QR| = {pseudoinverseEstimate.diff !== null ? pseudoinverseEstimate.diff.toExponential(2) : '—'}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div
                  role="alert"
                  style={{
                    fontSize: '0.78rem',
                    color: '#ef4444',
                    border: '1px solid #ef4444',
                    borderRadius: '8px',
                    padding: '0.5rem 0.65rem'
                  }}
                >
                  {pseudoinverse?.message || 'Pseudoinverse is unavailable for this configuration.'}
                </div>
              )}

              <p className="gps-body-text" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <strong>Numerical note:</strong> While the formula is shown as <code style={{ fontSize: '0.72rem' }}>(AᵀA)⁻¹Aᵀ</code>, this app computes <code style={{ fontSize: '0.72rem' }}>A⁺</code> column-by-column using the existing equilibrated, column-pivoted <strong>Householder QR</strong> solver to preserve numerical stability.
              </p>
            </div>
          )}

          {activeSection === '9.9' && comparison && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div
                className="gps-table-scroll"
                role="region"
                aria-label="Comparison of three-satellite and four-satellite positions"
                tabIndex={0}
              >
                <table className="gps-data-table gps-data-table--compare" style={{ width: '100%' }}>
                  <thead>
                    <tr>
                      <th>Quantity</th>
                      <th>{comparison.threeSatellite.label}</th>
                      <th>{comparison.multiSatellite.label}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Actual position</td>
                      <td style={{ fontFamily: 'monospace' }}>
                        ({fmt(comparison.actual.x, 3)}, {fmt(comparison.actual.y, 3)})
                      </td>
                      <td style={{ fontFamily: 'monospace' }}>
                        ({fmt(comparison.actual.x, 3)}, {fmt(comparison.actual.y, 3)})
                      </td>
                    </tr>
                    <tr>
                      <td>Estimated position</td>
                      <td style={{ fontFamily: 'monospace' }}>
                        {comparison.threeSatellite.estimated
                          ? `(${fmt(comparison.threeSatellite.estimated.x, 3)}, ${fmt(comparison.threeSatellite.estimated.y, 3)})`
                          : '—'}
                      </td>
                      <td style={{ fontFamily: 'monospace' }}>
                        {comparison.multiSatellite.estimated
                          ? `(${fmt(comparison.multiSatellite.estimated.x, 3)}, ${fmt(comparison.multiSatellite.estimated.y, 3)})`
                          : '—'}
                      </td>
                    </tr>
                    <tr>
                      <td>Positioning error</td>
                      <td style={{ fontFamily: 'monospace' }}>
                        {comparison.threeSatellite.error !== null
                          ? fmt(comparison.threeSatellite.error, 3)
                          : '—'}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {comparison.multiSatellite.error !== null
                          ? fmt(comparison.multiSatellite.error, 3)
                          : '—'}
                      </td>
                    </tr>
                    <tr>
                      <td>Mathematical approach</td>
                      <td>{comparison.threeSatellite.approach}</td>
                      <td>{comparison.multiSatellite.approach}</td>
                    </tr>
                    <tr>
                      <td>Numerical solver (app)</td>
                      <td>{comparison.threeSatellite.numericalMethod}</td>
                      <td>{comparison.multiSatellite.numericalMethod}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {comparison.errorDelta !== null && (
                <div>
                  <span
                    className={`gps-comparison-badge ${comparison.improved ? 'improved' : 'worse'}`}
                  >
                    {comparison.improved
                      ? `Error reduced by ${fmt(comparison.errorDelta, 4)} units`
                      : Math.abs(comparison.errorDelta) < 1e-9
                        ? 'Equal positioning error'
                        : `Error increased by ${fmt(Math.abs(comparison.errorDelta), 4)} units`}
                  </span>
                </div>
              )}

              <p className="gps-body-text" style={{ fontSize: '0.79rem' }}>
                {comparison.threeSatellite.error !== null &&
                comparison.multiSatellite.error !== null &&
                comparison.errorDelta !== null ? (
                  <>
                    In the current configuration, adding the fourth satellite{' '}
                    <code style={{ fontSize: '0.74rem' }}>
                      S4 = ({fmt(activeSatellites[3]?.x, 1)}, {fmt(activeSatellites[3]?.y, 1)})
                    </code>{' '}
                    provides redundant information that{' '}
                    {comparison.improved ? (
                      <>
                        lowers the positioning error from{' '}
                        <strong>{fmt(comparison.threeSatellite.error, 3)}</strong> to{' '}
                        <strong>{fmt(comparison.multiSatellite.error, 3)}</strong>.
                      </>
                    ) : Math.abs(comparison.errorDelta) < 1e-9 ? (
                      <>
                        leaves the positioning error unchanged at{' '}
                        <strong>{fmt(comparison.multiSatellite.error, 3)}</strong>.
                      </>
                    ) : (
                      <>
                        increases the positioning error from{' '}
                        <strong>{fmt(comparison.threeSatellite.error, 3)}</strong> to{' '}
                        <strong>{fmt(comparison.multiSatellite.error, 3)}</strong>.
                      </>
                    )}
                  </>
                ) : (
                  'For the current configuration, a numeric positioning-error comparison is unavailable.'
                )}
              </p>
              <p className="gps-body-text" style={{ fontSize: '0.77rem', color: 'var(--text-secondary)' }}>
                <strong>Important qualification:</strong> Adding more satellites does <em>not</em> guarantee better accuracy in every situation. Measurement quality (noise/bias) and satellite geometry also play critical roles. Try adjusting the error sliders or dragging satellites to observe when a 4th satellite helps or hurts.
              </p>
            </div>
          )}

          {activeSection === '9.10' && activeSystem && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', minWidth: 0 }}>
              <div
                className="gps-matrix-scroll"
                role="region"
                aria-label="Linear system matrix A and vector b"
                tabIndex={0}
              >
                <MathView
                  math={`A = ${buildMatrixLatex(activeSystem.A, 2)}, \\quad b = ${buildVectorLatex(activeSystem.b, 2)}`}
                  displayMode={true}
                />
              </div>
              {pseudoinverse?.status === 'solved' && pseudoinverse.matrix ? (
                <div
                  className="gps-matrix-scroll"
                  role="region"
                  aria-label="Moore-Penrose pseudoinverse matrix A plus"
                  tabIndex={0}
                >
                  <MathView
                    math={`A^{+} = ${buildMatrixLatex(pseudoinverse.matrix, 4)}`}
                    displayMode={true}
                  />
                </div>
              ) : (
                <div
                  role="alert"
                  style={{
                    fontSize: '0.77rem',
                    color: '#ef4444',
                    border: '1px solid #ef4444',
                    borderRadius: '8px',
                    padding: '0.45rem 0.6rem'
                  }}
                >
                  {pseudoinverse?.message || 'Pseudoinverse unavailable.'}
                </div>
              )}
              <p className="gps-body-text" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                With <strong>{effectiveSatCount}</strong> satellites, subtracting <code style={{ fontSize: '0.72rem' }}>S1</code> yields an <strong>{activeSystem.equationCount} × 2</strong> linear system in relative coordinates <code style={{ fontSize: '0.72rem' }}>q = P − S1</code>. Adding noisy or poorly placed satellites can increase the positioning error even as <code style={{ fontSize: '0.72rem' }}>n</code> grows.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );

  const primarySolver = effectiveSatCount >= 4 ? analysis.leastSquares : analysis.subtractionEstimate;

  const results = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }} aria-live="polite">
      <span className="gps-section-kicker" style={{ textTransform: 'none' }}>
        DYNAMIC NUMERICAL RESULTS ({effectiveSatCount} SATELLITES ACTIVE)
      </span>

      {analysis.valid && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '0.55rem'
            }}
          >
            <div className="gps-stat-box">
              <span className="gps-stat-label">Actual Receiver P</span>
              <span className="gps-stat-value">(3, 4)</span>
            </div>
            <div className="gps-stat-box">
              <span className="gps-stat-label">3-Sat Subtraction Est.</span>
              <span className="gps-stat-value">
                {subSol ? `(${fmtExact6(subSol.x)}, ${fmtExact6(subSol.y)})` : formatSolverStatus(analysis.subtractionEstimate)}
              </span>
            </div>
            {effectiveSatCount >= 4 && (
              <div className="gps-stat-box">
                <span className="gps-stat-label">{effectiveSatCount}-Sat Least-Squares P*</span>
                <span className="gps-stat-value">
                  {lsSol ? `(${fmtExact6(lsSol.x)}, ${fmtExact6(lsSol.y)})` : formatSolverStatus(analysis.leastSquares)}
                </span>
              </div>
            )}
            <div className="gps-stat-box">
              <span className="gps-stat-label">3-Sat Error ‖ΔP‖₂</span>
              <span className="gps-stat-value">
                {analysis.subtractionError ? fmtExact6(analysis.subtractionError.magnitude) : '—'}
              </span>
            </div>
            {effectiveSatCount >= 4 && (
              <div className="gps-stat-box">
                <span className="gps-stat-label">LS Error ‖P − P*‖₂</span>
                <span className="gps-stat-value">
                  {analysis.leastSquaresError ? fmtExact6(analysis.leastSquaresError.magnitude) : '—'}
                </span>
              </div>
            )}
            <div className="gps-stat-box">
              <span className="gps-stat-label">rank(A) / κ proxy</span>
              <span className="gps-stat-value">
                {primarySolver
                  ? `${primarySolver.rank} / ${Number.isFinite(primarySolver.conditionEstimate) ? fmt(primarySolver.conditionEstimate, 2) : '∞'}`
                  : '—'}
              </span>
            </div>
          </div>

          {analysis.subtractionError && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
              ΔP (3-sat) = P − P_est = ({fmtExact6(analysis.subtractionError.displacement.x)},{' '}
              {fmtExact6(analysis.subtractionError.displacement.y)})
            </div>
          )}

          {/* Residual comparison table shown in 4+ satellite stages */}
          {effectiveSatCount >= 4 && activeSystem && (
            <div style={{ overflowX: 'auto' }}>
              <table className="gps-data-table" style={{ width: '100%', fontSize: '0.76rem' }}>
                <thead>
                  <tr>
                    <th>Eq</th>
                    <th>bᵢ</th>
                    <th>rᵢ (3-Sat)</th>
                    <th>rᵢ (LS P*)</th>
                    {activeSection === '9.4' && <th>rᵢ (Probe)</th>}
                  </tr>
                </thead>
                <tbody>
                  {activeSystem.equations.map((eq, i) => (
                    <tr key={eq.label}>
                      <td>{eq.label}</td>
                      <td style={{ fontFamily: 'monospace' }}>{fmt(eq.rhs, 3)}</td>
                      <td style={{ fontFamily: 'monospace' }}>
                        {analysis.subtractionResidualsOnFull && !analysis.subtractionResidualsOnFull.hasOverflow
                          ? fmt(analysis.subtractionResidualsOnFull.residuals[i], 3)
                          : '—'}
                      </td>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>
                        {analysis.leastSquares?.residuals?.length > i && !analysis.leastSquares.hasOverflow
                          ? fmt(analysis.leastSquares.residuals[i], 3)
                          : '—'}
                      </td>
                      {activeSection === '9.4' && (
                        <td style={{ fontFamily: 'monospace', color: '#f59e0b' }}>
                          {probeResiduals && !probeResiduals.hasOverflow
                            ? fmt(probeResiduals.residuals[i], 3)
                            : '—'}
                        </td>
                      )}
                    </tr>
                  ))}
                  <tr style={{ fontWeight: 700, borderTop: '1px solid var(--border-color)' }}>
                    <td colSpan={2}>Sum of Squares ‖r‖₂²</td>
                    <td style={{ fontFamily: 'monospace' }}>
                      {formatObjectiveSSR(analysis.subtractionResidualsOnFull, 4)}
                    </td>
                    <td style={{ fontFamily: 'monospace', color: analysis.leastSquares?.hasOverflow ? '#ef4444' : analysis.leastSquares?.objectiveUnderflow ? '#f59e0b' : '#10b981' }}>
                      {formatObjectiveSSR(analysis.leastSquares, 4)}
                    </td>
                    {activeSection === '9.4' && (
                      <td style={{ fontFamily: 'monospace', color: probeResiduals?.hasOverflow ? '#ef4444' : '#f59e0b' }}>
                        {formatObjectiveSSR(probeResiduals, 4)}
                      </td>
                    )}
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* Residual Bar Visualization (4+ sat stage only) */}
          {effectiveSatCount >= 4 &&
            analysis.leastSquares?.status === 'solved' &&
            analysis.leastSquares.residuals?.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <span className="gps-section-kicker" style={{ marginBottom: 0, textTransform: 'none' }}>
                  RESIDUAL MAGNITUDES |rᵢ| (3-Sat vs Least Squares)
                </span>
                {activeSystem.equations.map((eq, i) => {
                  const rSub =
                    analysis.subtractionResidualsOnFull && !analysis.subtractionResidualsOnFull.hasOverflow
                      ? Math.abs(analysis.subtractionResidualsOnFull.residuals[i])
                      : 0;
                  const rLs = Math.abs(analysis.leastSquares.residuals[i]);
                  return (
                    <div key={eq.label} style={{ fontSize: '0.72rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                        <span>{eq.label}</span>
                        <span style={{ fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          3-sat: {fmt(rSub, 2)} | LS: {fmt(rLs, 2)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div
                          style={{
                            height: '5px',
                            background: 'var(--bg-secondary)',
                            borderRadius: '999px',
                            overflow: 'hidden'
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, (rSub / maxBarResidual) * 100)}%`,
                              height: '100%',
                              background: '#3b82f6'
                            }}
                          />
                        </div>
                        <div
                          style={{
                            height: '5px',
                            background: 'var(--bg-secondary)',
                            borderRadius: '999px',
                            overflow: 'hidden'
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.min(100, (rLs / maxBarResidual) * 100)}%`,
                              height: '100%',
                              background: '#ef4444'
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          {effectiveSatCount === 3 && (
            <p className="gps-body-text" style={{ fontSize: '0.75rem', opacity: 0.9 }}>
              Viewing the <strong>3-satellite stage</strong>. Switch to{' '}
              <strong>9.3 Additional Satellite</strong> (or check <em>Show S4</em>) to introduce{' '}
              <strong>S4 = (6, 8)</strong> and form the overdetermined 3×2 system{' '}
              <code style={{ fontSize: '0.74rem' }}>AX = b</code>.
            </p>
          )}

          {/* Important caveat: objective underflow vs exact zero */}
          {(analysis.leastSquares?.objectiveUnderflow ||
            analysis.subtractionResidualsOnFull?.objectiveUnderflow ||
            probeResiduals?.objectiveUnderflow) && (
            <div
              role="note"
              style={{
                fontSize: '0.75rem',
                color: '#b45309',
                border: '1px solid #f59e0b',
                borderRadius: '8px',
                padding: '0.5rem 0.65rem'
              }}
            >
              <strong>Objective underflow:</strong> At least one residual is nonzero, but its square is smaller than the smallest positive float64 number (~5×10⁻³²⁴) and rounds to zero. This is not an exact zero-residual fit—inspect the residual vector and norm directly.
            </div>
          )}

          {/* Important caveat: smaller residual != guaranteed proximity */}
          <p className="gps-body-text" style={{ fontSize: '0.75rem', opacity: 0.9 }}>
            <strong>Note:</strong> A smaller squared residual ‖AX − b‖₂² means a better algebraic fit to the measured equations, <em>not</em> a guarantee of being closer to the true receiver position when measurements contain systematic bias. In this example, the exact value of y_est is <strong>3.671875</strong> (235/64), which rounds to 3.67187.
          </p>

          {primarySolver && primarySolver.status !== 'solved' && (
            <div
              role="alert"
              style={{
                fontSize: '0.77rem',
                color: '#ef4444',
                border: '1px solid #ef4444',
                borderRadius: '8px',
                padding: '0.5rem 0.65rem'
              }}
            >
              {primarySolver.message}
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <GPSLessonLayout
      stepCode="Step 9"
      title="Measurement Errors & Linear Least Squares"
      learningObjective="Trace how noisy range measurements perturb 2D trilateration, create an overdetermined inconsistent linear system AX = b when a fourth satellite is added, define residuals r = AX − b, and find the best-fit estimate X* = argmin ||AX − b||₂² via Householder QR."
      basicExplanation="When GPS distances contain small errors, circles no longer meet at a single point. Subtracting the first circle equation from the remaining ones turns 4 satellites into 3 straight-line equations for 2 unknowns (x, y). Because noisy lines usually do not share one exact intersection, least squares picks the point that makes the squared equation mismatches (residuals) as small as possible overall."
      advancedExplanation="With N satellites in 2D, subtracting the reference range equation produces an (N−1) × 2 linear system AX = b. For N = 4, A ∈ ℝ³ˣ² is overdetermined; when noise breaks consistency, b ∉ Col(A). Minimizing ||AX − b||₂² yields the orthogonal projection of b onto Col(A). We compute X* using equilibrated, column-pivoted Householder QR rather than forming normal equations AᵀA or explicit matrix inverses, preserving numerical stability and flagging rank-deficient, ill-conditioned, or overflowed systems."
      visualization={visualization}
      controls={controls}
      equations={equations}
      results={results}
      keyObservation="With d₁′ = 5, d₂′ = 5, d₃′ = 5.5, d₄′ = 5, the 3-satellite subtraction estimate (3, 3.671875) satisfies Eqs 1–2 with zero error but leaves a large residual on Eq 3 (r₃ = −5.25, ‖r‖₂² = 27.5625). The 4-satellite least-squares point balances all three equations collectively, cutting the squared residual dramatically."
      conclusion="Least-squares estimation lets overdetermined GPS systems handle noisy measurements cleanly without requiring an exact intersection. However, residual size only measures internal equation agreement, and reliable estimates still depend on well-conditioned satellite geometry."
      questions={[
        {
          question: 'Why do 4 satellites yield only 3 linear equations after subtraction?',
          hint: 'One satellite equation (S₁) is chosen as the reference and subtracted from each of the remaining 3 equations (S₂−S₁, S₃−S₁, S₄−S₁) to cancel the nonlinear x² + y² terms.'
        },
        {
          question: 'Is an overdetermined system always inconsistent?',
          hint: 'No. Try the "Accurate (No Error)" preset: all 3 lines intersect cleanly at (3, 4) with residual vector r = [0, 0, 0]ᵀ.'
        },
        {
          question: 'How is a residual rᵢ different from a distance measurement error εᵢ?',
          hint: 'εᵢ = dᵢ′ − dᵢ is the unknown error in the raw distance measurement (in range units). rᵢ = (AX − b)ᵢ measures how much the linear equation fails to balance at a candidate estimate X (in squared-range units).'
        },
        {
          question: 'Does a smaller sum of squared residuals always guarantee a smaller positioning error?',
          hint: 'No! Residuals only measure agreement with the noisy measurements. If all measurements share a systematic bias, the residual can be tiny while the estimated position is still offset from the true location.'
        }
      ]}
      onReset={handleReset}
      controlledLevel={level}
    />
  );
}
