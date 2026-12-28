import React from 'react';
import { Palette, ArrowLeft } from 'lucide-react';
import Module1BasicShapes from './labs/Module1BasicShapes.jsx';
import Module2ShapeAddition from './labs/Module2ShapeAddition.jsx';
import Module3PatternTransforms from './labs/Module3PatternTransforms.jsx';
import Module4FractalArt from './labs/Module4FractalArt.jsx';
import Module4FractalTree from './labs/Module4FractalTree.jsx';
import Module5KochSnowflake from './labs/Module5KochSnowflake.jsx';
import Module6SierpinskiTriangle from './labs/Module6SierpinskiTriangle.jsx';
import Module7PythagorasTree from './labs/Module7PythagorasTree.jsx';
import Module8CustomShape from './labs/Module8CustomShape.jsx';
import Module9CustomFractal from './labs/Module9CustomFractal.jsx';
import Module10ChristmasTree from './labs/Module10ChristmasTree.jsx';
import Module11LogoLens from './labs/Module11LogoLens.jsx';
import Module12LogoStudio from './labs/Module12LogoStudio.jsx';
import ModuleDocumentation from '../shared/ui/ModuleDocumentation.jsx';
import StepFooter from '../shared/ui/StepFooter.jsx';
import { ART_VISIBLE_FEATURES, ART_COMING_SOON } from './registry.js';
import {
  BASIC_SHAPES_DOCUMENTATION,
  SHAPE_ADDITION_DOCUMENTATION,
  PATTERN_TRANSFORMS_DOCUMENTATION,
  FRACTAL_ART_DOCUMENTATION,
  FRACTAL_TREE_DOCUMENTATION,
  KOCH_SNOWFLAKE_DOCUMENTATION,
  SIERPINSKI_TRIANGLE_DOCUMENTATION,
  PYTHAGORAS_TREE_DOCUMENTATION,
  CUSTOM_SHAPE_DOCUMENTATION,
  CUSTOM_FRACTAL_DOCUMENTATION,
  CHRISTMAS_TREE_DOCUMENTATION,
  LOGO_LENS_DOCUMENTATION,
  LOGO_STUDIO_DOCUMENTATION
} from './documentation.js';
import { MathView } from '../shared/ui/MathView.jsx';
import { resolveIcon } from '../shared/ui/iconMap.js';

export function ArtLabView({ labId = 'basic-shapes', level, onSelectLab, onBackToOverview }) {
  const normalizedId = labId && labId !== 'art-hub' ? labId : 'basic-shapes';

  if (normalizedId === 'basic-shapes') {
    return (
      <div className="art-lens-shell">
        <Module1BasicShapes level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={BASIC_SHAPES_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="basic-shapes"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'shape-addition') {
    return (
      <div className="art-lens-shell">
        <Module2ShapeAddition level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={SHAPE_ADDITION_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="shape-addition"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'pattern-transforms') {
    return (
      <div className="art-lens-shell">
        <Module3PatternTransforms level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={PATTERN_TRANSFORMS_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="pattern-transforms"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'fractal-art') {
    return (
      <div className="art-lens-shell art4-shell">
        <Module4FractalArt level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={FRACTAL_ART_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="fractal-art"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'fractal-tree') {
    return (
      <div className="art-lens-shell">
        <Module4FractalTree level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={FRACTAL_TREE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="fractal-tree"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'koch-snowflake') {
    return (
      <div className="art-lens-shell">
        <Module5KochSnowflake level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={KOCH_SNOWFLAKE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="koch-snowflake"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'sierpinski-triangle') {
    return (
      <div className="art-lens-shell">
        <Module6SierpinskiTriangle level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={SIERPINSKI_TRIANGLE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="sierpinski-triangle"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'pythagoras-tree') {
    return (
      <div className="art-lens-shell">
        <Module7PythagorasTree level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={PYTHAGORAS_TREE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="pythagoras-tree"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'custom-shape') {
    return (
      <div className="art-lens-shell">
        <Module8CustomShape level={level} onSelectLab={onSelectLab} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={CUSTOM_SHAPE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="custom-shape"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'custom-fractal') {
    return (
      <div className="art-lens-shell">
        <Module9CustomFractal level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={CUSTOM_FRACTAL_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="custom-fractal"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'christmas-tree') {
    return (
      <div className="art-lens-shell">
        <Module10ChristmasTree level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={CHRISTMAS_TREE_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="christmas-tree"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'logo-lens') {
    return (
      <div className="art-lens-shell">
        <Module11LogoLens level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={LOGO_LENS_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="logo-lens"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  if (normalizedId === 'logo-studio') {
    return (
      <div className="art-lens-shell">
        <Module12LogoStudio level={level} />
        <div className="art-docs-wrap">
          <ModuleDocumentation documentation={LOGO_STUDIO_DOCUMENTATION} defaultOpen={false} />
        </div>
        <StepFooter
          features={ART_VISIBLE_FEATURES}
          currentId="logo-studio"
          onSelectFeature={(feat) => onSelectLab && onSelectLab(feat.id)}
        />
      </div>
    );
  }

  return (
    <div className="math-step-view art-lens-shell art-lab-root">
      <div className="step-header-box art-header-box">
        <div className="art-eyebrow-row">
          <span className="badge-tag-mini">ArtLens • Upcoming Modules</span>
        </div>
        <h1 className="step-heading art-main-title">
          ArtLens — Mathematics of Pattern, Color &amp; Symmetry
        </h1>
      </div>

      <div className="art-roadmap-grid">
        {ART_COMING_SOON.map((item) => {
          const Icon = resolveIcon(item.iconName, Palette);
          return (
            <div key={item.id} className="art-roadmap-card">
              <div className="art-roadmap-card-top">
                <span className="badge-tag-mini">{item.code}</span>
                <Icon size={16} className="art-accent-icon" />
              </div>
              <h2 className="art-roadmap-title">{item.title}</h2>
              <p className="art-roadmap-desc">{item.description}</p>
              <div className="art-roadmap-formula">
                <MathView math={item.formula} />
              </div>
            </div>
          );
        })}
      </div>

      {onBackToOverview && (
        <div className="art-roadmap-actions">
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
