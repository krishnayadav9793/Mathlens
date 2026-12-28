import React from 'react';
import { MathView } from '../../shared/ui/MathView.jsx';
import {
  determinant2x2,
  isAreaPreserving,
  isShapePreserving,
  roundVal,
  toLatexMatrix
} from '../math/matrixOps.js';

/**
 * Displays live KaTeX coordinate/transformation matrices plus determinant & preservation badges.
 */
export function MatrixReadoutPanel({
  title = 'Matrix Representation',
  matrixLabel = 'A',
  matrix = null,
  transformLabel = 'M',
  transformMatrix = null,
  edges = null,
  maxCols = 14
}) {
  const det = transformMatrix ? determinant2x2(transformMatrix) : null;
  const areaOk = transformMatrix ? isAreaPreserving(transformMatrix) : false;
  const shapeOk = transformMatrix ? isShapePreserving(transformMatrix) : false;

  return (
    <div className="logo-panel-box">
      <div className="logo-panel-header">
        <span className="logo-panel-title">{title}</span>
        {transformMatrix && (
          <div className="logo-inline-badges">
            <span className="badge-tag-mini">det({transformLabel}) = {roundVal(det, 3)}</span>
            <span className={`logo-status-pill ${areaOk ? 'ok' : 'warn'}`}>
              {areaOk ? 'Area preserved' : `Area ×${roundVal(Math.abs(det), 2)}`}
            </span>
            <span className={`logo-status-pill ${shapeOk ? 'ok' : 'warn'}`}>
              {shapeOk ? 'Shape preserved' : 'Shape distorted'}
            </span>
          </div>
        )}
      </div>

      {transformMatrix && (
        <div className="logo-formula-row">
          <MathView math={`${transformLabel} = ${toLatexMatrix(transformMatrix, 2, 4)}`} />
        </div>
      )}

      {matrix && (
        <div className="logo-formula-row">
          <MathView math={`${matrixLabel} = ${toLatexMatrix(matrix, 2, maxCols)}`} />
          {matrix[0]?.length > maxCols && (
            <span className="logo-muted-note">
              Showing first {maxCols} of {matrix[0].length} columns
            </span>
          )}
        </div>
      )}

      {edges && edges.length > 0 && (
        <div className="logo-edge-list">
          <span className="logo-muted-note">Connectivity ({edges.length} segments): </span>
          <span>
            {edges
              .slice(0, 12)
              .map(([a, b]) => `(P${a + 1}, P${b + 1})`)
              .join(', ')}
            {edges.length > 12 ? ', …' : ''}
          </span>
        </div>
      )}
    </div>
  );
}

export default MatrixReadoutPanel;
