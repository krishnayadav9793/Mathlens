/**
 * LogoLens Famous Logo Mathematical Definitions (Modules 4 & 9)
 * Provides parametric primitives & metadata for interactive deconstruction.
 */

export const FAMOUS_LOGO_CATALOG = [
  {
    id: 'audi',
    name: 'Audi',
    category: 'Translation (1D)',
    formula: 'C_k = C + k\\begin{bmatrix} d \\\\ 0 \\end{bmatrix}, \\quad k = 0,1,2,3',
    defaultBetti: '(1, 7)',
    separatedBetti: '(4, 4)',
    description: 'Four identical rings translated horizontally along one axis. When d < 2r, overlapping regions turn 4 independent holes into 7 enclosed holes.'
  },
  {
    id: 'olympic',
    name: 'Olympic Rings',
    category: 'Translation (2D)',
    formula: 'C_k = C + \\begin{bmatrix} t_{x,k} \\\\ t_{y,k} \\end{bmatrix}, \\quad k = 0,\\dots,4',
    defaultBetti: '(1, 9)',
    separatedBetti: '(5, 5)',
    description: 'Five rings translated along both horizontal and vertical axes in two staggered rows.'
  },
  {
    id: 'toyota',
    name: 'Toyota',
    category: 'Anisotropic Scaling',
    formula: 'E_k = S_k C, \\quad s_x \\neq s_y',
    defaultBetti: '(1, 6)',
    separatedBetti: '(3, 3)',
    description: 'Three ellipses derived from a single circle via non-uniform scaling matrices S₁, S₂, S₃.'
  },
  {
    id: 'chanel',
    name: 'Chanel',
    category: 'Masking & Reflection',
    formula: 'C = O - P, \\quad C\' = M_y C + t\\mathbf{1}^T',
    defaultBetti: '(1, 1)',
    separatedBetti: '(2, 0)',
    description: 'Two C-shaped arcs (each with β₁ = 0) reflected and translated until they enclose a central hole: (2, 0) → (1, 1).'
  },
  {
    id: 'mercedes',
    name: 'Mercedes-Benz',
    category: 'Rotational Symmetry',
    formula: 'v_k = R(120^\\circ k)\\begin{bmatrix} 0 \\\\ r \\end{bmatrix}, \\quad k = 0,1,2',
    defaultBetti: '(1, 3)',
    separatedBetti: '(1, 1)',
    description: 'One circular ring partitioned by three radial vectors at 0°, 120°, and 240°: (1, 1) → (1, 2) → (1, 3).'
  },
  {
    id: 'bmw',
    name: 'BMW',
    category: 'Radial Partitioning',
    formula: 'Q_k = R(90^\\circ k)\\,Q_0, \\quad k = 0,1,2,3',
    defaultBetti: '(1, 4)',
    separatedBetti: '(1, 1)',
    description: 'Concentric circular rings with four quadrants alternating blue and white via 90° rotations.'
  },
  {
    id: 'target',
    name: 'Target',
    category: 'Concentric Scaling',
    formula: 'R_k = s_k C, \\quad s_1 > s_2 > s_3',
    defaultBetti: '(2, 1)',
    separatedBetti: '(2, 1)',
    description: 'A central solid disk inside a scaled outer ring — two disconnected components with one enclosed ring hole.'
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    category: '2×2 Grid Translation',
    formula: 'Q_{ij} = Q + \\begin{bmatrix} i\\,d \\\\ j\\,d \\end{bmatrix}, \\quad i,j \\in \\{0,1\\}',
    defaultBetti: '(4, 0)',
    separatedBetti: '(4, 0)',
    description: 'Four congruent squares arranged in a 2×2 grid using independent horizontal and vertical translation vectors.'
  },
  {
    id: 'mitsubishi',
    name: 'Mitsubishi',
    category: '3-Fold Rotation',
    formula: 'D_k = R(120^\\circ k)\\,D_0, \\quad k = 0,1,2',
    defaultBetti: '(3, 0)',
    separatedBetti: '(3, 0)',
    description: 'A single rhombus/diamond rotated by 0°, 120°, and 240° around a shared center vertex.'
  },
  {
    id: 'adidas',
    name: 'Adidas',
    category: 'Shearing, Rotation & Scaling',
    formula: 'B_k = R(\\theta) S_k B_0 + t_k\\mathbf{1}^T',
    defaultBetti: '(3, 0)',
    separatedBetti: '(3, 0)',
    description: 'Three progressively scaled rectangular bars rotated into diagonal parallel stripes and clipped along a common baseline.'
  }
];

/**
 * Generates circle ring SVG/coordinate descriptors for Audi & Olympic logos.
 */
export function buildAudiRings({ radius = 1, spacing = 1.55 } = {}) {
  return [0, 1, 2, 3].map((i) => ({
    cx: (i - 1.5) * spacing,
    cy: 0,
    r: radius,
    color: '#1e293b'
  }));
}

export function buildOlympicRings({ radius = 1, dx = 2.3, dy = 1.0 } = {}) {
  return [
    { cx: -dx, cy: dy * 0.5, r: radius, color: '#0284c7' },
    { cx: 0, cy: dy * 0.5, r: radius, color: '#111827' },
    { cx: dx, cy: dy * 0.5, r: radius, color: '#dc2626' },
    { cx: -dx / 2, cy: -dy * 0.5, r: radius, color: '#eab308' },
    { cx: dx / 2, cy: -dy * 0.5, r: radius, color: '#16a34a' }
  ];
}

export function buildToyotaEllipses({ scale = 1 } = {}) {
  return [
    { cx: 0, cy: 0, rx: 3.1 * scale, ry: 2.0 * scale },
    { cx: 0, cy: 0.72 * scale, rx: 2.1 * scale, ry: 0.78 * scale },
    { cx: 0, cy: 0, rx: 0.78 * scale, ry: 1.92 * scale }
  ];
}

export function buildMercedesVectors({ radius = 2.2, branches = 3, baseAngleDeg = 90 } = {}) {
  const vectors = [];
  for (let k = 0; k < Math.max(0, Math.min(3, branches)); k++) {
    const rad = ((baseAngleDeg + k * 120) * Math.PI) / 180;
    vectors.push({
      x1: 0,
      y1: 0,
      x2: radius * Math.cos(rad),
      y2: radius * Math.sin(rad)
    });
  }
  return vectors;
}
