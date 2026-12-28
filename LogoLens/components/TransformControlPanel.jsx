import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Slider } from '../../shared/ui/Slider.jsx';

/**
 * Reusable slider & button panel for 2D affine transformation parameters.
 */
export function TransformControlPanel({
  values,
  onChange,
  onReset,
  showScaling = true,
  showRotation = true,
  showReflection = true,
  showShearing = true,
  showTranslation = false,
  showPivot = true
}) {
  const update = (key, val) => onChange({ ...values, [key]: val });

  return (
    <div className="logo-panel-box">
      <div className="logo-panel-header">
        <span className="logo-panel-title">Transformation Controls</span>
        {onReset && (
          <button type="button" className="logo-mini-btn" onClick={onReset}>
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="logo-controls-stack">
        {showScaling && (
          <>
            <Slider
              label="Horizontal Scale (Sₓ)"
              value={values.sx}
              min={0.2}
              max={2.5}
              step={0.1}
              onChange={(v) => update('sx', v)}
            />
            <Slider
              label="Vertical Scale (Sᵧ)"
              value={values.sy}
              min={0.2}
              max={2.5}
              step={0.1}
              onChange={(v) => update('sy', v)}
            />
          </>
        )}

        {showRotation && (
          <Slider
            label="Rotation Angle (θ°)"
            value={values.angleDeg}
            min={0}
            max={360}
            step={5}
            unit="°"
            onChange={(v) => update('angleDeg', v)}
          />
        )}

        {showShearing && (
          <>
            <Slider
              label="Horizontal Shear (Hₓ)"
              value={values.shearX}
              min={-1.5}
              max={1.5}
              step={0.05}
              onChange={(v) => update('shearX', v)}
            />
            <Slider
              label="Vertical Shear (Hᵧ)"
              value={values.shearY}
              min={-1.5}
              max={1.5}
              step={0.05}
              onChange={(v) => update('shearY', v)}
            />
          </>
        )}

        {showTranslation && (
          <>
            <Slider
              label="Translate X (Tₓ)"
              value={values.tx ?? 0}
              min={-6}
              max={6}
              step={0.25}
              onChange={(v) => update('tx', v)}
            />
            <Slider
              label="Translate Y (Tᵧ)"
              value={values.ty ?? 0}
              min={-6}
              max={6}
              step={0.25}
              onChange={(v) => update('ty', v)}
            />
          </>
        )}

        {showReflection && (
          <div className="logo-seg-row">
            <span className="logo-seg-label">Reflection</span>
            <div className="logo-seg-group">
              {[
                { id: 'none', label: 'None' },
                { id: 'x', label: 'x-axis' },
                { id: 'y', label: 'y-axis' },
                { id: 'y=x', label: 'y = x' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`logo-seg-btn ${values.reflectionAxis === opt.id ? 'active' : ''}`}
                  onClick={() => update('reflectionAxis', opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {showPivot && (
          <div className="logo-seg-row">
            <span className="logo-seg-label">Pivot</span>
            <div className="logo-seg-group">
              {[
                { id: 'center', label: 'Letter Center' },
                { id: 'origin', label: 'Origin (0, 0)' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`logo-seg-btn ${values.pivotMode === opt.id ? 'active' : ''}`}
                  onClick={() => update('pivotMode', opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TransformControlPanel;
