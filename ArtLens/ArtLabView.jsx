import React from 'react';
import { Palette, ArrowLeft } from 'lucide-react';
import Module1BasicShapes from './labs/Module1BasicShapes.jsx';
import Module2ShapeAddition from './labs/Module2ShapeAddition.jsx';
import Module3PatternTransforms from './labs/Module3PatternTransforms.jsx';
import Module4FractalTree from './labs/Module4FractalTree.jsx';
import Module5KochSnowflake from './labs/Module5KochSnowflake.jsx';
import Module6SierpinskiTriangle from './labs/Module6SierpinskiTriangle.jsx';
import Module7PythagorasTree from './labs/Module7PythagorasTree.jsx';
import Module8CustomShape from './labs/Module8CustomShape.jsx';
import Module9CustomFractal from './labs/Module9CustomFractal.jsx';
import ModuleDocumentation from '../shared/ui/ModuleDocumentation.jsx';
import StepFooter from '../shared/ui/StepFooter.jsx';
import { ART_VISIBLE_FEATURES, ART_COMING_SOON } from './registry.js';
import {
  BASIC_SHAPES_DOCUMENTATION,
  SHAPE_ADDITION_DOCUMENTATION,
  PATTERN_TRANSFORMS_DOCUMENTATION,
  FRACTAL_TREE_DOCUMENTATION,
  KOCH_SNOWFLAKE_DOCUMENTATION,
  SIERPINSKI_TRIANGLE_DOCUMENTATION,
  PYTHAGORAS_TREE_DOCUMENTATION,
  CUSTOM_SHAPE_DOCUMENTATION,
  CUSTOM_FRACTAL_DOCUMENTATION
} from './documentation.js';
import { MathView } from '../shared/ui/MathView.jsx';
import { resolveIcon } from '../shared/ui/iconMap.js';

export function ArtLabView({ labId = 'basic-shapes', level, onSelectLab, onBackToOverview }) {
  const normalizedId = labId && labId !== 'art-hub' ? labId : 'basic-shapes';

  if (normalizedId === 'basic-shapes') {
    return (
      <>
        <Module1BasicShapes level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={BASIC_SHAPES_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="basic-shapes"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'shape-addition') {
    return (
      <>
        <Module2ShapeAddition level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={SHAPE_ADDITION_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="shape-addition"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'pattern-transforms') {
    return (
      <>
        <Module3PatternTransforms level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={PATTERN_TRANSFORMS_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="pattern-transforms"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'fractal-tree') {
    return (
      <>
        <Module4FractalTree level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={FRACTAL_TREE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="fractal-tree"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'koch-snowflake') {
    return (
      <>
        <Module5KochSnowflake level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={KOCH_SNOWFLAKE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="koch-snowflake"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'sierpinski-triangle') {
    return (
      <>
        <Module6SierpinskiTriangle level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={SIERPINSKI_TRIANGLE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="sierpinski-triangle"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'pythagoras-tree') {
    return (
      <>
        <Module7PythagorasTree level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={PYTHAGORAS_TREE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="pythagoras-tree"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'custom-shape') {
    return (
      <>
        <Module8CustomShape level={level} onSelectLab={onSelectLab} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={CUSTOM_SHAPE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="custom-shape"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  if (normalizedId === 'custom-fractal') {
    return (
      <>
        <Module9CustomFractal level={level} />
        <div style={{ marginTop: '1.25rem' }}>
          <ModuleDocumentation documentation={CUSTOM_FRACTAL_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="custom-fractal"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </>
    );
  }

  return (
    <div className="math-step-view" style={{ maxWidth: '1120px', margin: '0 auto', padding: '1.25rem 1rem' }}>
      <div className="step-header-box" style={{ marginBottom: '1.5rem' }}>
        <span className="badge-tag-mini">ArtLens • Upcoming Modules</span>
        <h1 className="step-heading" style={{ marginTop: '0.35rem' }}>
          ArtLens — Mathematics of Pattern, Color &amp; Symmetry
        </h1>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
          gap: '1rem'
        }}
      >
        {ART_COMING_SOON.map((item) => {
          const Icon = resolveIcon(item.iconName, Palette);
          return (
            <div
              key={item.id}
              className="glass-level-2"
              style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-card)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="badge-tag-mini">{item.code}</span>
                <Icon size={16} style={{ color: 'var(--accent-primary, #C59B67)' }} />
              </div>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                {item.title}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
                {item.description}
              </p>
              <div
                style={{
                  marginTop: 'auto',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '10px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.82rem',
                  overflowX: 'auto'
                }}
              >
                <MathView math={item.formula} />
              </div>
            </div>
          );
        })}
      </div>

      {onBackToOverview && (
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <button
            type="button"
            className="step-footer-nav-btn"
            onClick={onBackToOverview}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <ArrowLeft size={15} />
            <span>Back to All Lenses</span>
          </button>
        </div>
      )}
    </div>
  );
}
