/**
 * LogoLens WAVE Activity Engine
 * Sinusoidal baseline layout: y = a * sin(k*x + phi)
 * Local slope: dy/dx = k * a * cos(k*x + phi)
 * Rotation angle: theta_i = atan(k * a * cos(k*x_i + phi))
 */

import { roundVal, matrices } from './matrixOps.js';

export function waveY(x, { amplitude = 2, frequency = Math.PI / 2, phase = 0 } = {}) {
  return amplitude * Math.sin(frequency * x + phase);
}

export function waveSlope(x, { amplitude = 2, frequency = Math.PI / 2, phase = 0 } = {}) {
  return amplitude * frequency * Math.cos(frequency * x + phase);
}

export function waveAngleRad(x, params = {}) {
  return Math.atan(waveSlope(x, params));
}

export function waveAngleDeg(x, params = {}) {
  return (waveAngleRad(x, params) * 180) / Math.PI;
}

/**
 * Computes per-character sinusoidal translation & tangent rotation data.
 */
export function computeWaveLayout(
  word = 'WAVE',
  {
    amplitude = 2,
    frequency = Math.PI / 2,
    phase = 0,
    spacing = 1,
    startX = 0,
    alignToSlope = true
  } = {}
) {
  const chars = Array.from(String(word || '').toUpperCase()).filter((c) => c !== '\n');
  const params = { amplitude, frequency, phase };

  return chars.map((char, index) => {
    const x = startX + index * spacing;
    const y = waveY(x, params);
    const slope = waveSlope(x, params);
    const angleDeg = alignToSlope ? waveAngleDeg(x, params) : 0;

    return {
      index,
      char,
      x: roundVal(x, 3),
      y: roundVal(y, 3),
      slope: roundVal(slope, 3),
      angleDeg: roundVal(angleDeg, 2),
      translation: [0, roundVal(y, 3)],
      rotationMatrix: matrices.rotate(angleDeg)
    };
  });
}

/**
 * Samples points along the sine curve for plotting the dashed guide line.
 */
export function sampleWaveCurve({
  amplitude = 2,
  frequency = Math.PI / 2,
  phase = 0,
  xMin = -0.5,
  xMax = 3.5,
  samples = 120
} = {}) {
  const pts = [];
  const params = { amplitude, frequency, phase };
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = xMin + t * (xMax - xMin);
    pts.push([x, waveY(x, params)]);
  }
  return pts;
}
