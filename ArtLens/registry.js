/**
 * ArtLens Registry
 * Registers Art 01+ modules and upcoming creative linear algebra topics.
 */

export const ART_CATEGORIES = [
  {
    id: 'art-geometry',
    lens: 'art',
    label: 'Art, Shapes & Coordinate Geometry',
    shortLabel: 'Art & Shapes',
    description: 'Create points, lines, polygons, spirals, flower petals, and concentric circles using 2 × N coordinate matrices',
    iconName: 'Palette',
    color: 'var(--accent-primary, #C59B67)'
  }
];

export const ART_FEATURES = [
  {
    id: 'basic-shapes',
    lens: 'art',
    labId: 'basic-shapes',
    code: 'Art 01',
    slug: 'basic-shapes',
    title: 'Module 1: Create Basic Geometric Shapes',
    shortTitle: 'Basic Geometric Shapes',
    category: 'art-geometry',
    categoryLabel: 'ArtLens • Module 1',
    iconName: 'Palette',
    formula: 'A = [p₁ | p₂ | … | pₙ] ∈ ℝ²ˣᴺ',
    rawFormula: 'A = \\begin{bmatrix} x_1 & x_2 & \\cdots & x_N \\\\ y_1 & y_2 & \\cdots & y_N \\end{bmatrix} \\in \\mathbb{R}^{2 \\times N}',
    summary:
      'Choose (x, y) coordinates and the number of points N to build points, lines, polygons, spirals, flower petals, and concentric circles from 2 × N matrices.',
    concepts: [
      '2 × 1 Column Vector as a Point',
      '2 × 2 Matrix as a Line Segment',
      'Polygons, Spirals & Flower Petals',
      'Concentric Circles via Scaled Ring Matrices'
    ],
    keywords: [
      'art',
      'artlens',
      'shapes',
      'point',
      'line',
      'polygon',
      'spiral',
      'petal',
      'flower',
      'concentric circles',
      'coordinate matrix'
    ]
  }
];

export const ART_VISIBLE_FEATURES = ART_FEATURES.filter((f) => !f.hidden);
export const ART_VISIBLE_CATEGORIES = ART_CATEGORIES.filter(
  (cat) => !cat.hidden && ART_VISIBLE_FEATURES.some((f) => f.category === cat.id)
);

export const ART_COMING_SOON = [
  {
    id: 'symmetry-tessellations',
    code: 'Art 02',
    title: 'Symmetry & Tessellation Matrices',
    formula: "X' = R(2\\pi/n)X + t",
    category: 'ArtLens • Geometric Patterns',
    description: 'Generate Islamic geometric stars, wallpaper tilings, and kaleidoscopic reflections using orthogonal matrices.',
    iconName: 'Palette'
  },
  {
    id: 'color-harmony-spaces',
    code: 'Art 03',
    title: 'Color Spaces & Palette Linear Mixing',
    formula: 'C = \\sum_{i=1}^k w_i C_i, \\quad \\sum w_i = 1',
    category: 'ArtLens • Color Theory',
    description: 'Explore barycentric color mixing, RGB-to-HSL transforms, and convex combinations across artist palettes.',
    iconName: 'Blend'
  },
  {
    id: 'spirograph-fourier',
    code: 'Art 04',
    title: 'Epicycles & Fourier Line Art',
    formula: 'z(t) = \\sum_{k=-N}^{N} c_k e^{i k t}',
    category: 'ArtLens • Harmonic Curves',
    description: 'Draw continuous curves with rotating complex vectors and visualize frequency-domain artistic synthesis.',
    iconName: 'Activity'
  }
];
