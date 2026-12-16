import React, { useState, useMemo } from 'react';
import {
  Sliders,
  Layers,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  RotateCcw,
  Sparkles,
  Palette,
  Check
} from 'lucide-react';
import SuperpositionBoard from '../components/SuperpositionBoard.jsx';
import ArtSlider from '../components/ArtSlider.jsx';
import { getReadableTextColor } from '../utils/colorContrast.js';
import GridMatrixPanel, {
  MatrixAdditionHeader,
  ResultantMatrixCard,
  CommutativeProofCard
} from '../components/GridMatrixPanel.jsx';
import { formatCoord, roundCoord } from '../math/shapes.js';
import {
  BASIC_ADDITION_SHAPES,
  SHAPE_PALETTE,
  OVERLAP_PALETTE,
  SUPERPOSITION_PRESETS,
  computeSuperposition
} from '../math/shapeAddition.js';

const MATRIX_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function clonePresetShapes(preset) {
  return preset.shapes.map((s) => ({ ...s }));
}

export default function Module2Step1Superposition({ isAdvanced = false }) {
  const initialPreset = SUPERPOSITION_PRESETS[0];

  const [activePresetId, setActivePresetId] = useState(initialPreset.id);
  const [shapes, setShapes] = useState(() => clonePresetShapes(initialPreset));
  const [selectedShapeId, setSelectedShapeId] = useState(initialPreset.shapes[0].id);
  const [overlapColor, setOverlapColor] = useState(initialPreset.overlapColor);

  const [gridSize, setGridSize] = useState(15);
  const [viewMode, setViewMode] = useState('hybrid'); // 'hybrid' | 'grid' | 'art'
  const [showAxes, setShowAxes] = useState(true);
  const [showHandles, setShowHandles] = useState(true);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [showCommutativeProof, setShowCommutativeProof] = useState(false);

  const superposition = useMemo(
    () => computeSuperposition(shapes, gridSize),
    [shapes, gridSize]
  );

  const selectedShape = useMemo(
    () => shapes.find((s) => s.id === selectedShapeId) || shapes[0] || null,
    [shapes, selectedShapeId]
  );

  const handleLoadPreset = (preset) => {
    const nextShapes = clonePresetShapes(preset);
    setActivePresetId(preset.id);
    setShapes(nextShapes);
    setSelectedShapeId(nextShapes[0]?.id || '');
    setOverlapColor(preset.overlapColor || '#F59E0B');
  };

  const handleReset = () => {
    const preset =
      SUPERPOSITION_PRESETS.find((p) => p.id === activePresetId) || SUPERPOSITION_PRESETS[0];
    handleLoadPreset(preset);
  };

  const updateSelectedShape = (patch) => {
    if (!selectedShape) return;
    setShapes((prev) =>
      prev.map((s) => (s.id === selectedShape.id ? { ...s, ...patch } : s))
    );
  };

  const handleMoveShape = (id, coords) => {
    setShapes((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, x: roundCoord(coords[0], 2), y: roundCoord(coords[1], 2) }
          : s
      )
    );
  };

  const handleAddShape = (type = 'circle') => {
    if (shapes.length >= 10) return;
    const idx = shapes.length;
    const typeMeta = BASIC_ADDITION_SHAPES.find((t) => t.id === type) || BASIC_ADDITION_SHAPES[0];
    const color = SHAPE_PALETTE[idx % SHAPE_PALETTE.length].value;
    const offsetAngle = (idx * Math.PI) / 3;
    const newShape = {
      id: `shape-${Date.now()}-${idx}`,
      name: `${typeMeta.label} ${idx + 1}`,
      type,
      x: roundCoord(0.8 * Math.cos(offsetAngle), 2),
      y: roundCoord(0.8 * Math.sin(offsetAngle), 2),
      size: type === 'dot' ? 0.55 : 2.1,
      rotationDeg: 0,
      sides: 5,
      aspectRatio: 0.56,
      color,
      filled: type === 'dot',
      visible: true
    };
    setShapes((prev) => [...prev, newShape]);
    setSelectedShapeId(newShape.id);
  };

  const handleDuplicateSelected = () => {
    if (!selectedShape || shapes.length >= 10) return;
    const idx = shapes.length;
    const copy = {
      ...selectedShape,
      id: `shape-${Date.now()}-dup`,
      name: `${selectedShape.name} Copy`,
      x: roundCoord(Math.min(4.5, selectedShape.x + 0.75), 2),
      y: roundCoord(Math.min(4.5, selectedShape.y + 0.5), 2),
      color: SHAPE_PALETTE[idx % SHAPE_PALETTE.length].value
    };
    setShapes((prev) => [...prev, copy]);
    setSelectedShapeId(copy.id);
  };

  const handleRemoveShape = (id) => {
    if (shapes.length <= 1) return;
    setShapes((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (selectedShapeId === id) {
        setSelectedShapeId(next[0]?.id || '');
      }
      return next;
    });
  };

  const handleToggleVisible = (id) => {
    setShapes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, visible: s.visible === false } : s))
    );
  };

  const handleSwapFirstTwo = () => {
    setShapes((prev) => {
      if (prev.length < 2) return prev;
      const copy = [...prev];
      const first = copy[0];
      copy[0] = copy[1];
      copy[1] = first;
      return copy;
    });
  };

  return (
    <div className="art2-step-container">
      {/* Motif Presets Strip */}
      <div className="art2-presets-card">
        <div className="art2-presets-header">
          <span className="art-card-title">
            <Sparkles size={15} className="art-accent-icon" />
            <span>Artistic Superposition Motifs</span>
          </span>
          <span className="art2-preset-hint">
            Combine 2 or more shapes via common-grid matrix addition
          </span>
        </div>

        <div className="art2-preset-pills">
          {SUPERPOSITION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`art-shape-pill ${activePresetId === preset.id ? 'active' : ''}`}
              onClick={() => handleLoadPreset(preset)}
            >
              <span>{preset.label}</span>
              <span className="art2-pill-sub">{preset.subtitle}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Top Configuration & Composite Plane Workbench */}
      <div className="art2-top-workbench">
        {/* LEFT: Coordinate Superposition Canvas + Legend */}
        <section className="art-card" aria-label="Composite Coordinate Plane">
          <div className="art-card-header">
            <span className="art-card-title">
              <Palette size={16} className="art-accent-icon" />
              <span>Composite Coordinate Plane</span>
            </span>

            <div className="art-toggle-row">
              {[
                { id: 'hybrid', label: 'Hybrid' },
                { id: 'grid', label: 'Pixel Grid' },
                { id: 'art', label: 'Smooth Art' }
              ].map((vm) => (
                <button
                  key={vm.id}
                  type="button"
                  className={`art-mini-toggle ${viewMode === vm.id ? 'active' : ''}`}
                  onClick={() => setViewMode(vm.id)}
                >
                  {vm.label}
                </button>
              ))}
              <button
                type="button"
                className={`art-mini-toggle ${showAxes ? 'active' : ''}`}
                onClick={() => setShowAxes((v) => !v)}
              >
                Axes
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showHandles ? 'active' : ''}`}
                onClick={() => setShowHandles((v) => !v)}
              >
                Handles
              </button>
            </div>
          </div>

          <SuperpositionBoard
            superposition={superposition}
            allShapes={shapes}
            selectedShapeId={selectedShape?.id}
            overlapColor={overlapColor}
            viewMode={viewMode}
            showAxes={showAxes}
            showHandles={showHandles}
            hoveredCell={hoveredCell}
            onHoverCell={setHoveredCell}
            onSelectShape={setSelectedShapeId}
            onMoveShape={handleMoveShape}
          />

          {/* Colour Legend Bar */}
          <div className="art2-legend-strip">
            {superposition.layers.map((layer, idx) => (
              <span key={layer.shape.id} className="art2-legend-item">
                <span
                  className="art2-legend-swatch"
                  style={{ backgroundColor: layer.shape.color }}
                />
                <span>
                  {MATRIX_LETTERS[idx] || `M${idx + 1}`}: {layer.shape.name}
                </span>
              </span>
            ))}
            <span className="art2-legend-item overlap">
              <span
                className="art2-legend-swatch"
                style={{ backgroundColor: overlapColor }}
              />
              <span>Overlap (R ≥ 2): {superposition.overlapCellCount} px</span>
            </span>
          </div>
        </section>

        {/* RIGHT: Shape Layers + Transform & Colour Sliders */}
        <div className="art-right-col">
          {/* Shape Layers & Add Shape Card */}
          <section className="art-card" aria-label="Shape Layers Manager">
            <div className="art-card-header">
              <span className="art-card-title">
                <Layers size={16} className="art-accent-icon" />
                <span>Shape Layers ({shapes.length}/10)</span>
              </span>
              <button type="button" className="art-btn" onClick={handleReset}>
                <RotateCcw size={13} />
                <span>Reset Motif</span>
              </button>
            </div>

            {/* Layer List */}
            <div className="art2-layer-list">
              {shapes.map((shape, idx) => {
                const isSelected = shape.id === selectedShape?.id;
                const isVisible = shape.visible !== false;
                return (
                  <div
                    key={shape.id}
                    className={`art2-layer-row ${isSelected ? 'active' : ''} ${!isVisible ? 'hidden-layer' : ''}`}
                    onClick={() => setSelectedShapeId(shape.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedShapeId(shape.id);
                      }
                    }}
                  >
                    <div className="art2-layer-left">
                      <span
                        className="art2-layer-dot"
                        style={{ backgroundColor: shape.color }}
                      />
                      <span className="art2-layer-letter">
                        {MATRIX_LETTERS[idx] || `M${idx + 1}`}
                      </span>
                      <span className="art2-layer-name">{shape.name}</span>
                      <span className="art2-layer-coords">
                        ({formatCoord(shape.x)}, {formatCoord(shape.y)})
                      </span>
                    </div>

                    <div className="art2-layer-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="art2-icon-btn"
                        onClick={() => handleToggleVisible(shape.id)}
                        title={isVisible ? 'Hide shape' : 'Show shape'}
                        aria-label={isVisible ? 'Hide shape' : 'Show shape'}
                      >
                        {isVisible ? <Eye size={13} /> : <EyeOff size={13} />}
                      </button>
                      <button
                        type="button"
                        className="art2-icon-btn"
                        disabled={shapes.length <= 1}
                        onClick={() => handleRemoveShape(shape.id)}
                        title="Remove shape"
                        aria-label="Remove shape"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Add More Shapes */}
            <div className="art2-add-shape-box">
              <span className="art2-sub-label">+ Add Another Shape (2+ Superposition)</span>
              <div className="art-action-row">
                {BASIC_ADDITION_SHAPES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="art-btn"
                    disabled={shapes.length >= 10}
                    onClick={() => handleAddShape(item.id)}
                  >
                    <Plus size={12} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Selected Shape Controls Card */}
          {selectedShape && (
            <section className="art-card" aria-label="Selected Shape Transform & Colour Controls">
              <div className="art-card-header">
                <span className="art-card-title">
                  <Sliders size={16} className="art-accent-icon" />
                  <span
                    className="art2-layer-dot"
                    style={{ backgroundColor: selectedShape.color }}
                  />
                  <span>Edit: {selectedShape.name}</span>
                </span>
                <button
                  type="button"
                  className="art-btn"
                  disabled={shapes.length >= 10}
                  onClick={handleDuplicateSelected}
                >
                  <Copy size={13} />
                  <span>Duplicate</span>
                </button>
              </div>

              {/* Shape Type + Fill Toggle */}
              <div className="art2-type-row">
                <select
                  className="art2-select"
                  value={selectedShape.type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    const meta = BASIC_ADDITION_SHAPES.find((t) => t.id === nextType);
                    updateSelectedShape({
                      type: nextType,
                      name: meta ? meta.label : selectedShape.name,
                      filled: nextType === 'dot'
                    });
                  }}
                  aria-label="Shape geometry type"
                >
                  {BASIC_ADDITION_SHAPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className={`art-mini-toggle ${selectedShape.filled ? 'active' : ''}`}
                  onClick={() => updateSelectedShape({ filled: !selectedShape.filled })}
                >
                  {selectedShape.filled ? 'Filled Region' : 'Outline Only'}
                </button>
              </div>

              {/* Position X */}
              <ArtSlider
                label="Position X"
                valueDisplay={`x = ${formatCoord(selectedShape.x)}`}
                min={-5}
                max={5}
                step={0.25}
                value={selectedShape.x}
                onChange={(val) => updateSelectedShape({ x: val })}
                ariaLabel="Shape X position"
              />

              {/* Position Y */}
              <ArtSlider
                label="Position Y"
                valueDisplay={`y = ${formatCoord(selectedShape.y)}`}
                min={-5}
                max={5}
                step={0.25}
                value={selectedShape.y}
                onChange={(val) => updateSelectedShape({ y: val })}
                ariaLabel="Shape Y position"
              />

              {/* Size / Radius */}
              <ArtSlider
                label="Size (Radius)"
                valueDisplay={`r = ${formatCoord(selectedShape.size)}`}
                min={0.3}
                max={5}
                step={0.1}
                value={selectedShape.size}
                onChange={(val) => updateSelectedShape({ size: val })}
                ariaLabel="Shape size"
              />

              {/* Orientation Angle */}
              <ArtSlider
                label="Orientation (Angle θ)"
                valueDisplay={`${Math.round(selectedShape.rotationDeg)}°`}
                min={0}
                max={360}
                step={5}
                value={selectedShape.rotationDeg}
                onChange={(val) => updateSelectedShape({ rotationDeg: val })}
                ariaLabel="Shape orientation angle"
              />

              {/* Polygon Sides if Polygon */}
              {selectedShape.type === 'polygon' && (
                <ArtSlider
                  label="Polygon Sides"
                  valueDisplay={`${selectedShape.sides || 5} sides`}
                  min={3}
                  max={10}
                  step={1}
                  value={selectedShape.sides || 5}
                  onChange={(val) => updateSelectedShape({ sides: val })}
                  ariaLabel="Polygon sides"
                />
              )}

              {/* Ellipse Aspect Ratio if Ellipse */}
              {selectedShape.type === 'ellipse' && (
                <ArtSlider
                  label="Ellipse Aspect Ratio"
                  valueDisplay={formatCoord(selectedShape.aspectRatio || 0.56)}
                  min={0.25}
                  max={0.95}
                  step={0.05}
                  value={selectedShape.aspectRatio || 0.56}
                  onChange={(val) => updateSelectedShape({ aspectRatio: val })}
                  ariaLabel="Ellipse aspect ratio"
                />
              )}

              {/* Shape Colour & Overlap Region Colour */}
              <div className="art2-color-section">
                <div className="art2-color-block">
                  <div className="art2-color-header">
                    <span className="art2-sub-label">Shape Colour</span>
                    <span className="art2-color-hex-pill">
                      <span
                        className="art2-color-hex-dot"
                        style={{ backgroundColor: selectedShape.color }}
                      />
                      <span>
                        {SHAPE_PALETTE.find(
                          (c) => c.value.toLowerCase() === selectedShape.color.toLowerCase()
                        )?.name || selectedShape.color.toUpperCase()}
                      </span>
                    </span>
                  </div>
                  <div className="art2-swatch-row">
                    {SHAPE_PALETTE.map((c) => {
                      const isActive = selectedShape.color.toLowerCase() === c.value.toLowerCase();
                      return (
                        <button
                          key={c.value}
                          type="button"
                          className={`art2-swatch-btn ${isActive ? 'active' : ''}`}
                          style={{
                            backgroundColor: c.value,
                            color: getReadableTextColor(c.value)
                          }}
                          onClick={() => updateSelectedShape({ color: c.value })}
                          title={c.name}
                          aria-label={`Set shape colour to ${c.name}`}
                          aria-pressed={isActive}
                        >
                          {isActive && <Check size={13} strokeWidth={3} />}
                        </button>
                      );
                    })}
                    <label
                      className="art2-custom-color-pill"
                      title="Pick custom shape colour"
                    >
                      <span
                        className="art2-custom-color-preview"
                        style={{ backgroundColor: selectedShape.color }}
                      />
                      <span>Custom</span>
                      <input
                        type="color"
                        className="art2-color-native"
                        value={selectedShape.color}
                        onChange={(e) => updateSelectedShape({ color: e.target.value })}
                        aria-label="Custom shape colour"
                      />
                    </label>
                  </div>
                </div>

                <div className="art2-color-block">
                  <div className="art2-color-header">
                    <span className="art2-sub-label">Overlap Region Colour (R ≥ 2)</span>
                    <span className="art2-color-hex-pill">
                      <span
                        className="art2-color-hex-dot"
                        style={{ backgroundColor: overlapColor }}
                      />
                      <span>
                        {OVERLAP_PALETTE.find(
                          (c) => c.value.toLowerCase() === overlapColor.toLowerCase()
                        )?.name || overlapColor.toUpperCase()}
                      </span>
                    </span>
                  </div>
                  <div className="art2-swatch-row">
                    {OVERLAP_PALETTE.map((c) => {
                      const isActive = overlapColor.toLowerCase() === c.value.toLowerCase();
                      return (
                        <button
                          key={c.value}
                          type="button"
                          className={`art2-swatch-btn ${isActive ? 'active' : ''}`}
                          style={{
                            backgroundColor: c.value,
                            color: getReadableTextColor(c.value)
                          }}
                          onClick={() => setOverlapColor(c.value)}
                          title={c.name}
                          aria-label={`Set overlap colour to ${c.name}`}
                          aria-pressed={isActive}
                        >
                          {isActive && <Check size={13} strokeWidth={3} />}
                        </button>
                      );
                    })}
                    <label
                      className="art2-custom-color-pill"
                      title="Pick custom overlap colour"
                    >
                      <span
                        className="art2-custom-color-preview"
                        style={{ backgroundColor: overlapColor }}
                      />
                      <span>Custom</span>
                      <input
                        type="color"
                        className="art2-color-native"
                        value={overlapColor}
                        onChange={(e) => setOverlapColor(e.target.value)}
                        aria-label="Custom overlap colour"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Grid Resolution Control */}
              <div className="art2-grid-res-row">
                <span className="art2-sub-label">Common Pixel Grid Size</span>
                <div className="art-toggle-row">
                  {[11, 15, 19].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`art-mini-toggle ${gridSize === sz ? 'active' : ''}`}
                      onClick={() => setGridSize(sz)}
                    >
                      {sz} × {sz}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Matrix Addition Formula Bar */}
      <MatrixAdditionHeader
        superposition={superposition}
        overlapColor={overlapColor}
        hoveredCell={hoveredCell}
        onSwapOrder={handleSwapFirstTwo}
        showCommutativeProof={showCommutativeProof}
        onToggleCommutativeProof={() => setShowCommutativeProof((v) => !v)}
      />

      {/* Balanced 40% / 60% Matrix Comparison Workspace: Inputs (Left) + Resultant R (Right) */}
      <div className="art2-matrix-split">
        <div className="art2-matrix-left">
          <GridMatrixPanel
            superposition={superposition}
            overlapColor={overlapColor}
            hoveredCell={hoveredCell}
            onHoverCell={setHoveredCell}
            onSwapOrder={handleSwapFirstTwo}
            isAdvanced={isAdvanced}
            showResultant={false}
            showHeader={false}
            showFormula={false}
            showInspector={false}
            showCommutativeProof={showCommutativeProof}
            onToggleCommutativeProof={() => setShowCommutativeProof((v) => !v)}
          />
        </div>

        <div className="art2-matrix-right">
          <ResultantMatrixCard
            superposition={superposition}
            overlapColor={overlapColor}
            hoveredCell={hoveredCell}
            onHoverCell={setHoveredCell}
          />
        </div>
      </div>

      {/* Optional Full-Width Commutative Property Proof (A + B = B + A) */}
      {showCommutativeProof && (
        <CommutativeProofCard
          superposition={superposition}
          overlapColor={overlapColor}
          hoveredCell={hoveredCell}
          onHoverCell={setHoveredCell}
          isAdvanced={isAdvanced}
        />
      )}
    </div>
  );
}
