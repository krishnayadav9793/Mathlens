/**
 * ArtLens Registry
 * Add Art 01, Art 02, ... modules here and register their components in ArtLens/index.js.
 */

export const ART_CATEGORIES = [
  {
    id: 'art-geometry',
    lens: 'art',
    label: 'Art, Symmetry & Visual Patterns',
    shortLabel: 'Art & Geometry',
    description: 'Explore tessellations, color spaces, procedural geometry, and visual harmony through linear algebra',
    iconName: 'Palette',
    color: 'var(--accent-primary, #C59B67)'
  }
];

export const ART_FEATURES = [
  /*
   * Template for adding Art 01:
   * {
   *   id: 'art-01-symmetry',
   *   lens: 'art',
   *   labId: 'symmetry-tessellations',
   *   code: 'Art 01',
   *   slug: 'symmetry-tessellations',
   *   title: 'Symmetry & Tessellation Matrices',
   *   shortTitle: 'Symmetry & Tilings',
   *   category: 'art-geometry',
   *   categoryLabel: 'ArtLens • Symmetry',
   *   iconName: 'Palette',
   *   formula: "X' = R(θ)X + t",
   *   rawFormula: "X' = R(\\theta) X + t",
   *   summary: '...',
   *   concepts: ['Dihedral Symmetry', 'Affine Tilings'],
   *   keywords: ['art', 'symmetry', 'tessellation']
   * }
   */
];

export const ART_VISIBLE_FEATURES = ART_FEATURES.filter((f) => !f.hidden);
export const ART_VISIBLE_CATEGORIES = ART_CATEGORIES.filter(
  (cat) => !cat.hidden && ART_VISIBLE_FEATURES.some((f) => f.category === cat.id)
);

export const ART_COMING_SOON = [
  {
    id: 'symmetry-tessellations',
    code: 'Art 01',
    title: 'Symmetry & Tessellation Matrices',
    formula: "X' = R(2\\pi/n)X + t",
    category: 'ArtLens • Geometric Patterns',
    description: 'Generate Islamic geometric stars, wallpaper tilings, and kaleidoscopic reflections using orthogonal matrices.',
    iconName: 'Palette'
  },
  {
    id: 'color-harmony-spaces',
    code: 'Art 02',
    title: 'Color Spaces & Palette Linear Mixing',
    formula: 'C = \\sum_{i=1}^k w_i C_i, \\quad \\sum w_i = 1',
    category: 'ArtLens • Color Theory',
    description: 'Explore barycentric color mixing, RGB-to-HSL transforms, and convex combinations across artist palettes.',
    iconName: 'Blend'
  },
  {
    id: 'spirograph-fourier',
    code: 'Art 03',
    title: 'Epicycles & Fourier Line Art',
    formula: 'z(t) = \\sum_{k=-N}^{N} c_k e^{i k t}',
    category: 'ArtLens • Harmonic Curves',
    description: 'Draw continuous curves with rotating complex vectors and visualize frequency-domain artistic synthesis.',
    iconName: 'Activity'
  }
];
