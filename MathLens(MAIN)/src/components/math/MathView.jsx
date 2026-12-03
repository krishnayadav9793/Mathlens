import React, { useState, useEffect } from 'react';

/**
 * KaTeX Runtime Resolver:
 * Resolves window.katex if loaded via CDN, with comprehensive zero-dependency
 * publication-grade HTML/CSS fallback if offline or during SSR.
 */
export const getKaTeX = () => (typeof window !== 'undefined' && window.katex ? window.katex : null);

/**
 * Normalizes common LaTeX symbols into elegant Unicode mathematical notation.
 */
export function formatMathText(str) {
  if (!str) return '';
  return str
    .replace(/\\rightarrow/g, '→')
    .replace(/\\Rightarrow/g, '⟹')
    .replace(/\\leftrightarrow/g, '↔')
    .replace(/\\Leftrightarrow/g, '⟺')
    .replace(/\\iff/g, '⟺')
    .replace(/\\implies/g, '⟹')
    .replace(/\\to/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\mid/g, '|')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\kappa/g, 'κ')
    .replace(/\\infty/g, '∞')
    .replace(/\\perp/g, '⟂')
    .replace(/\\%/g, '%')
    .replace(/\\mathbb\{Z\}/g, 'ℤ')
    .replace(/\\mathbb\{R\}/g, 'ℝ')
    .replace(/\\mathbb\{I\}/g, '𝕀')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\mathcal\{I\}/g, 'I')
    .replace(/\\mathcal\{M\}/g, 'M')
    .replace(/\\sum/g, '∑')
    .replace(/\\prod/g, '∏')
    .replace(/\\in/g, '∈')
    .replace(/\\subset/g, '⊂')
    .replace(/\\cdot/g, '·')
    .replace(/\\times/g, '×')
    .replace(/\\pm/g, '±')
    .replace(/\\leq/g, '≤')
    .replace(/\\le\b/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\ge\b/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\ne\b/g, '≠')
    .replace(/\\dots/g, '…')
    .replace(/\\quad/g, '   ')
    .replace(/\\qquad/g, '     ')
    .replace(/\\det/g, 'det')
    .replace(/\\max/g, 'max')
    .replace(/\\min/g, 'min')
    .replace(/\\log/g, 'log')
    .replace(/\\cos/g, 'cos')
    .replace(/\\sin/g, 'sin')
    .replace(/\\tan/g, 'tan')
    .replace(/\\text\{rank\}/g, 'rank')
    .replace(/\\text\{nullity\}/g, 'nullity')
    .replace(/\\text\{col\}/g, 'col')
    .replace(/\\text\{tr\}/g, 'tr')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\theta/g, 'θ')
    .replace(/\\phi/g, 'φ')
    .replace(/\\circ/g, '°')
    .replace(/\\odot/g, '⊙')
    .replace(/\\oslash/g, '⊘')
    .replace(/\\approx/g, '≈')
    .replace(/\\deg/g, '°')
    .replace(/\\\|/g, '‖')
    .replace(/\\left\[/g, '[')
    .replace(/\\right\]/g, ']')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\left\|/g, '|')
    .replace(/\\right\|/g, '|')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}')
    .replace(/\\;/g, ' ')
    .replace(/\\,/g, ' ')
    .replace(/\\ /g, ' ');
}

/**
 * Extracts a balanced {...} group starting at `startIdx` (pointing at '{').
 * Returns { content, nextIdx }.
 */
function readBracedGroup(str, startIdx) {
  if (str[startIdx] !== '{') {
    return { content: str[startIdx] || '', nextIdx: startIdx + 1 };
  }
  let depth = 0;
  let i = startIdx;
  while (i < str.length) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: str.slice(startIdx + 1, i), nextIdx: i + 1 };
      }
    }
    i++;
  }
  return { content: str.slice(startIdx + 1), nextIdx: str.length };
}

/**
 * Recursive LaTeX-to-React fallback renderer when KaTeX CDN is unavailable.
 */
function renderLatexFallbackNodes(expr, keyPrefix = 'm') {
  if (!expr) return null;
  const nodes = [];
  let i = 0;
  let buffer = '';
  let nodeCounter = 0;

  const flushBuffer = () => {
    if (buffer) {
      nodes.push(
        <span key={`${keyPrefix}_t_${nodeCounter++}`} className="math-part">
          {formatMathText(buffer)}
        </span>
      );
      buffer = '';
    }
  };

  while (i < expr.length) {
    const rest = expr.slice(i);

    // Matrix or cases environments
    const envMatch = rest.match(/^\\begin\{(bmatrix|pmatrix|cases)\}([\s\S]*?)\\end\{\1\}/);
    if (envMatch) {
      flushBuffer();
      const envType = envMatch[1];
      const body = envMatch[2].trim();
      const rows = body.split(/\\\\/).map((r) => r.trim()).filter(Boolean);

      if (envType === 'cases') {
        nodes.push(
          <span key={`${keyPrefix}_c_${nodeCounter++}`} className="math-matrix-wrap">
            <span className="math-matrix-bracket math-bracket-l">{'{'}</span>
            <span className="math-matrix-table" style={{ textAlign: 'left' }}>
              {rows.map((row, rIdx) => (
                <span key={rIdx} className="math-matrix-row" style={{ justifyContent: 'flex-start', gap: '0.5rem' }}>
                  {row.split('&').map((cell, cIdx) => (
                    <span key={cIdx} className="math-matrix-cell" style={{ textAlign: 'left' }}>
                      {renderLatexFallbackNodes(cell.trim(), `${keyPrefix}_cs_${rIdx}_${cIdx}`)}
                    </span>
                  ))}
                </span>
              ))}
            </span>
          </span>
        );
      } else {
        const lBr = envType === 'pmatrix' ? '(' : '[';
        const rBr = envType === 'pmatrix' ? ')' : ']';
        nodes.push(
          <span key={`${keyPrefix}_mat_${nodeCounter++}`} className="math-matrix-wrap">
            <span className="math-matrix-bracket math-bracket-l">{lBr}</span>
            <span className="math-matrix-table">
              {rows.map((row, rIdx) => (
                <span key={rIdx} className="math-matrix-row">
                  {row.split('&').map((cell, cIdx) => (
                    <span key={cIdx} className="math-matrix-cell">
                      {renderLatexFallbackNodes(cell.trim(), `${keyPrefix}_mc_${rIdx}_${cIdx}`)}
                    </span>
                  ))}
                </span>
              ))}
            </span>
            <span className="math-matrix-bracket math-bracket-r">{rBr}</span>
          </span>
        );
      }
      i += envMatch[0].length;
      continue;
    }

    // \frac{num}{den}
    if (rest.startsWith('\\frac{')) {
      flushBuffer();
      const numGrp = readBracedGroup(expr, i + 5);
      const denGrp = readBracedGroup(expr, numGrp.nextIdx);
      nodes.push(
        <span key={`${keyPrefix}_fr_${nodeCounter++}`} className="math-fraction">
          <span className="math-numerator">
            {renderLatexFallbackNodes(numGrp.content, `${keyPrefix}_fn_${nodeCounter}`)}
          </span>
          <span className="math-fraction-line" />
          <span className="math-denominator">
            {renderLatexFallbackNodes(denGrp.content, `${keyPrefix}_fd_${nodeCounter}`)}
          </span>
        </span>
      );
      i = denGrp.nextIdx;
      continue;
    }

    // \sqrt{...}
    if (rest.startsWith('\\sqrt{')) {
      flushBuffer();
      const radGrp = readBracedGroup(expr, i + 5);
      nodes.push(
        <span key={`${keyPrefix}_sq_${nodeCounter++}`} className="math-sqrt">
          <span className="math-sqrt-sign">√</span>
          <span className="math-sqrt-body">
            {renderLatexFallbackNodes(radGrp.content, `${keyPrefix}_sqb_${nodeCounter}`)}
          </span>
        </span>
      );
      i = radGrp.nextIdx;
      continue;
    }

    // \mathbf{...}, \mathrm{...}, \text{...}, \hat{...}, \vec{...}
    const wrapperMatch = rest.match(/^\\(mathbf|mathrm|text|hat|vec)\{/);
    if (wrapperMatch) {
      flushBuffer();
      const kind = wrapperMatch[1];
      const grp = readBracedGroup(expr, i + wrapperMatch[0].length - 1);
      if (kind === 'mathbf') {
        nodes.push(
          <strong key={`${keyPrefix}_bf_${nodeCounter++}`} style={{ fontWeight: 700 }}>
            {renderLatexFallbackNodes(grp.content, `${keyPrefix}_bfc_${nodeCounter}`)}
          </strong>
        );
      } else if (kind === 'hat') {
        nodes.push(
          <span key={`${keyPrefix}_ht_${nodeCounter++}`} style={{ fontWeight: 700 }}>
            {renderLatexFallbackNodes(grp.content, `${keyPrefix}_htc_${nodeCounter}`)}̂
          </span>
        );
      } else if (kind === 'vec') {
        nodes.push(
          <span key={`${keyPrefix}_vc_${nodeCounter++}`}>
            {renderLatexFallbackNodes(grp.content, `${keyPrefix}_vcc_${nodeCounter}`)}⃗
          </span>
        );
      } else if (kind === 'text') {
        nodes.push(
          <span key={`${keyPrefix}_tx_${nodeCounter++}`} style={{ fontFamily: 'var(--font-sans, sans-serif)', fontSize: '0.9em' }}>
            {grp.content}
          </span>
        );
      } else {
        nodes.push(
          <span key={`${keyPrefix}_rm_${nodeCounter++}`} style={{ fontStyle: 'normal' }}>
            {renderLatexFallbackNodes(grp.content, `${keyPrefix}_rmc_${nodeCounter}`)}
          </span>
        );
      }
      i = grp.nextIdx;
      continue;
    }

    // Superscripts ^
    if (expr[i] === '^') {
      flushBuffer();
      if (expr[i + 1] === '{') {
        const grp = readBracedGroup(expr, i + 1);
        nodes.push(
          <sup key={`${keyPrefix}_sup_${nodeCounter++}`} style={{ fontSize: '0.72em', lineHeight: 0 }}>
            {renderLatexFallbackNodes(grp.content, `${keyPrefix}_supc_${nodeCounter}`)}
          </sup>
        );
        i = grp.nextIdx;
      } else {
        const ch = expr[i + 1] || '';
        const mapped = ch === '\\' ? '' : ch;
        if (mapped) {
          nodes.push(
            <sup key={`${keyPrefix}_sup_${nodeCounter++}`} style={{ fontSize: '0.72em', lineHeight: 0 }}>
              {mapped}
            </sup>
          );
          i += 2;
        } else {
          const restCmd = expr.slice(i + 1).match(/^\\(circ|prime)/);
          if (restCmd) {
            nodes.push(
              <sup key={`${keyPrefix}_sup_${nodeCounter++}`} style={{ fontSize: '0.72em', lineHeight: 0 }}>
                {restCmd[1] === 'circ' ? '°' : '′'}
              </sup>
            );
            i += 1 + restCmd[0].length;
          } else {
            i += 1;
          }
        }
      }
      continue;
    }

    // Subscripts _
    if (expr[i] === '_') {
      flushBuffer();
      if (expr[i + 1] === '{') {
        const grp = readBracedGroup(expr, i + 1);
        nodes.push(
          <sub key={`${keyPrefix}_sub_${nodeCounter++}`} style={{ fontSize: '0.72em', lineHeight: 0 }}>
            {renderLatexFallbackNodes(grp.content, `${keyPrefix}_subc_${nodeCounter}`)}
          </sub>
        );
        i = grp.nextIdx;
      } else {
        const ch = expr[i + 1] || '';
        const cmdMatch = expr.slice(i + 1).match(/^\\(infty|alpha|theta|perp)/);
        if (cmdMatch) {
          const symMap = { infty: '∞', alpha: 'α', theta: 'θ', perp: '⟂' };
          nodes.push(
            <sub key={`${keyPrefix}_sub_${nodeCounter++}`} style={{ fontSize: '0.72em', lineHeight: 0 }}>
              {symMap[cmdMatch[1]]}
            </sub>
          );
          i += 1 + cmdMatch[0].length;
        } else if (ch) {
          nodes.push(
            <sub key={`${keyPrefix}_sub_${nodeCounter++}`} style={{ fontSize: '0.72em', lineHeight: 0 }}>
              {ch}
            </sub>
          );
          i += 2;
        } else {
          i += 1;
        }
      }
      continue;
    }

    buffer += expr[i];
    i++;
  }

  flushBuffer();
  return nodes;
}

/**
 * Universal MathView:
 * Renders LaTeX with KaTeX if available (upgrading seamlessly once loaded),
 * or renders publication-grade semantic CSS math HTML offline.
 */
export function MathView({ math, displayMode = false, className = '' }) {
  const [katexInstance, setKatexInstance] = useState(() => getKaTeX());

  useEffect(() => {
    if (katexInstance) return;
    let mounted = true;
    const check = () => {
      const k = getKaTeX();
      if (k && mounted) {
        setKatexInstance(k);
        return true;
      }
      return false;
    };
    if (check()) return;

    const onLoad = () => check();
    window.addEventListener('load', onLoad);
    const timer = setTimeout(check, 250);
    const timer2 = setTimeout(check, 1000);
    return () => {
      mounted = false;
      window.removeEventListener('load', onLoad);
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, [katexInstance]);

  if (!math) return null;

  if (katexInstance) {
    try {
      const html = katexInstance.renderToString(math, {
        throwOnError: false,
        displayMode,
        strict: false,
        trust: true
      });
      return (
        <span
          className={`math-rendered ${displayMode ? 'math-display' : 'math-inline'} ${className}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } catch {
      // Fall through to semantic HTML math renderer
    }
  }

  return (
    <span className={`math-semantic-fallback ${displayMode ? 'math-display' : 'math-inline'} ${className}`}>
      {renderLatexFallbackNodes(math)}
    </span>
  );
}

/**
 * Text content processor that parses $...$ blocks into inline MathView components.
 */
export function renderFormattedContent(text) {
  if (!text) return null;
  if (typeof text !== 'string') return text;

  if (!text.includes('$')) {
    return text
      .replace(/\\le\b/g, '≤')
      .replace(/\\ge\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\perp\b/g, '⟂')
      .replace(/b_⊥/g, 'b⟂')
      .replace(/\\implies\b/g, '⟹');
  }

  const parts = text.split(/\$([^$]+)\$/g);
  return parts.map((part, idx) => {
    if (idx % 2 === 1) {
      return (
        <span key={idx} className="inline-math-wrap" style={{ display: 'inline', padding: '0 0.12rem' }}>
          <MathView math={part} displayMode={false} />
        </span>
      );
    }
    return part
      .replace(/\\le\b/g, '≤')
      .replace(/\\ge\b/g, '≥')
      .replace(/b_⊥/g, 'b⟂');
  });
}

/**
 * MathEquationCard:
 * A clean, structured presentation card for individual mathematical equations.
 * Adheres strictly to the requested hierarchy:
 *   - [Concept Heading / Label]
 *   - [Formatted Equation in balanced container]
 *   - [Short Interpretation / Description]
 */
export function MathEquationCard({
  label,
  formula,
  interpretation,
  tag,
  className = '',
  children
}) {
  return (
    <div className={`math-equation-card ${className}`}>
      {(label || tag) && (
        <div className="math-card-header">
          {label && <span className="math-card-label">{label}</span>}
          {tag && <span className="math-card-tag">{tag}</span>}
        </div>
      )}

      {formula && (
        <div className="math-card-equation-box">
          <MathView math={formula} displayMode={true} />
        </div>
      )}

      {children}

      {interpretation && (
        <div className="math-card-interpretation">
          {renderFormattedContent(interpretation)}
        </div>
      )}
    </div>
  );
}

/**
 * MathConceptSection:
 * Groups concept explanations with their structured mathematical equations.
 */
export function MathConceptSection({
  title,
  concept,
  equations = [],
  points = [],
  className = ''
}) {
  return (
    <div className={`math-concept-section ${className}`}>
      {title && <h4 className="math-concept-title">{title}</h4>}
      {concept && <p className="math-concept-desc">{renderFormattedContent(concept)}</p>}

      {equations && equations.length > 0 && (
        <div className="math-equations-grid">
          {equations.map((eq, idx) => (
            <MathEquationCard
              key={idx}
              label={eq.label}
              formula={eq.formula}
              interpretation={eq.interpretation || eq.desc}
              tag={eq.tag}
            />
          ))}
        </div>
      )}

      {points && points.length > 0 && (
        <ul className="math-concept-points">
          {points.map((pt, pIdx) => (
            <li key={pIdx} className="math-concept-point-item">
              <span className="math-point-bullet">•</span>
              <span>{renderFormattedContent(pt)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
