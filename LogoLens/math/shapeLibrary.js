/**
 * LogoLens Geometric Shape & Mask Library
 * Provides 2×N coordinate matrices for Module 5 shapes and Module 6 negative-space masks.
 */

import { generatePolygonPoints } from '../../ArtLens/math/shapes.js';
import { computeBounds, roundVal } from './matrixOps.js';

export const SHAPE_IDS = ['circle', 'ellipse', 'triangle', 'square', 'hexagon', 'diamond', 'petal', 'star'];
export const MASK_SHAPE_IDS = ['heart', 'star', 'diamond', 'leaf', 'lightning'];

function closedEdges(n) {
  return Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);
}

function makeShape(id, label, points, group = 'shape') {
  const bounds = computeBounds(points);
  return {
    id,
    label,
    group,
    points,
    edges: closedEdges(points.length),
    center: [bounds.cx, bounds.cy],
    closed: true
  };
}

export function getShapeGlyph(id = 'circle', { samples = 24, radius = 2, rx = 2.4, ry = 1.4 } = {}) {
  switch (id) {
    case 'circle': {
      const n = Math.max(8, Math.round(samples));
      const pts = Array.from({ length: n }, (_, i) => {
        const t = (2 * Math.PI * i) / n;
        return [roundVal(radius * Math.cos(t), 2), roundVal(radius * Math.sin(t), 2)];
      });
      return makeShape('circle', 'Circle', pts);
    }
    case 'ellipse': {
      const n = Math.max(8, Math.round(samples));
      const pts = Array.from({ length: n }, (_, i) => {
        const t = (2 * Math.PI * i) / n;
        return [roundVal(rx * Math.cos(t), 2), roundVal(ry * Math.sin(t), 2)];
      });
      return makeShape('ellipse', 'Ellipse', pts);
    }
    case 'triangle':
      return makeShape(
        'triangle',
        'Triangle',
        generatePolygonPoints({ numPoints: 3, radius, rotationDeg: 90 })
      );
    case 'square':
      return makeShape(
        'square',
        'Square',
        generatePolygonPoints({ numPoints: 4, radius, rotationDeg: 45 })
      );
    case 'hexagon':
      return makeShape(
        'hexagon',
        'Hexagon',
        generatePolygonPoints({ numPoints: 6, radius, rotationDeg: 30 })
      );
    case 'diamond':
      return makeShape(
        'diamond',
        'Diamond',
        generatePolygonPoints({ numPoints: 4, radius, rotationDeg: 0 })
      );
    case 'petal': {
      const n = Math.max(12, Math.round(samples));
      const pts = [];
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        const x = radius * 0.65 * Math.sin(t);
        const y = radius * Math.cos(t) * (0.72 + 0.28 * Math.abs(Math.cos(t)));
        pts.push([roundVal(x, 2), roundVal(y, 2)]);
      }
      return makeShape('petal', 'Petal', pts);
    }
    case 'star':
      return makeShape(
        'star',
        'Star',
        generatePolygonPoints({ numPoints: 5, radius, rotationDeg: 90, isStar: true })
      );
    case 'heart': {
      const n = Math.max(24, Math.round(samples));
      const pts = [];
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push([roundVal((x / 8) * (radius / 2), 2), roundVal((y / 8) * (radius / 2), 2)]);
      }
      return makeShape('heart', 'Heart', pts, 'mask');
    }
    case 'leaf': {
      const n = 20;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        const x = radius * 0.55 * Math.sin(t) * (1 - 0.35 * Math.cos(t));
        const y = radius * 0.95 * Math.cos(t);
        pts.push([roundVal(x, 2), roundVal(y, 2)]);
      }
      return makeShape('leaf', 'Leaf', pts, 'mask');
    }
    case 'lightning': {
      const r = radius;
      const pts = [
        [roundVal(0.15 * r, 2), roundVal(1.0 * r, 2)],
        [roundVal(-0.55 * r, 2), roundVal(0.05 * r, 2)],
        [roundVal(0.02 * r, 2), roundVal(0.05 * r, 2)],
        [roundVal(-0.2 * r, 2), roundVal(-1.0 * r, 2)],
        [roundVal(0.58 * r, 2), roundVal(0.12 * r, 2)],
        [roundVal(0.04 * r, 2), roundVal(0.12 * r, 2)]
      ];
      return makeShape('lightning', 'Lightning Bolt', pts, 'mask');
    }
    default:
      return getShapeGlyph('circle', { samples, radius });
  }
}

export function getShapeLibrary(options = {}) {
  return SHAPE_IDS.map((id) => getShapeGlyph(id, options));
}
