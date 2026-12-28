import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { placeSvgLabels } from './planeUtils.js';

const SAT_COLORS = [
  'var(--accent-primary)',
  'var(--accent-blue, #3b82f6)',
  'var(--accent-amber, #f59e0b)',
  'var(--accent-emerald, #10b981)'
];

function projectPoint3D(pt, yawRad, pitchRad, cx, cy, baseScale, camDist = 38) {
  const cyaw = Math.cos(yawRad);
  const syaw = Math.sin(yawRad);
  const cpitch = Math.cos(pitchRad);
  const spitch = Math.sin(pitchRad);

  const x1 = pt.x * cyaw - pt.y * syaw;
  const y1 = pt.x * syaw + pt.y * cyaw;
  const z1 = pt.z;

  const y2 = y1 * cpitch - z1 * spitch;
  const z2 = y1 * spitch + z1 * cpitch;

  const denom = Math.max(8, camDist - y2);
  const factor = (camDist / denom) * baseScale;
  return {
    sx: cx + x1 * factor,
    sy: cy - z2 * factor,
    depth: y2,
    factor
  };
}

function buildProjectedLoop(points, projectFn) {
  return points
    .map((p, idx) => {
      const pr = projectFn(p);
      return `${idx === 0 ? 'M' : 'L'} ${pr.sx.toFixed(1)} ${pr.sy.toFixed(1)}`;
    })
    .join(' ') + ' Z';
}

function sphereGreatCircles(center, radius, segments = 40) {
  const loops = [[], [], []];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const c = radius * Math.cos(t);
    const s = radius * Math.sin(t);
    loops[0].push({ x: center.x + c, y: center.y + s, z: center.z });
    loops[1].push({ x: center.x + c, y: center.y, z: center.z + s });
    loops[2].push({ x: center.x, y: center.y + c, z: center.z + s });
  }
  return loops;
}

/**
 * Earth3DViewport
 * Zero-dependency perspective-projected 3D SVG scene for Step 7:
 * rotatable 3D Earth, orbital satellites S1..S4, range spheres,
 * 2-sphere intersection circle, and 3-sphere/4-sphere solution markers.
 */
export default function Earth3DViewport({
  earthRadius = 5,
  satellites = [],
  distances = [],
  receiver,
  intersectionCircle = null,
  candidatePoints = [],
  commonSolution = null,
  showSpheres = true,
  yawDeg = 35,
  pitchDeg = 22,
  onRotate = null,
  ariaLabel = 'Interactive 3D Earth and Satellite Sphere Intersection Scene'
}) {
  const svgRef = useRef(null);
  const [dragOrigin, setDragOrigin] = useState(null);

  const size = 460;
  const cx = size / 2;
  const cy = size / 2;
  const baseScale = 14.5;
  const yawRad = (yawDeg * Math.PI) / 180;
  const pitchRad = (pitchDeg * Math.PI) / 180;

  const project = useCallback(
    (pt) => projectPoint3D(pt, yawRad, pitchRad, cx, cy, baseScale),
    [yawRad, pitchRad, cx, cy]
  );

  const handlePointerUp = useCallback(() => {
    document.body.classList.remove('gps-dragging-active');
    setDragOrigin(null);
  }, []);

  const handlePointerMove = useCallback(
    (e) => {
      if (!dragOrigin || !onRotate) return;
      const dx = e.clientX - dragOrigin.clientX;
      const dy = e.clientY - dragOrigin.clientY;
      const nextYaw = ((dragOrigin.yaw + dx * 0.55) % 360 + 360) % 360;
      const nextPitch = Math.max(-85, Math.min(85, dragOrigin.pitch + dy * 0.45));
      onRotate(Math.round(nextYaw), Math.round(nextPitch));
    },
    [dragOrigin, onRotate]
  );

  useEffect(() => {
    if (!dragOrigin) return undefined;
    const preventSelect = (ev) => ev.preventDefault();
    document.body.classList.add('gps-dragging-active');
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('blur', handlePointerUp);
    document.addEventListener('selectstart', preventSelect);
    return () => {
      document.body.classList.remove('gps-dragging-active');
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('blur', handlePointerUp);
      document.removeEventListener('selectstart', preventSelect);
    };
  }, [dragOrigin, handlePointerUp]);

  const earthGraticule = useMemo(() => {
    const paths = [];
    const segs = 40;
    for (const latDeg of [-45, 0, 45]) {
      const lat = (latDeg * Math.PI) / 180;
      const rLat = earthRadius * Math.cos(lat);
      const zLat = earthRadius * Math.sin(lat);
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        pts.push({ x: rLat * Math.cos(t), y: rLat * Math.sin(t), z: zLat });
      }
      paths.push({ d: buildProjectedLoop(pts, project), isEquator: latDeg === 0 });
    }
    for (const lonDeg of [0, 60, 120]) {
      const lon = (lonDeg * Math.PI) / 180;
      const pts = [];
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        pts.push({
          x: earthRadius * Math.cos(t) * Math.cos(lon),
          y: earthRadius * Math.cos(t) * Math.sin(lon),
          z: earthRadius * Math.sin(t)
        });
      }
      paths.push({ d: buildProjectedLoop(pts, project), isEquator: false });
    }
    return paths;
  }, [earthRadius, project]);

  const originProj = project({ x: 0, y: 0, z: 0 });
  const earthLimbR = earthRadius * originProj.factor;
  const axes = [
    { label: 'x', pt: project({ x: 11, y: 0, z: 0 }) },
    { label: 'y', pt: project({ x: 0, y: 11, z: 0 }) },
    { label: 'z', pt: project({ x: 0, y: 0, z: 11 }) }
  ];

  const intersectionLoopPath = useMemo(() => {
    if (!intersectionCircle || intersectionCircle.radius <= 0) return null;
    const { center, radius, u, v } = intersectionCircle;
    const pts = [];
    const segs = 48;
    for (let i = 0; i < segs; i++) {
      const t = (i / segs) * Math.PI * 2;
      const ct = Math.cos(t);
      const st = Math.sin(t);
      pts.push({
        x: center.x + radius * (ct * u.x + st * v.x),
        y: center.y + radius * (ct * u.y + st * v.y),
        z: center.z + radius * (ct * u.z + st * v.z)
      });
    }
    return buildProjectedLoop(pts, project);
  }, [intersectionCircle, project]);

  const fmt = (n) => {
    const v = Number(n.toFixed(1));
    return Object.is(v, -0) ? 0 : v;
  };

  const depthItems = useMemo(() => {
    const list = [];
    if (receiver) {
      const pr = project(receiver);
      list.push({ type: 'receiver', key: 'rec', pt: receiver, pr, depth: pr.depth });
    }
    candidatePoints.forEach((pt, idx) => {
      const isCommon =
        commonSolution &&
        Math.hypot(pt.x - commonSolution.x, pt.y - commonSolution.y, pt.z - commonSolution.z) < 1e-3;
      if (!isCommon) {
        const pr = project(pt);
        list.push({ type: 'cand', key: `cand-${idx}`, pt, pr, depth: pr.depth });
      }
    });
    if (commonSolution) {
      const pr = project(commonSolution);
      list.push({ type: 'solution', key: 'sol', pt: commonSolution, pr, depth: pr.depth });
    }
    satellites.forEach((sat, idx) => {
      const pr = project(sat);
      list.push({ type: 'sat', key: `sat-${idx}`, idx, sat, pr, depth: pr.depth });
    });
    return list.sort((a, b) => a.depth - b.depth);
  }, [receiver, candidatePoints, commonSolution, satellites, project]);

  const recProj = receiver ? project(receiver) : null;

  const labelPlacements = useMemo(() => {
    const requests = [];
    const obstacles = depthItems.map((item) => ({
      x: item.pr.sx,
      y: item.pr.sy,
      r: item.type === 'sat' ? 10 : item.type === 'solution' ? 12 : 7
    }));

    for (const item of depthItems) {
      if (item.type === 'sat') {
        const label = item.sat.label || `S${item.idx + 1}`;
        requests.push({
          id: item.key,
          ax: item.pr.sx,
          ay: item.pr.sy,
          text: `${label} (${fmt(item.sat.x)},${fmt(item.sat.y)},${fmt(item.sat.z)})`,
          fontSize: 11,
          priority: 1
        });
      } else if (item.type === 'receiver') {
        requests.push({
          id: item.key,
          ax: item.pr.sx,
          ay: item.pr.sy,
          text: `P (${fmt(item.pt.x)},${fmt(item.pt.y)},${fmt(item.pt.z)})`,
          fontSize: 11,
          priority: 2
        });
      } else if (item.type === 'cand') {
        requests.push({
          id: item.key,
          ax: item.pr.sx,
          ay: item.pr.sy,
          text: `(${fmt(item.pt.x)},${fmt(item.pt.y)},${fmt(item.pt.z)})`,
          fontSize: 10,
          priority: 3
        });
      }
    }
    return placeSvgLabels(requests, obstacles, {
      minX: 18,
      maxX: size - 18,
      minY: 18,
      maxY: size - 18
    });
  }, [depthItems, size]);

  return (
    <div className="gps-plane-wrapper">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${size} ${size}`}
        className="gps-plane-svg"
        style={{ cursor: onRotate ? (dragOrigin ? 'grabbing' : 'grab') : 'default' }}
        role="img"
        aria-label={ariaLabel}
        onMouseDown={(e) => {
          if (onRotate) e.preventDefault();
        }}
        onDragStart={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          if (!onRotate) return;
          e.preventDefault();
          document.body.classList.add('gps-dragging-active');
          e.currentTarget.setPointerCapture?.(e.pointerId);
          setDragOrigin({ clientX: e.clientX, clientY: e.clientY, yaw: yawDeg, pitch: pitchDeg });
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
      >
        <defs>
          <clipPath id="gps-3d-clip">
            <rect x="14" y="14" width={size - 28} height={size - 28} rx="10" />
          </clipPath>
        </defs>

        <rect
          x="14"
          y="14"
          width={size - 28}
          height={size - 28}
          rx="10"
          fill="var(--bg-secondary)"
          stroke="var(--border-color)"
          strokeWidth="1"
        />

        <g clipPath="url(#gps-3d-clip)">
          {/* 3D Axes */}
          {axes.map((ax) => (
            <g key={ax.label}>
              <line
                x1={originProj.sx}
                y1={originProj.sy}
                x2={ax.pt.sx}
                y2={ax.pt.sy}
                stroke="var(--text-muted)"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.6"
              />
              <text x={ax.pt.sx + 5} y={ax.pt.sy + 3} className="gps-axis-label">
                {ax.label}
              </text>
            </g>
          ))}

          {/* Range Spheres (3 orthogonal great circles per satellite) */}
          {showSpheres &&
            satellites.map((sat, idx) => {
              const r = distances[idx] ?? 0;
              if (r <= 0) return null;
              const color = SAT_COLORS[idx] || SAT_COLORS[0];
              const loops = sphereGreatCircles(sat, r, 36);
              return (
                <g key={`sphere-${idx}`} opacity="0.52">
                  {loops.map((loop, lIdx) => (
                    <path
                      key={`loop-${lIdx}`}
                      d={buildProjectedLoop(loop, project)}
                      fill="none"
                      stroke={color}
                      strokeWidth={lIdx === 0 ? '1.6' : '1.1'}
                      strokeDasharray={idx === 0 ? undefined : idx === 1 ? '6 3' : '3 3'}
                    />
                  ))}
                </g>
              );
            })}

          {/* 3D Earth Globe */}
          <circle
            cx={originProj.sx}
            cy={originProj.sy}
            r={earthLimbR}
            fill="var(--accent-subtle)"
            stroke="var(--accent-primary)"
            strokeWidth="1.6"
            opacity="0.85"
          />
          {earthGraticule.map((g, idx) => (
            <path
              key={`grat-${idx}`}
              d={g.d}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth={g.isEquator ? '1.3' : '0.8'}
              opacity={g.isEquator ? '0.65' : '0.35'}
            />
          ))}

          {/* 2-Sphere Intersection Circle */}
          {intersectionLoopPath && (
            <path
              d={intersectionLoopPath}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="2.4"
              opacity="0.95"
            />
          )}

          {/* Dashed range lines from satellites to receiver P */}
          {recProj &&
            satellites.map((sat, idx) => {
              const sp = project(sat);
              return (
                <line
                  key={`ray-${idx}`}
                  x1={sp.sx}
                  y1={sp.sy}
                  x2={recProj.sx}
                  y2={recProj.sy}
                  stroke={SAT_COLORS[idx] || SAT_COLORS[0]}
                  strokeWidth="1.3"
                  strokeDasharray="4 4"
                  opacity="0.65"
                />
              );
            })}

          {/* Depth-sorted 3D markers */}
          {depthItems.map((item) => {
            if (item.type === 'sat') {
              const color = SAT_COLORS[item.idx] || SAT_COLORS[0];
              const label = item.sat.label || `S${item.idx + 1}`;
              return (
                <g key={item.key}>
                  <circle
                    cx={item.pr.sx}
                    cy={item.pr.sy}
                    r="9"
                    fill="var(--bg-primary)"
                    stroke={color}
                    strokeWidth="2.2"
                  />
                  <rect
                    x={item.pr.sx - 3}
                    y={item.pr.sy - 3}
                    width="6"
                    height="6"
                    rx="1"
                    fill={color}
                  />
                  <text
                    x={labelPlacements[item.key]?.x ?? item.pr.sx + 12}
                    y={labelPlacements[item.key]?.y ?? item.pr.sy + 4}
                    textAnchor={labelPlacements[item.key]?.anchor ?? 'start'}
                    className="gps-marker-label"
                  >
                    {label} ({fmt(item.sat.x)},{fmt(item.sat.y)},{fmt(item.sat.z)})
                  </text>
                </g>
              );
            }
            if (item.type === 'cand') {
              return (
                <g key={item.key}>
                  <circle
                    cx={item.pr.sx}
                    cy={item.pr.sy}
                    r="6"
                    fill="var(--bg-primary)"
                    stroke="var(--text-secondary)"
                    strokeWidth="2"
                  />
                  <text
                    x={labelPlacements[item.key]?.x ?? item.pr.sx + 9}
                    y={labelPlacements[item.key]?.y ?? item.pr.sy - 7}
                    textAnchor={labelPlacements[item.key]?.anchor ?? 'start'}
                    className="gps-axis-tick"
                  >
                    ({fmt(item.pt.x)},{fmt(item.pt.y)},{fmt(item.pt.z)})
                  </text>
                </g>
              );
            }
            if (item.type === 'solution') {
              return (
                <g key={item.key}>
                  <circle
                    cx={item.pr.sx}
                    cy={item.pr.sy}
                    r="11"
                    fill="var(--accent-subtle)"
                    stroke="var(--accent-primary)"
                    strokeWidth="2.2"
                  />
                  <circle cx={item.pr.sx} cy={item.pr.sy} r="4.5" fill="var(--accent-primary)" />
                </g>
              );
            }
            return (
              <g key={item.key}>
                <circle
                  cx={item.pr.sx}
                  cy={item.pr.sy}
                  r="6.5"
                  fill="var(--accent-primary)"
                  stroke="var(--bg-primary)"
                  strokeWidth="2"
                />
                <text
                  x={labelPlacements[item.key]?.x ?? item.pr.sx + 10}
                  y={labelPlacements[item.key]?.y ?? item.pr.sy + 14}
                  textAnchor={labelPlacements[item.key]?.anchor ?? 'start'}
                  className="gps-marker-label"
                >
                  P ({fmt(item.pt.x)},{fmt(item.pt.y)},{fmt(item.pt.z)})
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
