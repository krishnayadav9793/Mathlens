/**
 * LogoLens Registry
 * Pure metadata for typography, linear-algebraic logo design, negative space,
 * and topological invariants (Betti numbers & persistent homology).
 * Icon references use string names resolved via shared/ui/iconMap.js so Node tests stay dependency-free.
 */

export const LOGO_CATEGORIES = [
  {
    id: 'logo-foundations',
    lens: 'logo',
    label: 'Typography & Linear Transforms',
    shortLabel: 'Typography',
    description:
      'Represent letters A–Z as 2 × N coordinate matrices with edge connectivity, build custom fonts, and apply scaling, rotation, reflection, and shearing.',
    iconName: 'Type',
    color: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'logo-composition',
    lens: 'logo',
    label: 'Monograms, Words & Motion',
    shortLabel: 'Monograms & Words',
    description:
      'Combine transformed letters and numbers into monograms, partition words via binary matrices (SPLIT), and lay out text along sinusoidal waves (WAVE).',
    iconName: 'Layers',
    color: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'logo-shapes-space',
    lens: 'logo',
    label: 'Shapes & Negative Space',
    shortLabel: 'Shapes & Masks',
    description:
      'Build symbol-based logos from geometric primitives and craft negative-space emblems with binary subtraction, addition, union, and Hadamard products.',
    iconName: 'Shapes',
    color: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'logo-topology',
    lens: 'logo',
    label: 'Topology, Famous Logos & Studio',
    shortLabel: 'Topology & Studio',
    description:
      'Classify logos by Betti numbers (β₀, β₁) and Euler characteristic χ, explore persistent homology, deconstruct famous brands, and design your own logo.',
    iconName: 'Hexagon',
    color: 'var(--accent-primary, #C59B67)'
  }
];

export const LOGO_FEATURES = [
  {
    id: 'glyph-matrices',
    lens: 'logo',
    labId: 'glyph-matrices',
    code: 'Logo 01',
    slug: 'glyph-matrices',
    title: 'Module 1: Represent Every Letter Using a Matrix',
    shortTitle: 'Letter Matrices (A–Z)',
    category: 'logo-foundations',
    categoryLabel: 'LogoLens • Module 1',
    iconName: 'Type',
    formula: 'A = \\begin{bmatrix} x_1 & \\cdots & x_n \\\\ y_1 & \\cdots & y_n \\end{bmatrix}',
    rawFormula: 'A = \\begin{bmatrix} x_1 & \\cdots & x_n \\\\ y_1 & \\cdots & y_n \\end{bmatrix}',
    summary:
      'Construct straight and curved letters A–Z with coordinate matrices and connectivity lists, drag vertices to design custom fonts, and vary bold thickness t.',
    concepts: [
      '2 × N Coordinate Matrices & Edge Connectivity',
      'Straight vs. Parametric Curved Letters',
      'Interactive Vertex Editing (Custom Fonts)',
      'Thick / Bold Outlines with Thickness Parameter t'
    ],
    keywords: ['logo', 'logolens', 'typography', 'letter', 'matrix', 'alphabet', 'font', 'bold', 'coordinates']
  },
  {
    id: 'glyph-transforms',
    lens: 'logo',
    labId: 'glyph-transforms',
    code: 'Logo 02',
    slug: 'glyph-transforms',
    title: 'Module 2: Transforming Letters into Artistic Designs',
    shortTitle: 'Letter Transforms',
    category: 'logo-foundations',
    categoryLabel: 'LogoLens • Module 2',
    iconName: 'Sliders',
    formula: "A' = R(\\theta)\\,H\\,M\\,S\\,A",
    rawFormula: "A' = R(\\theta)\\,H\\,M\\,S\\,A",
    summary:
      'Apply scaling, rotation, reflection (x-axis, y-axis, y = x), and shearing to letters, combine transforms, and test whether RS equals SR.',
    concepts: [
      'Independent Horizontal & Vertical Scaling',
      'Rotation 0°–360° with Original Ghost Overlay',
      'Reflections & Mirror Symmetry Identification',
      'Shearing & Commutativity (RS vs. SR)'
    ],
    keywords: ['logo', 'logolens', 'scaling', 'rotation', 'reflection', 'shearing', 'commutative', 'determinant']
  },
  {
    id: 'letter-logos',
    lens: 'logo',
    labId: 'letter-logos',
    code: 'Logo 03',
    slug: 'letter-logos',
    title: 'Module 3: From Letters to Letter-Based Logos',
    shortTitle: 'Letter Logos & Monograms',
    category: 'logo-composition',
    categoryLabel: 'LogoLens • Module 3',
    iconName: 'PenTool',
    formula: "A_2 = M_y A + t\\mathbf{1}^T, \\quad L = [A_1 \\mid A_2]",
    rawFormula: "A_2 = M_y A + t\\mathbf{1}^T, \\quad L = [A_1 \\mid A_2]",
    summary:
      'Create letter logos using reflection + translation, rotational repetition, drop/perspective/3D extrusion shadows, and monogram concatenation L = [A₁ | A₂].',
    concepts: [
      'Reflection + Translation (MᵧA + t1ᵀ)',
      'Rotational Repetition R(2πk/n)A',
      'Drop Shadow, Perspective Shadow & 3D Extrusion',
      'Monogram Concatenation (Chanel C, Tilted E, A+V)'
    ],
    keywords: ['logo', 'logolens', 'monogram', 'shadow', '3d', 'extrusion', 'chanel', 'concatenation']
  },
  {
    id: 'split-words',
    lens: 'logo',
    labId: 'split-words',
    code: 'Logo A',
    slug: 'split-words',
    title: 'Activity: SPLIT — Matrix Partitioning & Recovery',
    shortTitle: 'SPLIT Word Partitioning',
    category: 'logo-composition',
    categoryLabel: 'LogoLens • Activity A',
    iconName: 'Scissors',
    formula: "A = \\begin{bmatrix} A_1 \\\\ A_2 \\end{bmatrix}, \\quad B_i' = B_i + T_i\\mathbf{1}^T",
    rawFormula: "A = \\begin{bmatrix} A_1 \\\\ A_2 \\end{bmatrix}, \\quad B_i' = B_i + T_i\\mathbf{1}^T",
    summary:
      'Represent words as binary pixel matrices, split horizontally, diagonally (y = mx + c), or into multiple bands, transform parts, and reconstruct exactly via −Tᵢ.',
    concepts: [
      'Binary Image Matrix Representation Aᵢⱼ ∈ {0, 1}',
      'Horizontal & Vertical Submatrix Partitioning',
      'Diagonal Cutting Line y = mx + c',
      'Multi-Part Transforms & Inverse Recovery'
    ],
    keywords: ['logo', 'logolens', 'split', 'partition', 'binary matrix', 'diagonal', 'inverse', 'crack', 'break']
  },
  {
    id: 'wave-words',
    lens: 'logo',
    labId: 'wave-words',
    code: 'Logo B',
    slug: 'wave-words',
    title: 'Activity: WAVE — Sinusoidal Translation & Rotation',
    shortTitle: 'WAVE Sinusoidal Layout',
    category: 'logo-composition',
    categoryLabel: 'LogoLens • Activity B',
    iconName: 'Activity',
    formula: 'y = a\\sin(kx + \\phi), \\quad \\theta_i = \\tan^{-1}[ak\\cos(kx_i + \\phi)]',
    rawFormula: 'y = a\\sin(kx + \\phi), \\quad \\theta_i = \\tan^{-1}[ak\\cos(kx_i + \\phi)]',
    summary:
      'Position letters along a sine curve using vertical translation vectors and orient each glyph tangent to the local slope dy/dx = ka·cos(kx + φ).',
    concepts: [
      'Amplitude a, Frequency k & Phase φ',
      'Per-Letter Vertical Translation Vectors',
      'Local Derivative Slope dy/dx',
      'Tangent-Aligned Rotation R(θᵢ)'
    ],
    keywords: ['logo', 'logolens', 'wave', 'sine', 'sinusoidal', 'slope', 'tangent', 'rotation']
  },
  {
    id: 'number-logos',
    lens: 'logo',
    labId: 'number-logos',
    code: 'Logo 04',
    slug: 'number-logos',
    title: 'Module 4: From Numbers to Creative Logos',
    shortTitle: 'Number & Brand Logos',
    category: 'logo-composition',
    categoryLabel: 'LogoLens • Module 4',
    iconName: 'Binary',
    formula: "N' = S_x R(90^\\circ) N_8, \\quad F' = H_x F",
    rawFormula: "N' = S_x R(90^\\circ) N_8, \\quad F' = H_x F",
    summary:
      'Build 0–9 coordinate matrices, discover transforms like 6 → 9, 8 → ∞, and 2 → 5, compose 25 monograms, and reconstruct F1, 3M, and 7-ELEVEN inspired marks.',
    concepts: [
      'Digits 0–9 Coordinate Matrices & Editing',
      'Symmetry Links (6↔9, 8↔∞, 2↔5)',
      'Two-Number Monogram Concatenation',
      'Letter + Number Brand Marks (F1, 3M, 7-ELEVEN)'
    ],
    keywords: ['logo', 'logolens', 'numbers', 'digits', 'infinity', 'f1', '3m', '7-eleven', 'shear']
  },
  {
    id: 'shape-logos',
    lens: 'logo',
    labId: 'shape-logos',
    code: 'Logo 05',
    slug: 'shape-logos',
    title: 'Module 5: From Geometrical Shapes to Symbol Logos',
    shortTitle: 'Shape-Based Symbols',
    category: 'logo-shapes-space',
    categoryLabel: 'LogoLens • Module 5',
    iconName: 'Shapes',
    formula: "A_k = S_k A + t\\mathbf{1}^T, \\quad A_k = R(2\\pi k / n)A",
    rawFormula: "A_k = S_k A + t\\mathbf{1}^T, \\quad A_k = R(2\\pi k / n)A",
    summary:
      'Explore a coordinate-matrix library of 8 geometric primitives and craft minimal, recognizable symbol logos via scaling, translation, and rotational symmetry.',
    concepts: [
      '8-Shape Coordinate Matrix Library',
      'Translation & Scaling Sequences',
      '120°, 90°, and 60° Rotational Symmetry',
      'Minimal Distinctive Symbol Design'
    ],
    keywords: ['logo', 'logolens', 'shapes', 'circle', 'ellipse', 'triangle', 'hexagon', 'petal', 'star', 'symbol']
  },
  {
    id: 'negative-space',
    lens: 'logo',
    labId: 'negative-space',
    code: 'Logo 06',
    slug: 'negative-space',
    title: 'Module 6: The Art of Negative Space in Logo Design',
    shortTitle: 'Negative Space & Masks',
    category: 'logo-shapes-space',
    categoryLabel: 'LogoLens • Module 6',
    iconName: 'Blend',
    formula: 'L = A - A \\odot H, \\quad L = \\min(A + H, 1), \\quad L = A \\odot H',
    rawFormula: 'L = A - A \\odot H, \\quad L = \\min(A + H, 1), \\quad L = A \\odot H',
    summary:
      'Use binary matrices and the Hadamard product to carve hidden shapes inside letters, inspect 0/1/2 superposition states, extract intersections, and design custom masks.',
    concepts: [
      'Mask Subtraction A − A ⊙ H (A minus Heart)',
      'Matrix Addition (0 / 1 / 2 Overlap States)',
      'Element-Wise Union min(A + H, 1)',
      'Hadamard Intersection A ⊙ H & Custom Studio'
    ],
    keywords: ['logo', 'logolens', 'negative space', 'mask', 'hadamard', 'heart', 'subtraction', 'union', 'intersection']
  },
  {
    id: 'topology-basics',
    lens: 'logo',
    labId: 'topology-basics',
    code: 'Logo 07',
    slug: 'topology-basics',
    title: 'Module 7: Discovering Topology via Letters & Numbers',
    shortTitle: 'Topology & Betti Numbers',
    category: 'logo-topology',
    categoryLabel: 'LogoLens • Module 7',
    iconName: 'Scan',
    formula: 't = (\\beta_0, \\beta_1), \\quad \\chi = \\beta_0 - \\beta_1',
    rawFormula: 't = (\\beta_0, \\beta_1), \\quad \\chi = \\beta_0 - \\beta_1',
    summary:
      'Compute connected components (β₀), enclosed holes (β₁), and Euler characteristic χ across A–Z, 0–9, and symbols; test invariance under det(M) ≠ 0 vs. cutting.',
    concepts: [
      'Betti Numbers β₀ (Components) & β₁ (Holes)',
      'Euler Characteristic χ = β₀ − β₁',
      'Grouping Patterns by Identical (β₀, β₁)',
      'Invariance Under Invertible Transforms vs. Cutting'
    ],
    keywords: ['logo', 'logolens', 'topology', 'betti', 'euler', 'holes', 'components', 'invariant']
  },
  {
    id: 'topology-logos',
    lens: 'logo',
    labId: 'topology-logos',
    code: 'Logo 08',
    slug: 'topology-logos',
    title: 'Module 8: Understanding & Designing Logos via Topology',
    shortTitle: 'Transitions & Persistence',
    category: 'logo-topology',
    categoryLabel: 'LogoLens • Module 8',
    iconName: 'Network',
    formula: 'd > 2r \\implies \\beta_0: 1 \\to 2, \\quad (1,1) \\to (1,2) \\to (1,3)',
    rawFormula: 'd > 2r \\implies \\beta_0: 1 \\to 2, \\quad (1,1) \\to (1,2) \\to (1,3)',
    summary:
      'Explore topological transitions (Mastercard d > 2r, overlapping rings creating new holes), persistent homology barcodes, Mercedes evolution, and inverse design challenges.',
    concepts: [
      'Topological Transitions via Continuous Sliders',
      'Superposition Creating New Holes',
      'Persistent Homology & Birth–Death Barcodes',
      'Inverse Topology Design (One Topology, Many Logos)'
    ],
    keywords: ['logo', 'logolens', 'persistent homology', 'barcode', 'transition', 'mastercard', 'mercedes', 'inverse']
  },
  {
    id: 'famous-logos',
    lens: 'logo',
    labId: 'famous-logos',
    code: 'Logo 09',
    slug: 'famous-logos',
    title: 'Module 9: Mathematics Behind Famous Logos & Upload Lab',
    shortTitle: 'Famous Logos & Upload',
    category: 'logo-topology',
    categoryLabel: 'LogoLens • Module 9',
    iconName: 'Upload',
    formula: 'C = O - P, \\quad C\' = CJ, \\quad v_k = R(120^\\circ k)\\,v',
    rawFormula: 'C = O - P, \\quad C\' = CJ, \\quad v_k = R(120^\\circ k)\\,v',
    summary:
      'Deconstruct Audi, Olympic, Toyota, Chanel, Mercedes-Benz, BMW, Target, Microsoft, Mitsubishi, and Adidas — or upload your own logo to analyze β₀, β₁, χ, and symmetry.',
    concepts: [
      '1D & 2D Ring Translations (Audi & Olympic)',
      'Scaled Ellipses & Radial Vectors (Toyota & Mercedes)',
      'Brand Gallery (BMW, Target, MS, Mitsubishi, Adidas)',
      'Upload Your Own Logo Feature Analyzer'
    ],
    keywords: ['logo', 'logolens', 'audi', 'olympic', 'toyota', 'chanel', 'mercedes', 'bmw', 'target', 'microsoft', 'mitsubishi', 'adidas', 'upload']
  },
  {
    id: 'logo-studio',
    lens: 'logo',
    labId: 'logo-studio',
    code: 'Logo 10',
    slug: 'logo-studio',
    title: 'Module 10: Design Your Own Logo Studio',
    shortTitle: 'Custom Logo Studio',
    category: 'logo-topology',
    categoryLabel: 'LogoLens • Module 10',
    iconName: 'Wand2',
    formula: 'L = \\mathcal{O}\\bigl(T_i R_i H_i M_i S_i B_i\\bigr), \\quad (\\beta_0, \\beta_1) = (\\beta_0^*, \\beta_1^*)',
    rawFormula: 'L = \\mathcal{O}\\bigl(T_i R_i H_i M_i S_i B_i\\bigr), \\quad (\\beta_0, \\beta_1) = (\\beta_0^*, \\beta_1^*)',
    summary:
      'Capstone studio combining letters, numbers, and shapes with affine transforms, negative-space blends, symmetry constraints, live Betti validators, and PNG/SVG export.',
    concepts: [
      'Multi-Layer Building Blocks (Letters, Digits, Shapes)',
      'Full Affine Transforms & Masking Operations',
      'Reflection & n-Fold Rotational Symmetry Constraints',
      'Target (β₀, β₁) Validator & PNG/SVG Export'
    ],
    keywords: ['logo', 'logolens', 'studio', 'design', 'custom', 'capstone', 'export', 'symmetry', 'betti']
  }
];

export const LOGO_VISIBLE_FEATURES = LOGO_FEATURES.filter((f) => !f.hidden);
export const LOGO_VISIBLE_CATEGORIES = LOGO_CATEGORIES.filter(
  (cat) => !cat.hidden && LOGO_VISIBLE_FEATURES.some((f) => f.category === cat.id)
);

export const LOGO_COMING_SOON = [];
