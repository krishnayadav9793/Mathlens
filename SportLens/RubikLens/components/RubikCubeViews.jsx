import React, { useState, useRef } from 'react';
import { Eye } from 'lucide-react';
import { COLOR_MAP, FACE_META } from '../utils/rubikCube';

const NET_LAYOUT = [
  { face: 'U', gridRow: 1, gridCol: 2 },
  { face: 'L', gridRow: 2, gridCol: 1 },
  { face: 'F', gridRow: 2, gridCol: 2 },
  { face: 'R', gridRow: 2, gridCol: 3 },
  { face: 'B', gridRow: 2, gridCol: 4 },
  { face: 'D', gridRow: 3, gridCol: 2 }
];

export function Rubik3DCubeView({
  cube,
  highlightKeys = new Set(),
  compact = false,
  initialRotX = -26,
  initialRotY = -36,
  title = 'Interactive 3D Cube',
  subtitle = 'Drag to orbit • Top = White (1), Front = Green (5), Right = Red (3)'
}) {
  const [showNumbers, setShowNumbers] = useState(true);
  const [rotX, setRotX] = useState(initialRotX);
  const [rotY, setRotY] = useState(initialRotY);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: initialRotX, baseY: initialRotY });

  const handlePointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: rotX,
      baseY: rotY
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setRotY(dragRef.current.baseY + dx * 0.6);
    setRotX(Math.max(-85, Math.min(85, dragRef.current.baseX - dy * 0.6)));
  };

  const handlePointerUp = (e) => {
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const renderFace = (faceKey) => (
    <div className="rubik-3d-grid">
      {cube[faceKey].map((row, r) =>
        row.map((val, c) => {
          const color = COLOR_MAP[val];
          const isHighlighted = highlightKeys.has(`${faceKey}-${r}-${c}`);
          return (
            <div
              key={`${faceKey}-${r}-${c}`}
              className={`rubik-3d-sticker ${isHighlighted ? 'changed' : ''}`}
              style={{
                backgroundColor: color.hex,
                color: color.darkTextHex,
                borderColor: color.borderHex
              }}
            >
              {showNumbers ? val : ''}
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="rubik-viz-inner">
      <div className="rubik-card-head compact">
        <div>
          <h3 className="rubik-card-title">{title}</h3>
          <p className="rubik-card-sub">{subtitle}</p>
        </div>
        <button
          type="button"
          className={`rubik-chip-toggle ${showNumbers ? 'active' : ''}`}
          onClick={() => setShowNumbers((s) => !s)}
          aria-pressed={showNumbers}
        >
          <Eye size={13} aria-hidden="true" />
          <span>{showNumbers ? 'Numbers On' : 'Colors Only'}</span>
        </button>
      </div>

      <div
        className={`rubik-3d-stage ${compact ? 'compact' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="region"
        aria-label={`${title}. Drag or use orbit buttons to rotate view.`}
      >
        <div
          className={`rubik-3d-cube ${compact ? 'compact' : ''}`}
          style={{ transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)` }}
        >
          <div className="rubik-3d-face face-F">{renderFace('F')}</div>
          <div className="rubik-3d-face face-B">{renderFace('B')}</div>
          <div className="rubik-3d-face face-R">{renderFace('R')}</div>
          <div className="rubik-3d-face face-L">{renderFace('L')}</div>
          <div className="rubik-3d-face face-U">{renderFace('U')}</div>
          <div className="rubik-3d-face face-D">{renderFace('D')}</div>
        </div>
      </div>

      <div className="rubik-orbit-bar">
        <button
          type="button"
          className="rubik-orbit-btn"
          onClick={() => {
            setRotX(-26);
            setRotY(-36);
          }}
        >
          Front-Top-Right (U, F, R)
        </button>
        <button
          type="button"
          className="rubik-orbit-btn"
          onClick={() => {
            setRotX(26);
            setRotY(144);
          }}
        >
          Back-Bottom-Left (D, B, L)
        </button>
        <button
          type="button"
          className="rubik-orbit-btn"
          onClick={() => setRotY((y) => y - 45)}
          aria-label="Orbit cube right"
        >
          Orbit ↻ 45°
        </button>
        <button
          type="button"
          className="rubik-orbit-btn"
          onClick={() => setRotY((y) => y + 45)}
          aria-label="Orbit cube left"
        >
          Orbit ↺ 45°
        </button>
      </div>
    </div>
  );
}

export function RubikUnfoldedNetView({
  cube,
  highlightKeys = new Set(),
  previewKeys = new Set(),
  highlightModeLabel = 'changed'
}) {
  return (
    <div className="rubik-net-scroll">
      <div className="rubik-net-grid">
        {NET_LAYOUT.map(({ face, gridRow, gridCol }) => {
          const meta = FACE_META[face];
          return (
            <div key={face} className="rubik-net-face" style={{ gridRow, gridColumn: gridCol }}>
              <div className="rubik-net-face-label">
                <strong>{face}</strong> ({meta.colorName})
              </div>
              <div className="rubik-net-cells">
                {cube[face].map((row, r) =>
                  row.map((val, c) => {
                    const col = COLOR_MAP[val];
                    const key = `${face}-${r}-${c}`;
                    const isHighlighted = highlightKeys.has(key);
                    const isPreview = previewKeys.has(key);
                    return (
                      <div
                        key={key}
                        className={`rubik-net-cell ${isHighlighted ? highlightModeLabel : ''} ${isPreview ? 'preview' : ''}`}
                        style={{
                          backgroundColor: col.hex,
                          color: col.darkTextHex,
                          borderColor: col.borderHex
                        }}
                        title={`${meta.name} [${r},${c}] = ${val} (${col.name})`}
                      >
                        {val}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RubikSixMatricesView({
  cube,
  highlightKeys = new Set(),
  previewKeys = new Set(),
  facesToRender = ['U', 'L', 'F', 'R', 'B', 'D'],
  compact = false
}) {
  return (
    <div className={`rubik-matrices-grid ${compact ? 'compact' : ''}`}>
      {facesToRender.map((faceKey) => {
        const meta = FACE_META[faceKey];
        const faceColor = COLOR_MAP[meta.colorId];
        return (
          <div key={faceKey} className="rubik-matrix-box">
            <div className="rubik-matrix-box-header">
              <span className="rubik-matrix-symbol">
                <span
                  className="rubik-color-dot"
                  style={{ backgroundColor: faceColor.hex, borderColor: faceColor.borderHex }}
                  aria-hidden="true"
                />
                <strong>{meta.matrixSymbol}</strong> ({faceKey} • {meta.colorName})
              </span>
              <span className="rubik-matrix-dim">3×3</span>
            </div>

            <div className="rubik-bracket-matrix" role="table" aria-label={`${meta.colorName} 3 by 3 matrix`}>
              <span className="rubik-bracket left" aria-hidden="true" />
              <div className="rubik-matrix-table">
                {cube[faceKey].map((row, r) => (
                  <div key={r} className="rubik-matrix-row" role="row">
                    {row.map((val, c) => {
                      const cellCol = COLOR_MAP[val];
                      const key = `${faceKey}-${r}-${c}`;
                      const isHighlighted = highlightKeys.has(key);
                      const isPreview = previewKeys.has(key);
                      return (
                        <span
                          key={c}
                          role="cell"
                          className={`rubik-matrix-cell ${compact ? 'small' : ''} ${isHighlighted ? 'changed' : ''} ${isPreview ? 'preview' : ''}`}
                          style={{
                            backgroundColor: `${cellCol.hex}26`,
                            borderColor: isHighlighted || isPreview ? 'var(--accent-primary)' : `${cellCol.borderHex}66`
                          }}
                        >
                          {val}
                        </span>
                      );
                    })}
                  </div>
                ))}
              </div>
              <span className="rubik-bracket right" aria-hidden="true" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
