import React, { useState, useMemo } from 'react';
import { Grid, CheckCircle2, ArrowLeftRight, Sparkles } from 'lucide-react';
import { MathView } from '../../shared/ui/MathView.jsx';
import { getReadableTextColor } from '../utils/colorContrast.js';

const MATRIX_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function buildInspectedCellText(hoveredCell, layers, resultantMatrix) {
  if (!hoveredCell || layers.length === 0) return null;
  const { row, col } = hoveredCell;
  const terms = layers.map(
    (l, idx) => `${MATRIX_LETTERS[idx] || `M${idx + 1}`}[${row},${col}]=${l.matrix[row]?.[col] ?? 0}`
  );
  const total = resultantMatrix[row]?.[col] ?? 0;
  return `${terms.join(' + ')}  ⟹  R[${row},${col}] = ${total}`;
}

const MiniGridMatrix = React.memo(function MiniGridMatrix({
  title,
  subtitle,
  matrix,
  gridSize,
  color,
  overlapColor,
  contributorsGrid,
  isResultant = false,
  hoveredCell,
  onHoverCell
}) {
  return (
    <div className={`art2-matrix-card ${isResultant ? 'resultant' : ''}`}>
      <div className="art2-matrix-card-top">
        <span className="art2-matrix-name" style={!isResultant && color ? { color } : undefined}>
          {title}
        </span>
        {subtitle && <span className="art2-matrix-sub">{subtitle}</span>}
      </div>

      <div
        className="art2-pixel-matrix"
        style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        role="grid"
        aria-label={title}
      >
        {matrix.map((rowArr, r) =>
          rowArr.map((val, c) => {
            const isHovered = hoveredCell && hoveredCell.row === r && hoveredCell.col === c;
            let bg;
            let fg;
            let opacity;

            if (isResultant && contributorsGrid) {
              const owners = contributorsGrid[r][c] || [];
              if (owners.length === 1) {
                bg = color?.[owners[0]] || '#3B82F6';
                fg = getReadableTextColor(bg);
                opacity = 0.92;
              } else if (owners.length >= 2) {
                bg = overlapColor || '#F59E0B';
                fg = getReadableTextColor(bg);
                opacity = 1;
              }
            } else if (val > 0) {
              bg = color || '#60A5FA';
              fg = getReadableTextColor(bg);
              opacity = 0.94;
            }

            return (
              <div
                key={`${r}-${c}`}
                className={`art2-pixel-cell ${isHovered ? 'hovered' : ''} ${val > 0 ? 'active' : ''}`}
                style={
                  val > 0 && bg
                    ? {
                        backgroundColor: bg,
                        color: fg,
                        opacity
                      }
                    : undefined
                }
                onMouseEnter={() => onHoverCell?.({ row: r, col: c })}
                onMouseLeave={() => onHoverCell?.(null)}
                title={`[${r}, ${c}] = ${val}`}
              >
                {gridSize <= 17 ? val : val > 0 ? val : '·'}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});

export function ResultantMatrixCard({
  superposition,
  overlapColor = '#F59E0B',
  hoveredCell,
  onHoverCell
}) {
  const {
    gridSize,
    layers,
    resultantMatrix,
    contributorsGrid,
    overlapCellCount,
    totalOccupiedCells
  } = superposition;

  const layerColors = layers.map((l) => l.shape.color);
  const sumExpr = layers.map((_, i) => MATRIX_LETTERS[i] || `M${i + 1}`).join(' + ');
  const inspectedCellText = buildInspectedCellText(hoveredCell, layers, resultantMatrix);

  return (
    <section className="art-card art2-resultant-card" aria-label="Resultant Matrix R">
      <div className="art-card-header">
        <span className="art-card-title">
          <Sparkles size={16} className="art-accent-icon" />
          <span>Resultant Matrix R</span>
        </span>
        <span className="badge-tag-mini">
          {layers.length > 0 ? `R = ${sumExpr}` : 'R = 0'}
        </span>
      </div>

      <div className="art2-cell-inspector">
        {inspectedCellText ? (
          <span className="art2-cell-eq">{inspectedCellText}</span>
        ) : (
          <span>
            <strong>0</strong> = Empty • <strong>1</strong> = Single Shape •{' '}
            <strong style={{ color: overlapColor }}>2+</strong> = Overlap ({totalOccupiedCells} active,{' '}
            <strong style={{ color: overlapColor }}>{overlapCellCount}</strong> overlap)
          </span>
        )}
      </div>

      {layers.length === 0 ? (
        <div className="art-insight-box">
          Enable or add at least one visible shape to compute Resultant Matrix R.
        </div>
      ) : (
        <div className="art2-matrices-showcase">
          <div className="art2-resultant-matrix-wrap">
            <MiniGridMatrix
              title="Sum Matrix R"
              subtitle={`${gridSize} × ${gridSize} (${totalOccupiedCells} px)`}
              matrix={resultantMatrix}
              gridSize={gridSize}
              color={layerColors}
              overlapColor={overlapColor}
              contributorsGrid={contributorsGrid}
              isResultant
              hoveredCell={hoveredCell}
              onHoverCell={onHoverCell}
            />
          </div>

          <div className="art2-legend-strip art2-input-summary-strip">
            <span className="art2-legend-item overlap">
              <span
                className="art2-legend-swatch"
                style={{ backgroundColor: overlapColor }}
              />
              <span>
                Overlap (R ≥ 2): <strong>{overlapCellCount}</strong> px
              </span>
            </span>
            <span className="art2-legend-item">
              Active: <strong>{totalOccupiedCells}</strong> px
            </span>
            <span className="art2-legend-item" style={{ marginLeft: 'auto' }}>
              Size: <strong>{gridSize} × {gridSize}</strong>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}

export function CommutativeProofCard({
  superposition,
  overlapColor = '#F59E0B',
  hoveredCell,
  onHoverCell,
  isAdvanced = false
}) {
  const { gridSize, layers, commutativityVerified, sumAB, sumBA } = superposition;
  const layer0Matrix = layers[0]?.matrix;
  const layer1Matrix = layers[1]?.matrix;

  const contribAB = useMemo(() => {
    if (!sumAB || !layer0Matrix || !layer1Matrix) return null;
    return sumAB.map((row, r) =>
      row.map((_, c) => {
        const arr = [];
        if (layer0Matrix[r][c] > 0) arr.push(0);
        if (layer1Matrix[r][c] > 0) arr.push(1);
        return arr;
      })
    );
  }, [sumAB, layer0Matrix, layer1Matrix]);

  const contribBA = useMemo(() => {
    if (!sumBA || !layer0Matrix || !layer1Matrix) return null;
    return sumBA.map((row, r) =>
      row.map((_, c) => {
        const arr = [];
        if (layer1Matrix[r][c] > 0) arr.push(0);
        if (layer0Matrix[r][c] > 0) arr.push(1);
        return arr;
      })
    );
  }, [sumBA, layer0Matrix, layer1Matrix]);

  if (layers.length < 2 || !sumAB || !sumBA) return null;

  return (
    <section className="art-card art2-commutative-section" aria-label="Commutative Property Proof">
      <div className="art2-commutative-box">
        <div className="art2-commutative-header">
          <span className="art2-commutative-title">
            <CheckCircle2 size={15} className="art-success-icon" />
            <span>
              Commutative Property Through Art: <strong>A + B = B + A</strong>
            </span>
          </span>
          <span className="art2-verified-pill">
            {commutativityVerified ? 'Verified Identical (100%)' : 'Mismatch'}
          </span>
        </div>

        <p className="art2-commutative-desc">
          {isAdvanced
            ? 'Because matrix addition is commutative entry-wise, (A + B)ᵢ,ⱼ = Aᵢ,ⱼ + Bᵢ,ⱼ = Bᵢ,ⱼ + Aᵢ,ⱼ = (B + A)ᵢ,ⱼ for all (i, j), the composite pattern is invariant under addition order.'
            : 'Adding Shape A first and Shape B second produces the exact same numbers and visual art as adding Shape B first and Shape A second!'}
        </p>

        <div className="art2-commutative-pair">
          <MiniGridMatrix
            title="Order 1: A + B"
            subtitle={`${layers[0].shape.name} + ${layers[1].shape.name}`}
            matrix={sumAB}
            gridSize={gridSize}
            color={[layers[0].shape.color, layers[1].shape.color]}
            overlapColor={overlapColor}
            contributorsGrid={contribAB}
            isResultant
            hoveredCell={hoveredCell}
            onHoverCell={onHoverCell}
          />
          <MiniGridMatrix
            title="Order 2: B + A"
            subtitle={`${layers[1].shape.name} + ${layers[0].shape.name}`}
            matrix={sumBA}
            gridSize={gridSize}
            color={[layers[1].shape.color, layers[0].shape.color]}
            overlapColor={overlapColor}
            contributorsGrid={contribBA}
            isResultant
            hoveredCell={hoveredCell}
            onHoverCell={onHoverCell}
          />
        </div>
      </div>
    </section>
  );
}

export function MatrixAdditionHeader({
  superposition,
  overlapColor = '#F59E0B',
  hoveredCell,
  onSwapOrder,
  showCommutativeProof = false,
  onToggleCommutativeProof
}) {
  const {
    gridSize,
    layers,
    resultantMatrix,
    overlapCellCount,
    totalOccupiedCells
  } = superposition;

  const formulaExpr =
    layers.length > 0
      ? `R = ${layers.map((_, idx) => MATRIX_LETTERS[idx] || `M_{${idx + 1}}`).join(' + ')} \\in \\mathbb{Z}^{${gridSize} \\times ${gridSize}}`
      : `R = \\mathbf{0} \\in \\mathbb{Z}^{${gridSize} \\times ${gridSize}}`;

  const inspectedCellText = buildInspectedCellText(hoveredCell, layers, resultantMatrix);

  return (
    <section className="art-card art2-formula-header-card" aria-label="Matrix Addition Formula and Controls">
      <div className="art-card-header">
        <span className="art-card-title">
          <Grid size={16} className="art-accent-icon" />
          <span>Matrix Addition Formula &amp; Controls</span>
        </span>

        <div className="art-toggle-row">
          {layers.length >= 2 && (
            <>
              <button
                type="button"
                className="art-mini-toggle"
                onClick={onSwapOrder}
                title="Swap order of first two shapes to verify A + B = B + A"
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                  <ArrowLeftRight size={12} />
                  <span>Swap A ⇄ B</span>
                </span>
              </button>
              <button
                type="button"
                className={`art-mini-toggle ${showCommutativeProof ? 'active' : ''}`}
                onClick={onToggleCommutativeProof}
              >
                A + B = B + A
              </button>
            </>
          )}
          <span className="badge-tag-mini">{gridSize} × {gridSize} Grid</span>
        </div>
      </div>

      <div className="art2-formula-inspector-row">
        <div className="art-matrix-formula-box">
          <MathView math={formulaExpr} displayMode={true} />
        </div>

        <div className="art2-cell-inspector">
          {inspectedCellText ? (
            <span className="art2-cell-eq">{inspectedCellText}</span>
          ) : (
            <span>
              Hover any cell below to inspect element-wise addition •{' '}
              <strong>{totalOccupiedCells}</strong> active cells,{' '}
              <strong style={{ color: overlapColor }}>{overlapCellCount}</strong> overlapping cells
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export default function GridMatrixPanel({
  superposition,
  overlapColor = '#F59E0B',
  hoveredCell,
  onHoverCell,
  onSwapOrder,
  isAdvanced = false,
  showResultant = true,
  showHeader = true,
  showFormula = true,
  showInspector = true,
  showCommutativeProof: controlledShowProof,
  onToggleCommutativeProof
}) {
  const [internalShowProof, setInternalShowProof] = useState(false);
  const showCommutativeProof =
    controlledShowProof !== undefined ? controlledShowProof : internalShowProof;
  const toggleCommutativeProof = () => {
    if (onToggleCommutativeProof) {
      onToggleCommutativeProof();
    } else {
      setInternalShowProof((v) => !v);
    }
  };

  const {
    gridSize,
    layers,
    resultantMatrix,
    contributorsGrid,
    overlapCellCount,
    totalOccupiedCells,
    commutativityVerified,
    sumAB,
    sumBA
  } = superposition;

  const layerColors = layers.map((l) => l.shape.color);
  const formulaExpr =
    layers.length > 0
      ? `R = ${layers.map((_, idx) => MATRIX_LETTERS[idx] || `M_{${idx + 1}}`).join(' + ')} \\in \\mathbb{Z}^{${gridSize} \\times ${gridSize}}`
      : `R = \\mathbf{0} \\in \\mathbb{Z}^{${gridSize} \\times ${gridSize}}`;

  const inspectedCellText = buildInspectedCellText(hoveredCell, layers, resultantMatrix);

  return (
    <section className="art-card art2-input-matrices-card" aria-label="Common Pixel Grid Matrices">
      <div className="art-card-header">
        <span className="art-card-title">
          <Grid size={16} className="art-accent-icon" />
          <span>
            {showResultant
              ? 'Individual & Resultant Pixel Matrices'
              : `Input Matrices (${layers.map((_, i) => MATRIX_LETTERS[i] || `M${i + 1}`).join(', ') || 'None'})`}
          </span>
        </span>

        {showHeader ? (
          <div className="art-toggle-row">
            {layers.length >= 2 && (
              <>
                <button
                  type="button"
                  className="art-mini-toggle"
                  onClick={onSwapOrder}
                  title="Swap order of first two shapes to verify A + B = B + A"
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.28rem' }}>
                    <ArrowLeftRight size={12} />
                    <span>Swap A ⇄ B</span>
                  </span>
                </button>
                <button
                  type="button"
                  className={`art-mini-toggle ${showCommutativeProof ? 'active' : ''}`}
                  onClick={toggleCommutativeProof}
                >
                  A + B = B + A
                </button>
              </>
            )}
            <span className="badge-tag-mini">{gridSize} × {gridSize} Grid</span>
          </div>
        ) : (
          <span className="badge-tag-mini">{layers.length} {layers.length === 1 ? 'Layer' : 'Layers'}</span>
        )}
      </div>

      {/* Live Equation Banner */}
      {showFormula && (
        <div className="art-matrix-formula-box">
          <MathView math={formulaExpr} displayMode={true} />
        </div>
      )}

      {/* Cell Addition Inspector Bar */}
      {showInspector ? (
        <div className="art2-cell-inspector">
          {inspectedCellText ? (
            <span className="art2-cell-eq">{inspectedCellText}</span>
          ) : (
            <span>
              Hover any cell below to inspect element-wise addition •{' '}
              <strong>{totalOccupiedCells}</strong> active cells,{' '}
              <strong style={{ color: overlapColor }}>{overlapCellCount}</strong> overlapping cells
            </span>
          )}
        </div>
      ) : (
        <div className="art2-cell-inspector">
          {inspectedCellText ? (
            <span className="art2-cell-eq">{inspectedCellText}</span>
          ) : (
            <span>
              <strong>1</strong> = Shape pixel • <strong>0</strong> = Empty • Equal{' '}
              <strong>{gridSize} × {gridSize}</strong> binary grids
            </span>
          )}
        </div>
      )}

      {/* Individual Matrices */}
      {layers.length === 0 ? (
        <div className="art-insight-box">
          Enable or add at least one visible shape to inspect its {gridSize} × {gridSize} matrix.
        </div>
      ) : (
        <div className="art2-matrices-showcase">
          <div
            className={`art2-individual-matrices-grid ${
              layers.length === 1 ? 'single-layer' : ''
            }`}
          >
            {layers.map((layer, idx) => (
              <MiniGridMatrix
                key={layer.shape.id}
                title={`Matrix ${MATRIX_LETTERS[idx] || `M${idx + 1}`}`}
                subtitle={`${layer.shape.name} (${layer.activeCells} px)`}
                matrix={layer.matrix}
                gridSize={gridSize}
                color={layer.shape.color}
                hoveredCell={hoveredCell}
                onHoverCell={onHoverCell}
              />
            ))}
          </div>

          {!showResultant && (
            <div className="art2-legend-strip art2-input-summary-strip">
              {layers.map((layer, idx) => (
                <span key={`sum-leg-${layer.shape.id}`} className="art2-legend-item">
                  <span
                    className="art2-legend-swatch"
                    style={{ backgroundColor: layer.shape.color }}
                  />
                  <span>
                    {MATRIX_LETTERS[idx] || `M${idx + 1}`}: <strong>{layer.activeCells}</strong> px
                  </span>
                </span>
              ))}
              <span className="art2-legend-item" style={{ marginLeft: 'auto' }}>
                Size: <strong>{gridSize} × {gridSize}</strong>
              </span>
            </div>
          )}

          {showResultant && (
            <>
              <div className="art2-sum-divider">
                <span className="art2-sum-badge">
                  = Resultant Matrix R ({layers.map((_, i) => MATRIX_LETTERS[i] || `M${i + 1}`).join(' + ')})
                </span>
              </div>

              <MiniGridMatrix
                title="Resultant Matrix R"
                subtitle={`0 = Empty • 1 = Single Shape • 2+ = Overlap`}
                matrix={resultantMatrix}
                gridSize={gridSize}
                color={layerColors}
                overlapColor={overlapColor}
                contributorsGrid={contributorsGrid}
                isResultant
                hoveredCell={hoveredCell}
                onHoverCell={onHoverCell}
              />
            </>
          )}
        </div>
      )}

      {/* Inline Commutative Proof only when Resultant isn't split out */}
      {showResultant && showCommutativeProof && layers.length >= 2 && sumAB && sumBA && (
        <div className="art2-commutative-box">
          <div className="art2-commutative-header">
            <span className="art2-commutative-title">
              <CheckCircle2 size={15} className="art-success-icon" />
              <span>
                Commutative Property Through Art: <strong>A + B = B + A</strong>
              </span>
            </span>
            <span className="art2-verified-pill">
              {commutativityVerified ? 'Verified Identical (100%)' : 'Mismatch'}
            </span>
          </div>

          <p className="art2-commutative-desc">
            {isAdvanced
              ? 'Because matrix addition is commutative entry-wise, (A + B)ᵢ,ⱼ = Aᵢ,ⱼ + Bᵢ,ⱼ = Bᵢ,ⱼ + Aᵢ,ⱼ = (B + A)ᵢ,ⱼ for all (i, j), the composite pattern is invariant under addition order.'
              : 'Adding Shape A first and Shape B second produces the exact same numbers and visual art as adding Shape B first and Shape A second!'}
          </p>

          <div className="art2-commutative-pair">
            <MiniGridMatrix
              title="Order 1: A + B"
              subtitle={`${layers[0].shape.name} + ${layers[1].shape.name}`}
              matrix={sumAB}
              gridSize={gridSize}
              color={[layers[0].shape.color, layers[1].shape.color]}
              overlapColor={overlapColor}
              contributorsGrid={sumAB.map((row, r) =>
                row.map((_, c) => {
                  const arr = [];
                  if (layers[0].matrix[r][c] > 0) arr.push(0);
                  if (layers[1].matrix[r][c] > 0) arr.push(1);
                  return arr;
                })
              )}
              isResultant
              hoveredCell={hoveredCell}
              onHoverCell={onHoverCell}
            />
            <MiniGridMatrix
              title="Order 2: B + A"
              subtitle={`${layers[1].shape.name} + ${layers[0].shape.name}`}
              matrix={sumBA}
              gridSize={gridSize}
              color={[layers[1].shape.color, layers[0].shape.color]}
              overlapColor={overlapColor}
              contributorsGrid={sumBA.map((row, r) =>
                row.map((_, c) => {
                  const arr = [];
                  if (layers[1].matrix[r][c] > 0) arr.push(0);
                  if (layers[0].matrix[r][c] > 0) arr.push(1);
                  return arr;
                })
              )}
              isResultant
              hoveredCell={hoveredCell}
              onHoverCell={onHoverCell}
            />
          </div>
        </div>
      )}
    </section>
  );
}
