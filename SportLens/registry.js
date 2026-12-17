/**
 * SportLens Registry
 * Pure metadata for sports & games linear algebra labs (RubikLens, CarromLens, ...).
 */

export const SPORT_CATEGORIES = [
  {
    id: 'sport-games',
    lens: 'sports',
    label: 'Sports & Games Labs',
    shortLabel: 'Sports & Games',
    description: 'Linear algebra, rotation matrices, symmetry, and vector geometry inside classic games and sports',
    iconName: 'Trophy',
    color: 'var(--accent-primary, #C59B67)'
  }
];

export const SPORT_FEATURES = [
  {
    id: 'rubik',
    lens: 'sports',
    labId: 'rubik',
    code: 'Sport 01',
    slug: 'rubik',
    title: 'RubikLens — Cube Transformations & Rotation Matrices',
    shortTitle: 'RubikLens',
    category: 'sport-games',
    categoryLabel: 'SportLens • Puzzle & Symmetry',
    iconName: 'Box',
    formula: "C' = R(−90°)C,  R⁴ = I,  R⁻¹ = R³ = Rᵀ",
    rawFormula: "C' = R(-90^\\circ) C, \\quad R^4 = I, \\quad R^{-1} = R^3 = R^T",
    summary:
      'Explore six coupled 3×3 numerical cube matrices, 2×2 coordinate rotation, disjoint sticker cycles, and order-4 periodicity on a Rubik’s Cube.',
    concepts: [
      '3×3 Face Matrices & Coupled Strips',
      '2×2 Coordinate Rotation Matrix',
      'Disjoint Cycle Decomposition',
      'Order-4 Periodicity (R⁴ = I)'
    ],
    keywords: [
      'rubik',
      'rubiklens',
      'rubrics',
      'cube',
      'rotation matrix',
      'symmetry',
      'group theory',
      'periodicity',
      'sports'
    ]
  },
  {
    id: 'carrom',
    lens: 'sports',
    labId: 'carrom',
    code: 'Sport 02',
    slug: 'carrom',
    legacyStepNumber: 25,
    title: 'CarromLens — Exploring Linear Algebra Through Carrom',
    shortTitle: 'CarromLens',
    category: 'sport-games',
    categoryLabel: 'SportLens • Vector Geometry',
    iconName: 'Target',
    formula: 'd = C - S,  d̂ = d / ‖d‖₂,  θᵢ = atan2(dᵢy, dᵢx),  cos φᵢ = d̂ᵢ · d_θ',
    rawFormula: '\\mathbf{d}_i = P_i - C, \\quad \\hat{\\mathbf{d}}_i = \\frac{\\mathbf{d}_i}{\\|\\mathbf{d}_i\\|_2}, \\quad \\cos\\phi_i = \\hat{\\mathbf{d}}_i \\cdot \\mathbf{d}_\\theta',
    summary:
      'Explore coordinate vectors, vector subtraction, Euclidean distance, vector addition, rotation matrices, pocket direction angles, and dot-product pocket alignment on a carrom board.',
    concepts: [
      'Carrom Board as a 10×10 Coordinate Plane',
      'Coin and Striker Position Vectors',
      'Relative Displacement d = C − S',
      'Euclidean Distance and Unit Direction Vectors',
      'Vector Addition for Coin Movement',
      'Rotation Matrices for Direction of Motion',
      'Pocket Direction Vectors & Quadrant Angles (atan2)',
      'Dot-Product Alignment & Best Pocket Selection'
    ],
    keywords: [
      'carrom',
      'carromlens',
      'coordinate plane',
      'position vector',
      'direction vector',
      'vector subtraction',
      'euclidean distance',
      'unit vector',
      'vector addition',
      'rotation matrix',
      'direction of motion',
      'striker',
      'coin movement',
      'sports'
    ]
  },
  {
    id: 'tictac',
    lens: 'sports',
    labId: 'tictac',
    code: 'Sport 03',
    slug: 'tictac',
    title: 'TicTacLens — Matrix Representation & Addition on a Game Board',
    shortTitle: 'TicTacLens',
    category: 'sport-games',
    categoryLabel: 'SportLens • Board & Pattern Matrix',
    iconName: 'Grid',
    formula: 'Aₙ = A₀ + M₁ + M₂ + … + Mₙ  (X = 1, O = −1, Empty = 0)',
    rawFormula: 'A_n = A_0 + M_1 + M_2 + \\dots + M_n, \\quad X = 1,\\; O = -1,\\; \\text{Empty} = 0',
    summary:
      'Represent 3×3, 5×5, and 10×10 Tic-Tac-Toe boards as integer matrices (1, −1, 0) and see how each move updates the board state via matrix addition.',
    concepts: [
      'Zero Matrix A₀ as Initial Empty Board',
      'Symbolic-to-Numeric Encoding (X = 1, O = −1, Empty = 0)',
      'Move Matrices Mₖ and Matrix Addition Aₙ = A₀ + ∑Mₖ',
      'Scaling Board Dimensions (3×3, 5×5, 10×10)'
    ],
    keywords: [
      'tictac',
      'tictactoe',
      'tictaclens',
      'tic tac toe',
      'board matrix',
      'zero matrix',
      'matrix addition',
      'pattern representation',
      'sports'
    ]
  }
];

export const SPORT_VISIBLE_FEATURES = SPORT_FEATURES.filter((f) => !f.hidden);
export const SPORT_VISIBLE_CATEGORIES = SPORT_CATEGORIES.filter(
  (cat) => !cat.hidden && SPORT_VISIBLE_FEATURES.some((f) => f.category === cat.id)
);

export const SPORT_COMING_SOON = [
  {
    id: 'billiards',
    title: 'Billiards & Elastic Collisions',
    formula: "\\vec{v}' = \\vec{v} - 2(\\vec{v} \\cdot \\hat{n})\\hat{n}",
    category: 'SportLens Roadmap',
    description: 'Model cushion reflections and momentum transfer on a pool table using vector projections.',
    iconName: 'Target'
  },
  {
    id: 'cricket-trajectory',
    title: 'Projectile & Spin Matrices',
    formula: '\\vec{r}(t) = \\vec{r}_0 + \\vec{v}_0 t + \\tfrac{1}{2}\\vec{g}t^2',
    category: 'SportLens Roadmap',
    description: 'Analyze ball swing, bounce angles, and pitch coordinates in vector space.',
    iconName: 'Activity'
  }
];
