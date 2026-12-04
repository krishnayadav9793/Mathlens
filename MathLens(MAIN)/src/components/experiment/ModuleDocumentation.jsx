import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Calculator,
  Compass,
  CheckCircle2,
  Copy,
  Check,
  Eye,
  Layers,
  HelpCircle
} from 'lucide-react';
import { MODULE_DOCUMENTATION } from '../../data/moduleDocumentation';
import {
  MathView,
  formatMathText,
  renderFormattedContent,
  MathEquationCard
} from '../math/MathView';

export { MathView, formatMathText, renderFormattedContent, MathEquationCard };

/**
 * Parses and splits subsection body text into clear paragraphs and bullet points.
 */
function renderSubsectionContent(content) {
  if (!content) return null;
  const lines = content.split('\n');
  const paragraphs = [];
  const bullets = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('•')) {
      bullets.push(trimmed.replace(/^•\s*/, ''));
    } else if (trimmed.length > 0) {
      paragraphs.push(trimmed);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
      {paragraphs.map((p, pIdx) => (
        <p key={pIdx} className="docs-prose" style={{ margin: 0 }}>
          {renderFormattedContent(p)}
        </p>
      ))}
      {bullets.length > 0 && (
        <ul style={{ margin: '0.45rem 0 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {bullets.map((b, bIdx) => (
            <li key={bIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              <span style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: '0.8rem', marginTop: '0.05rem' }}>•</span>
              <span>{renderFormattedContent(b)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Splits a compound LaTeX formula string on top-level `\quad` delimiters
 * unless the `\quad` precedes qualifying text like `\text{for}`, `\text{where}`, or `\text{vs}`.
 */
function splitCompoundFormula(formula) {
  if (!formula || !formula.includes('\\quad')) return [formula];
  // Do not split inside environments like \begin{cases}...\end{cases}
  if (formula.includes('\\begin{cases}')) return [formula];

  const rawParts = formula.split(/(?:,\s*)?\\quad\s*/).filter(Boolean);
  const merged = [];

  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // Merge trailing condition/qualifier clauses back onto the previous formula
    if (
      merged.length > 0 &&
      /^(\\text\{(for|where|vs|with|if)\b|\(|\\;)/.test(trimmed)
    ) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} \\quad ${trimmed}`;
    } else {
      merged.push(trimmed);
    }
  }
  return merged;
}

/**
 * Infers a clear, human-readable label and optional interpretation for an equation.
 */
function inferEquationMeta(part, fallbackLabel = 'Key Relation') {
  let label = fallbackLabel;
  let interpretation = '';

  if (part.includes('d = \\begin{bmatrix}')) {
    label = 'Direction Vector';
    interpretation = 'Spatial 2D ray vector with horizontal (dx) and vertical (dy) components.';
  } else if (part.includes('\\hat{d} =')) {
    label = 'Unit Direction Vector';
    interpretation = 'Normalized unit vector specifying propagation orientation angle.';
  } else if (part.includes('m = \\frac{dy}{dx}')) {
    label = 'Ray Slope';
    interpretation = 'Spatial tangent gradient of the light beam in the Cartesian plane.';
  } else if (part.includes('\\|d\\| =')) {
    label = 'Vector Magnitude';
    interpretation = 'Optical beam step length and geometric propagation magnitude.';
  } else if (part.includes('R_{\\text{rot}}') || part.includes('R_{\\mathrm{rot}}')) {
    label = 'Rotation Matrix';
    interpretation = 'Orthogonal transformation steering the ray trajectory through angle θ.';
  } else if (part.includes("d' =") || part.includes("d'=")) {
    label = 'Transformed Ray Vector';
    interpretation = 'Rotated ray direction vector after orthogonal matrix steering.';
  } else if (part.includes('\\det(R_{\\text{rot}}') || part.includes('\\det(R_{\\mathrm{rot}}')) {
    label = 'Determinant';
    interpretation = 'Positive unit determinant (+1) confirms conservation of length and chirality.';
  } else if (part.includes('R(\\theta) =')) {
    label = 'Specular Reflection Matrix';
    interpretation = 'Matrix governing reflection across a plane mirror tilted at angle θ.';
  } else if (part.includes('d_r =')) {
    label = 'Reflected Ray Vector';
    interpretation = 'Reflected direction vector governed by incident ray and mirror angle.';
  } else if (part.includes('R(\\theta)^2 = I')) {
    label = 'Involution Property';
    interpretation = 'Reflecting twice across the same mirror plane returns ray to its initial state.';
  } else if (part.includes('\\det(R(\\theta)) = -1')) {
    label = 'Determinant';
    interpretation = 'Negative unit determinant (-1) reflects chiral orientation inversion.';
  } else if (part.includes('R_y R_x =') || part.includes('-I')) {
    label = 'Retroreflection Matrix';
    interpretation = 'Perpendicular mirrors commute to −I, returning light 180° back to its source.';
  } else if (part.includes('R_2 R_1 =')) {
    label = 'Dual Reflection Theorem';
    interpretation = 'Successive reflection across two mirrors separated by α rotates rays by 2α.';
  } else if (part.includes('A^{-1}')) {
    label = part.includes('\\det') ? 'Invertibility & Inverse' : 'Matrix Inverse';
  } else if (part.includes('\\det(')) {
    label = 'Determinant Condition';
  } else if (part.includes('A \\vec{v} = \\lambda') || part.includes('Av = \\lambda')) {
    label = 'Eigenvalue Equation';
  } else if (part.includes('\\|v\\|_1') || part.includes('\\|D\\|_1')) {
    label = 'L₁ Norm (Manhattan / Sum)';
  } else if (part.includes('\\|v\\|_2') || part.includes('\\|D\\|_2') || part.includes('\\|D\\|_F')) {
    label = 'L₂ Norm (Euclidean / Frobenius)';
  } else if (part.includes('\\|v\\|_\\infty') || part.includes('\\|D\\|_\\infty') || part.includes('\\|D\\|_{\\max}')) {
    label = 'L∞ Norm (Chebyshev / Max)';
  } else if (part.includes('Q^T Q = I')) {
    label = 'Orthonormal Basis Condition';
  } else if (part.includes('A = Q R') || part.includes('A_{\\text{image}} = Q R')) {
    label = 'QR Factorization';
  } else if (part.includes('\\vec{u}_k =')) {
    label = 'Gram–Schmidt Orthogonalization';
  } else if (part.includes('\\text{proj}')) {
    label = 'Vector Projection Decomposition';
  } else if (part.includes('\\text{rank}')) {
    label = 'Matrix Rank Property';
  } else if (part.includes('D = A - B') || part.includes('D = |')) {
    label = 'Difference Matrix';
  } else if (part.includes("R' =")) {
    label = 'Red Channel Scaling';
  } else if (part.includes("G' =")) {
    label = 'Green Channel Scaling';
  } else if (part.includes("B' =")) {
    label = 'Blue Channel Scaling';
  } else if (part.includes('A X = B')) {
    label = 'Linear System (AX = B)';
  }

  return { label, formula: part, interpretation };
}

/**
 * Extracts and formats equations into individual structured equation cards.
 */
function getStructuredEquations(sub) {
  if (sub.equations && sub.equations.length > 0) {
    return sub.equations;
  }
  if (!sub.formula) return [];

  const parts = splitCompoundFormula(sub.formula);
  if (parts.length > 1) {
    return parts.map((part) => inferEquationMeta(part, 'Mathematical Expression'));
  }

  return [inferEquationMeta(sub.formula, 'Governing Formulation')];
}

export default function ModuleDocumentation({ stepNumber = 1, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [activeTab, setActiveTab] = useState('concept'); // 'concept' | 'math' | 'applications'
  const [copiedFormula, setCopiedFormula] = useState(false);

  const doc = MODULE_DOCUMENTATION[stepNumber] || MODULE_DOCUMENTATION[1] || {};
  const subsections = doc.subsections || [];
  const howItWorks = doc.howItWorks || [];
  const symbols = doc.symbols || [];
  const additionalFormulas = doc.additionalFormulas || [];
  const observations = doc.observations || [];
  const guidedInquiry = doc.guidedInquiry || [];
  const applications = doc.applications || [];
  const keyTakeaways = doc.keyTakeaways || [];

  const handleCopyFormula = () => {
    if (!doc.formula) return;
    navigator.clipboard.writeText(doc.formula);
    setCopiedFormula(true);
    setTimeout(() => setCopiedFormula(false), 2000);
  };

  return (
    <section className="module-docs-section glass-level-2" aria-label="Module Educational Documentation">
      {/* 1. Header Ribbon & Toggle */}
      <div className="module-docs-header">
        <div className="module-docs-header-left">
          <div className="module-docs-icon-bubble">
            <BookOpen size={18} />
          </div>
          <div>
            <div className="module-docs-eyebrow">
              <span className="docs-code-pill">Module {doc.code}</span>
              <span className="docs-cat-label">{doc.category}</span>
            </div>
            <h2 className="module-docs-title">Learn This Concept: {doc.title}</h2>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="docs-toggle-btn"
          aria-expanded={isOpen}
        >
          <span>{isOpen ? 'Collapse Documentation' : 'Expand Documentation'}</span>
          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* 2. Expandable Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="docs-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="module-docs-body"
          >
            {/* Segmented Tab Navigation */}
            <div className="module-docs-tabs-bar" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'concept'}
                onClick={() => setActiveTab('concept')}
                className={`docs-tab-btn ${activeTab === 'concept' ? 'active' : ''}`}
              >
                <Compass size={15} />
                <span>Concept &amp; Theory</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'math'}
                onClick={() => setActiveTab('math')}
                className={`docs-tab-btn ${activeTab === 'math' ? 'active' : ''}`}
              >
                <Calculator size={15} />
                <span>Formulas &amp; Worked Example</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'applications'}
                onClick={() => setActiveTab('applications')}
                className={`docs-tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
              >
                <Layers size={15} />
                <span>Observations &amp; Applications</span>
              </button>
            </div>

            {/* TAB 1: CONCEPT & THEORY */}
            {activeTab === 'concept' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="docs-tab-pane"
              >
                <div className="docs-two-col-grid">
                  {/* Left: What Is This? */}
                  <div className="docs-subcard">
                    <div className="docs-subcard-header">
                      <HelpCircle size={16} className="docs-subcard-icon" />
                      <h3 className="docs-subcard-title">What Is This?</h3>
                    </div>
                    {renderSubsectionContent(doc.whatIsThis)}
                  </div>

                  {/* Right: Why Do We Need It? */}
                  <div className="docs-subcard">
                    <div className="docs-subcard-header">
                      <Sparkles size={16} className="docs-subcard-icon" />
                      <h3 className="docs-subcard-title">Why Do We Need It?</h3>
                    </div>
                    {renderSubsectionContent(doc.whyNeedIt)}
                  </div>
                </div>

                {/* Core Working Principles & Mathematical Subsections */}
                {doc.subsections && doc.subsections.length > 0 && (
                  <div className="docs-subsections-container" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h3 className="docs-steps-heading" style={{ margin: '0.2rem 0 0 0' }}>
                      Core Working Principles &amp; Mathematical Concepts
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: subsections.length > 1 ? 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' : '1fr', gap: '0.85rem' }}>
                      {subsections.map((sub, sIdx) => {
                        const structuredEqs = getStructuredEquations(sub);
                        return (
                          <div key={sIdx} className="docs-subcard">
                            <div className="docs-subcard-header">
                              <Compass size={15} className="docs-subcard-icon" />
                              <h4 className="docs-subcard-title">{sub.title}</h4>
                            </div>
                            
                            {/* Structured, readable concept paragraphs and bullets */}
                            {renderSubsectionContent(sub.content)}

                            {/* Structured Mathematical Equations Cards */}
                            {structuredEqs && structuredEqs.length > 0 && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginTop: '0.65rem' }}>
                                {structuredEqs.map((eq, eqIdx) => (
                                  <MathEquationCard
                                    key={eqIdx}
                                    label={eq.label}
                                    formula={eq.formula}
                                    interpretation={eq.interpretation}
                                    tag={eq.tag}
                                  />
                                ))}
                              </div>
                            )}

                            {sub.points && sub.points.length > 0 && (
                              <ul style={{ margin: '0.55rem 0 0 0', padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                {sub.points.map((pt, pIdx) => (
                                  <li key={pIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                                    <span style={{ color: 'var(--accent-primary)', fontWeight: 700, fontSize: '0.74rem', marginTop: '0.1rem' }}>•</span>
                                    <span>{renderFormattedContent(pt)}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Full Width: How Does It Work? */}
                <div className="docs-steps-card">
                  <h3 className="docs-steps-heading">How Does It Work?</h3>
                  <div className="docs-steps-grid">
                    {howItWorks.map((st) => (
                      <div key={st.step} className="docs-step-card">
                        <div className="docs-step-badge">0{st.step}</div>
                        <h4 className="docs-step-title">{renderFormattedContent(st.title)}</h4>
                        <p className="docs-step-text">{renderFormattedContent(st.description)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: FORMULAS & WORKED EXAMPLE */}
            {activeTab === 'math' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="docs-tab-pane"
              >
                {/* Formal Formula Banner */}
                <div className="docs-formula-banner">
                  <div className="formula-banner-top">
                    <span className="formula-banner-label">Mathematical Formulation</span>
                    <button
                      type="button"
                      onClick={handleCopyFormula}
                      className="docs-copy-formula-btn"
                      title="Copy LaTeX formula to clipboard"
                    >
                      {copiedFormula ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedFormula ? 'Copied LaTeX' : 'Copy LaTeX'}</span>
                    </button>
                  </div>
                  <div className="formula-banner-code-box" style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {splitCompoundFormula(doc.formula || doc.formulaDisplay).map((part, fIdx) => (
                      <div key={fIdx} className="math-card-equation-box" style={{ margin: 0 }}>
                        <MathView math={part} displayMode={true} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Symbol Definitions Glossary Table */}
                <div className="docs-symbols-table-wrap">
                  <h3 className="docs-subcard-title" style={{ marginBottom: '0.75rem' }}>
                    Symbol Definitions &amp; Variables
                  </h3>
                  <div className="docs-table-responsive">
                    <table className="docs-symbols-table">
                      <thead>
                        <tr>
                          <th>Symbol</th>
                          <th>Variable Name</th>
                          <th>Mathematical Definition</th>
                        </tr>
                      </thead>
                      <tbody>
                        {symbols.map((sym, idx) => (
                          <tr key={idx}>
                            <td className="symbol-cell">
                              <MathView math={sym.symbol} displayMode={false} />
                            </td>
                            <td className="name-cell">{sym.name}</td>
                            <td className="meaning-cell">{renderFormattedContent(sym.meaning)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Additional Formulas & Identities */}
                {doc.additionalFormulas && doc.additionalFormulas.length > 0 && (
                  <div className="docs-subcard">
                    <div className="docs-subcard-header">
                      <Calculator size={16} className="docs-subcard-icon" />
                      <h3 className="docs-subcard-title">Key Associated Formulas &amp; Identities</h3>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: doc.additionalFormulas.length > 1 ? 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))' : '1fr', gap: '0.65rem', marginTop: '0.5rem' }}>
                      {additionalFormulas.map((fItem, fIdx) => (
                        <MathEquationCard
                          key={fIdx}
                          label={fItem.label}
                          formula={fItem.formula}
                          interpretation={fItem.desc}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Worked Numerical Example Card */}
                {doc.workedExample && (
                  <div className="docs-worked-example-card">
                    <div className="worked-example-header">
                      <Calculator size={16} className="docs-subcard-icon" />
                      <h3 className="docs-subcard-title">Worked Numerical Example</h3>
                    </div>

                    <div className="worked-example-content">
                      <div className="worked-example-intro" style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>
                        {renderFormattedContent(doc.workedExample.input)}
                      </div>

                      {doc.workedExample.matrixDisplay && (
                        <div className="worked-example-matrix-box">
                          <div className="matrix-bracket-left" />
                          <div className="matrix-cells-table">
                            {doc.workedExample.matrixDisplay.map((row, rIdx) => (
                              <div key={rIdx} className="matrix-cells-row">
                                {row.map((cell, cIdx) => (
                                  <span key={cIdx} className="matrix-number-cell">
                                    {String(cell)}
                                  </span>
                                ))}
                              </div>
                            ))}
                          </div>
                          <div className="matrix-bracket-right" />
                        </div>
                      )}

                      <div className="worked-example-calc-block">
                        <span className="calc-block-label">Step-by-Step Arithmetic:</span>
                        <pre className="calc-block-text">{doc.workedExample.calculation}</pre>
                      </div>

                      <div className="worked-example-output-block">
                        <span className="output-block-label">Resulting Visual Output:</span>
                        <p className="output-block-text" style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>
                          {renderFormattedContent(doc.workedExample.output)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 3: OBSERVATIONS & APPLICATIONS */}
            {activeTab === 'applications' && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="docs-tab-pane"
              >
                {/* What Should I Observe? */}
                <div className="docs-observations-card">
                  <div className="docs-subcard-header">
                    <Eye size={16} className="docs-subcard-icon" />
                    <h3 className="docs-subcard-title">What Should I Observe in This Lab?</h3>
                  </div>
                  <ul className="docs-bullets-list">
                    {observations.map((obs, idx) => (
                      <li key={idx} className="docs-bullet-item">
                        <CheckCircle2 size={15} className="bullet-check-icon" />
                        <span>{renderFormattedContent(obs)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Guided Inquiry & Mathematical Insights */}
                {guidedInquiry.length > 0 && (
                  <div className="docs-observations-card">
                    <div className="docs-subcard-header">
                      <HelpCircle size={16} className="docs-subcard-icon" />
                      <h3 className="docs-subcard-title">Guided Inquiry &amp; Mathematical Insights</h3>
                    </div>
                    <div className="step15-inquiry-grid" style={{ marginTop: '0.65rem' }}>
                      {guidedInquiry.map((inq, iIdx) => (
                        <div key={iIdx} className="step15-inquiry-item">
                          <span className="step15-inquiry-q">{renderFormattedContent(inq.question)}</span>
                          <span className="step15-inquiry-a">{renderFormattedContent(inq.answer)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Real-World Applications Grid */}
                <div className="docs-applications-card">
                  <h3 className="docs-subcard-title" style={{ marginBottom: '0.85rem' }}>
                    Practical Engineering Applications
                  </h3>
                  <div className="docs-applications-grid">
                    {applications.map((app, idx) => (
                      <div key={idx} className="docs-app-item">
                        <div className="app-item-number">0{idx + 1}</div>
                        <h4 className="app-item-name">{app.name}</h4>
                        <p className="app-item-desc">{renderFormattedContent(app.desc)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Key Takeaways */}
                <div className="docs-takeaways-card">
                  <h3 className="docs-subcard-title" style={{ marginBottom: '0.75rem' }}>
                    Key Takeaways
                  </h3>
                  <div className="takeaways-list">
                    {keyTakeaways.map((takeaway, idx) => (
                      <div key={idx} className="takeaway-item">
                        <span className="takeaway-bullet-num">{idx + 1}.</span>
                        <p className="takeaway-text">{renderFormattedContent(takeaway)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
