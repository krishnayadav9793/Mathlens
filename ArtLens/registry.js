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
  },
  {
    id: 'art-fractals',
    lens: 'art',
    label: 'Recursive Fractals & Custom Art',
    shortLabel: 'Fractals & Custom',
    description: 'Build recursive fractal trees, Koch snowflakes, Sierpiński triangles, Pythagoras trees, and user-defined IFS fractals',
    iconName: 'Network',
    color: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'art-logo-lens',
    lens: 'art',
    label: 'LOGO Lens: Typography & Logo Design',
    shortLabel: 'LOGO Lens',
    description: 'Represent A–Z letters and bold typography as 2 × n matrices, explore artistic transformations & commutativity, and design reflected logos',
    iconName: 'Compass',
    color: 'var(--accent-primary, #38BDF8)'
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
    formula: "R = A + B, \\quad r(t) = a\\,r_1(t) + b\\,r_2(t), \\quad A' = A + T",
    rawFormula: "R = A + B, \\quad \\mathbf{r}(t) = a\\,\\mathbf{r}_1(t) + b\\,\\mathbf{r}_2(t), \\quad A' = A + T",
    summary:
      'Superpose shapes on a common pixel grid (A + B = B + A), add parametric coordinate vectors r(t) = a·r₁(t) + b·r₂(t), and reposition shapes via translation A′ = A + T.',
    concepts: [
      'Common Pixel Grid Matrix Addition (A + B)',
      'Commutative Property Through Art (A + B = B + A)',
      'Parametric Vector Addition & Linear Combinations',
      'Repositioning Shapes via Translation Matrix A′ = A + T'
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
  },
  {
    id: 'koch-snowflake',
    lens: 'art',
    labId: 'koch-snowflake',
    code: 'Art 05',
    slug: 'koch-snowflake',
    title: 'Module 5: Koch Curve & Koch Snowflake',
    shortTitle: 'Koch Snowflake',
    category: 'art-fractals',
    categoryLabel: 'ArtLens • Module 5',
    iconName: 'Sparkles',
    formula: "S = \\tfrac{1}{3}I_2, \\quad C_1' = R(60^\\circ)SA + T_1, \\quad L_k = L_0\\left(\\tfrac{4}{3}\\right)^k",
    rawFormula: "S = \\tfrac{1}{3}I_2, \\quad C_1' = R(60^\\circ)SA + T_1, \\quad L_k = L_0\\left(\\tfrac{4}{3}\\right)^k",
    summary:
      'Trisect a segment with S = (1/3)I₂, replace the middle third with ±60° arms, and apply outward replacement to an equilateral triangle to build the Koch snowflake.',
    concepts: [
      'Segment Trisection via S = (1/3)I₂ & Translation',
      'Middle Replacement at +60° and −60°',
      'Segment Replacement vs. Retention',
      'Unbounded Perimeter (4/3)ᵏ with Finite Snowflake Area'
    ],
    keywords: ['art', 'artlens', 'koch', 'snowflake', 'curve', 'fractal', 'trisection', 'perimeter']
  },
  {
    id: 'sierpinski-triangle',
    lens: 'art',
    labId: 'sierpinski-triangle',
    code: 'Art 06',
    slug: 'sierpinski-triangle',
    title: 'Module 6: Sierpiński Triangle',
    shortTitle: 'Sierpiński Triangle',
    category: 'art-fractals',
    categoryLabel: 'ArtLens • Module 6',
    iconName: 'Layers',
    formula: 'F_i(X) = sX + (1-s)\\mathbf{v}_i, \\quad S = \\begin{bmatrix} 0.5 & 0 \\\\ 0 & 0.5 \\end{bmatrix}',
    rawFormula: 'F_i(X) = sX + (1-s)\\mathbf{v}_i, \\quad S = \\begin{bmatrix} 0.5 & 0 \\\\ 0 & 0.5 \\end{bmatrix}',
    summary:
      'Generate the Sierpiński gasket either via 3 scaled-and-translated triangle copies or by removing the central inverted triangle, and explore why s = 0.5 is critical.',
    concepts: [
      'Scaling Matrix S = 0.5 I₂ & Quarter-Area Reduction',
      'Three Translated Copies vs. Central Inverted Removal',
      'Vertex-Centered Contraction Maps F₁, F₂, F₃',
      'Critical Scaling Factor s = 0.5 (Gaps vs. Overlap)'
    ],
    keywords: ['art', 'artlens', 'sierpinski', 'triangle', 'gasket', 'ifs', 'fractal', 'scaling']
  },
  {
    id: 'pythagoras-tree',
    lens: 'art',
    labId: 'pythagoras-tree',
    code: 'Art 07',
    slug: 'pythagoras-tree',
    title: 'Module 7: Pythagoras Tree',
    shortTitle: 'Pythagoras Tree',
    category: 'art-fractals',
    categoryLabel: 'ArtLens • Module 7',
    iconName: 'Box',
    formula: 's = \\frac{1}{\\sqrt{2}}, \\quad A_L = R(45^\\circ)SA + T_U, \\quad A_R = R(-45^\\circ)SA + T_V',
    rawFormula: 's = \\frac{1}{\\sqrt{2}}, \\quad A_L = R(45^\\circ)SA + T_U, \\quad A_R = R(-45^\\circ)SA + T_V',
    summary:
      'Build a branching tree of squares by placing an isosceles right triangle atop a base square, scaling by 1/√2, rotating ±45°, and recursing on each new square.',
    concepts: [
      '2 × 4 Square Coordinate Matrix & Right-Triangle Cap',
      'Pythagorean Scaling Factor s = 1/√2',
      '±45° Rotation & Corner Anchor Translation',
      'Area Conservation cos²α + sin²α = 1'
    ],
    keywords: ['art', 'artlens', 'pythagoras', 'tree', 'square', 'right triangle', 'fractal']
  },
  {
    id: 'custom-shape',
    lens: 'art',
    labId: 'custom-shape',
    code: 'Art 08',
    slug: 'custom-shape',
    title: 'Module 8: Create Your Own Shape & Transforms',
    shortTitle: 'Custom Shape Studio',
    category: 'art-fractals',
    categoryLabel: 'ArtLens • Module 8',
    iconName: 'Sliders',
    formula: "A' = R(\\theta)\\,H\\,M\\,S\\,A + T",
    rawFormula: "A' = R(\\theta)\\,H\\,M\\,S\\,A + T",
    summary:
      'Draw custom polygons on the plane, edit their 2 × N coordinate matrix bi-directionally, apply scaling, rotation, reflection, shearing, and superposition, and export to Module 9.',
    concepts: [
      'Interactive Vertex Placement on 2D Plane',
      'Bi-Directional Matrix & Drag Synchronization',
      'Shearing Matrix H alongside Rotation & Reflection',
      'Export Custom Initiator A to Fractal Builder'
    ],
    keywords: ['art', 'artlens', 'custom', 'shape', 'draw', 'shear', 'matrix', 'editor']
  },
  {
    id: 'custom-fractal',
    lens: 'art',
    labId: 'custom-fractal',
    code: 'Art 09',
    slug: 'custom-fractal',
    title: 'Module 9: Create Your Own Fractal',
    shortTitle: 'Custom Fractal Builder',
    category: 'art-fractals',
    categoryLabel: 'ArtLens • Module 9',
    iconName: 'Network',
    formula: 'A_i = R(\\theta_i)\\,H_i\\,M_i\\,S_i\\,A + T_i',
    rawFormula: 'A_i = R(\\theta_i)\\,H_i\\,M_i\\,S_i\\,A + T_i',
    summary:
      'Design personalized fractals from Line, Triangle, Square, Circle, or Custom shapes by configuring multiple affine copy rules, choosing Retain vs. Replace, and stepping iterations.',
    concepts: [
      'Multi-Copy Affine Rule Construction',
      'Identity Matrix Substitution for Inactive Transforms',
      'Retain Parent vs. Replace Parent Recursion',
      'Step-by-Step Iteration & Resultant Matrix Inspection'
    ],
    keywords: ['art', 'artlens', 'custom', 'fractal', 'ifs', 'builder', 'retain', 'replace']
  },
  {
    id: 'christmas-tree',
    lens: 'art',
    labId: 'christmas-tree',
    code: 'Art 10',
    slug: 'christmas-tree',
    title: 'Module 10: Creating a Christmas Tree',
    shortTitle: 'Christmas Tree',
    category: 'art-geometry',
    categoryLabel: 'ArtLens • Module 10',
    iconName: 'Sparkles',
    formula: 'M = [A₁ | A₂ | … | A₁₀ | B] ∈ ℝ²ˣⁿ',
    rawFormula: 'M = \\begin{bmatrix} A_1 & A_2 & \\dots & A_{10} & B \\end{bmatrix}, \\quad A_i = A + T_i',
    summary:
      'Build a complete geometric Christmas tree with 2 × n coordinate matrices: define base shape A, translate copies Aᵢ = A + Tᵢ on a triangular lattice, craft trunk matrix B, and concatenate into M.',
    concepts: [
      'Parametric Circle & Polygon Matrix A',
      'Triangular Lattice Translation Aᵢ = A + Tᵢ',
      'Trapezium Trunk Coordinate Matrix B',
      'Horizontal Matrix Concatenation M = [A₁ … A₁₀ B]'
    ],
    keywords: ['art', 'artlens', 'christmas', 'tree', 'translation', 'matrix', 'concatenation', 'trunk', 'circle', 'polygon']
  },
  {
    id: 'logo-lens',
    lens: 'art',
    labId: 'logo-lens',
    code: 'Art 11',
    slug: 'logo-lens',
    title: 'LOGO Lens I: Matrix Typography & Letter Transforms',
    shortTitle: 'LOGO Lens I',
    category: 'art-logo-lens',
    categoryLabel: 'ArtLens • LOGO Lens',
    iconName: 'Compass',
    formula: 'X\' = R(\\theta)\\,H\\,M\\,S\\,X, \\quad M_{\\text{logo}} = [L_1 \\; M_y L_1]',
    rawFormula: 'X\' = R(\\theta)\\,H\\,M\\,S\\,X, \\quad M_{\\text{logo}} = \\begin{bmatrix} L_1 & M_y L_1 \\end{bmatrix}',
    summary:
      'Encode all 26 letters and bold polygonal E as 2 × n matrices, edit custom fonts interactively, test transformation commutativity, and mirror letters into symmetric logos.',
    concepts: [
      '2 × n Letter Coordinate Matrices & Stroke Connectivity',
      'Interactive Custom Font Editing & Bold Thickness t',
      '2D Transform Composition & Commutativity Exploration',
      'Mirror-Symmetric Letter & Monogram Concatenation'
    ],
    keywords: ['art', 'artlens', 'logo', 'typography', 'letter', 'font', 'bold', 'reflection', 'commutativity', 'monogram']
  },
  {
    id: 'logo-studio',
    lens: 'art',
    labId: 'logo-studio',
    code: 'Art 12',
    slug: 'logo-studio',
    title: 'LOGO Lens II: Monograms, Numbers, Symbols & Studio',
    shortTitle: 'LOGO Lens II',
    category: 'art-logo-lens',
    categoryLabel: 'ArtLens • LOGO Lens',
    iconName: 'Sparkles',
    formula: 'M_{\\text{neg}} = M_A - M_{\\text{heart}}, \\quad M_{\\text{Olympic}} = [C_1 \\; C_2 \\; C_3 \\; C_4 \\; C_5]',
    rawFormula: 'M_{\\text{neg}} = M_A - M_{\\text{heart}}, \\quad M_{\\text{Olympic}} = \\begin{bmatrix} C_1 & C_2 & C_3 & C_4 & C_5 \\end{bmatrix}',
    summary:
      'Build translated/rotated/shadowed letter monograms (Chanel C, tilted E, A+V), digit symmetries (0–9, 6↔9, 8→∞, 2↔5, F1), symbol logos, negative space masks, Olympic rings & custom studio.',
    concepts: [
      'Shadows (HSA + t1ᵀ), Extrusions & Monogram Composition',
      'Numeric Matrices (0–9) & Alphanumeric F1 / 3M Shear Logos',
      'Binary Negative-Space Subtraction (M_A − M_heart)',
      'Olympic 5-Ring Decoding & 3-Panel Logo Design Studio'
    ],
    keywords: ['art', 'artlens', 'logo', 'studio', 'monogram', 'chanel', 'numbers', 'f1', 'negative', 'space', 'olympic', 'symbol']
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
