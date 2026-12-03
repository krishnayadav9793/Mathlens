import React from 'react';
import { MathView, renderFormattedContent } from './MathView';

export function FormulaViewer({ formula, explanation, label, className = '' }) {
  return (
    <div className={`math-equation-card ${className}`}>
      {label && (
        <div className="math-card-header">
          <span className="math-card-label">{label}</span>
        </div>
      )}
      <div className="math-card-equation-box">
        <MathView math={formula} displayMode={true} />
      </div>
      {explanation && (
        <div className="math-card-interpretation">
          {renderFormattedContent(explanation)}
        </div>
      )}
    </div>
  );
}

export default FormulaViewer;
