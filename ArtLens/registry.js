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
    color: 'var(--accent-primary, #FFFFFF)'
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
  },
  {
    id: 'shape-addition',
    lens: 'art',
    labId: 'shape-addition',
    code: 'Art 02',
    slug: 'shape-addition',
    title: 'Module 2: Create Basic Geometric Shapes Using Addition',
    shortTitle: 'Shape Addition & Vectors',
    category: 'art-geometry',
    categoryLabel: 'ArtLens • Module 2',
    iconName: 'Layers',
    formula: "R = A + B, \\quad \\mathbf{r}(t) = a\\,\\mathbf{r}_1(t) + b\\,\\mathbf{r}_2(t), \\quad A' = A + T",
    rawFormula: "R = A + B, \\quad \\mathbf{r}(t) = a\\,\\mathbf{r}_1(t) + b\\,\\mathbf{r}_2(t), \\quad A' = A + T",
    summary:
      'Superpose shapes on a common pixel grid (A + B = B + A), add parametric coordinate vectors r(t) = a·r₁(t) + b·r₂(t), and reposition shapes via translation A′ = A + T.',
    concepts: [
      'Common Pixel Grid Matrix Addition (A + B)',
      'Commutative Property Through Art (A + B = B + A)',
      'Parametric Vector Addition & Linear Combinations',
      'Reposition Shapes via Matrix Translation A′ = A + T'
    ],
    keywords: [
      'art',
      'artlens',
      'addition',
      'superposition',
      'matrix addition',
      'commutative',
      'flower motif',
      'fish motif',
      'pixel grid',
      'coordinate vectors',
      'linear combination',
      'epitrochoid'
    ]
  },
  {
    id: 'pattern-transforms',
    lens: 'art',
    labId: 'pattern-transforms',
    code: 'Art 03',
    slug: 'pattern-transforms',
    title: 'Module 3: From Simple Shapes to Artistic Patterns',
    shortTitle: 'Rotation, Reflection & Scaling Art',
    category: 'art-geometry',
    categoryLabel: 'ArtLens • Module 3',
    iconName: 'Compass',
    formula: "A' = R(\\theta)A, \\quad A' = M(\\theta)A, \\quad A_k = [R(\\theta)S]^k A",
    rawFormula: "A' = R(\\theta)A, \\quad A' = M(\\theta)A, \\quad A_k = [R(\\theta)S]^k A",
    summary:
      'Generate mandala patterns via cumulative rotation, symmetric motifs via single & successive reflections (M² = I), and self-similar spirals via nested scaling.',
    concepts: [
      'Cumulative Rotation Patterns Aₖ = R(kθ)A',
      'Single & Successive Reflections (Mₓ, Mᵧ, M(θ), M² = I)',
      'Nested Scaling Aₖ = SᵏA',
      'Self-Similar Spiral Art Aₖ = [R(θ)S]ᵏA'
    ],
    keywords: [
      'art',
      'artlens',
      'rotation',
      'reflection',
      'scaling',
      'mandala',
      'symmetry',
      'spiral',
      'nested',
      'self-similar',
      'transformation matrix'
    ]
  },
  {
    id: 'fractal-art',
    lens: 'art',
    labId: 'fractal-art',
    code: 'Art 04',
    slug: 'fractal-art',
    title: 'Module 4: From Simple Shapes to Fractal Art',
    shortTitle: 'Recursive Fractal Trees',
    category: 'art-geometry',
    categoryLabel: 'ArtLens • Module 4',
    iconName: 'Split',
    formula: 'A_1 = R(+\\theta)SA + T, \\quad A_2 = R(-\\theta)SA + T',
    rawFormula: 'A_1 = R(+\\theta)SA + T, \\quad A_2 = R(-\\theta)SA + T',
    summary:
      'Represent a trunk segment as a 2 × 2 matrix and apply scaling, rotation, and endpoint translation recursively (with symmetric and asymmetric rules) to generate self-similar fractal trees.',
    concepts: [
      'Branch Coordinate Matrix A = [[0, 0], [0, L]]',
      'Scaling, Rotation & Translation R(±θ)SA + T',
      '4-Operation Recursive Rule & Origin Re-Centering',
      'Symmetric & Asymmetric Self-Similar Fractal Trees'
    ],
    keywords: [
      'art',
      'artlens',
      'fractal',
      'fractal tree',
      'recursion',
      'self-similarity',
      'branching',
      'scaling',
      'rotation',
      'translation'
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
    code: 'Art 05',
    title: 'Symmetry & Tessellation Matrices',
    formula: "X' = R(2\\pi/n)X + t",
    category: 'ArtLens • Geometric Patterns',
    description: 'Generate Islamic geometric stars, wallpaper tilings, and kaleidoscopic reflections using orthogonal matrices.',
    iconName: 'Palette'
  },
  {
    id: 'color-harmony-spaces',
    code: 'Art 06',
    title: 'Color Spaces & Palette Linear Mixing',
    formula: 'C = \\sum_{i=1}^k w_i C_i, \\quad \\sum w_i = 1',
    category: 'ArtLens • Color Theory',
    description: 'Explore barycentric color mixing, RGB-to-HSL transforms, and convex combinations across artist palettes.',
    iconName: 'Blend'
  },
  {
    id: 'spirograph-fourier',
    code: 'Art 07',
    title: 'Epicycles & Fourier Line Art',
    formula: 'z(t) = \\sum_{k=-N}^{N} c_k e^{i k t}',
    category: 'ArtLens • Harmonic Curves',
    description: 'Draw continuous curves with rotating complex vectors and visualize frequency-domain artistic synthesis.',
    iconName: 'Activity'
  }
];
