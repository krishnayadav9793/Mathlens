import { RUBRICS_DOCUMENTATION } from './RubikLens/constants/documentation.js';

export const CARROM_DOCUMENTATION = {
  code: 'Sport 02',
  title: 'CarromLens — Exploring Linear Algebra Through Carrom',
  category: 'GameLens • Vector Geometry',
  oneLiner:
    'Use coordinate, displacement, and rotation vectors to describe a striker’s aim and a coin’s movement on a carrom board.',
  formula:
    '\\mathbf{d} = C - S, \\quad \\|\\mathbf{d}\\|_2 = \\sqrt{d_x^2 + d_y^2}, \\quad \\hat{\\mathbf{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|_2}, \\quad d_\\theta = R(\\theta)d_0, \\quad C_n = C_0 + n d_\\theta',
  formulaDisplay: 'd = C − S,  ‖d‖₂ = √(dx² + dy²),  d̂ = d / ‖d‖₂,  dθ = R(θ)d₀,  Cₙ = C₀ + n dθ',
  whatIsThis:
    'CarromLens models a 10 × 10 carrom board as a Cartesian coordinate plane. The coin position C and striker position S are vectors. Subtracting S from C gives the direction and distance between them, while normalizing that displacement produces a unit vector that points toward the coin.',
  whyNeedIt:
    'Position vectors and vector operations provide a precise way to describe aiming and movement. A rotation matrix changes a displacement direction by a chosen angle, allowing successive coin positions to be predicted along the rotated path.',
  subsections: [
    {
      title: 'Board Coordinates and Position Vectors',
      content:
        'The board occupies [0, 10] × [0, 10], with its origin at the bottom-left. The coin C = [c_x, c_y]ᵀ and striker S = [s_x, s_y]ᵀ are position vectors measured from that origin.',
      formula:
        '\\mathbf{C} = \\begin{bmatrix} c_x \\\\ c_y \\end{bmatrix}, \\quad \\mathbf{S} = \\begin{bmatrix} s_x \\\\ s_y \\end{bmatrix}'
    },
    {
      title: 'Direction, Distance, and Normalization',
      content:
        'The displacement d = C − S points from the striker to the coin. Its Euclidean norm gives the straight-line distance. Dividing d by its norm gives a length-one aim direction; when C = S, the distance is zero and a unit direction is undefined.',
      formula:
        '\\mathbf{d} = \\mathbf{C} - \\mathbf{S}, \\quad \\hat{\\mathbf{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|_2} \\quad (\\|\\mathbf{d}\\|_2 \\ne 0)'
    },
    {
      title: 'Coin Movement by Vector Addition',
      content:
        'A displacement Δr updates the coin position by addition. In Step 3, repeated moves use Cₙ = C₀ + nΔr and stop at the board edge.',
      formula:
        '\\mathbf{C}_{n+1} = \\mathbf{C}_n + \\Delta\\mathbf{r}, \\quad \\mathbf{C}_n = \\mathbf{C}_0 + n\\Delta\\mathbf{r}'
    },
    {
      title: 'Direction of Motion with Rotation Matrices',
      content:
        'The rotation matrix R(θ) rotates the initial displacement d₀ counterclockwise by angle θ. The rotated displacement dθ = R(θ)d₀ is then added at each step, giving Cₙ = C₀ + n dθ. Positions outside the board are reported, not placed or bounced.',
      formula:
        'R(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\quad d_\\theta = R(\\theta)d_0, \\quad C_n = C_0 + n d_\\theta'
    },
    {
      title: 'Pocket Direction Vectors & Angles',
      content:
        'From any coin position C = [x, y], each pocket Pᵢ defines a displacement dᵢ = Pᵢ − C, distance Dᵢ = ‖dᵢ‖₂, unit direction d̂ᵢ = dᵢ / ‖dᵢ‖₂, and quadrant-accurate direction angle θᵢ = atan2(dᵢy, dᵢx).',
      formula:
        '\\mathbf{d}_i = P_i - C, \\quad D_i = \\|\\mathbf{d}_i\\|_2, \\quad \\hat{\\mathbf{d}}_i = \\frac{\\mathbf{d}_i}{\\|\\mathbf{d}_i\\|_2}, \\quad \\theta_i = \\operatorname{atan2}(d_{iy}, d_{ix})'
    },
    {
      title: 'Best-Aligned Pocket via Dot Product',
      content:
        'Comparing a unit movement direction d_θ = [cos θ, sin θ] against each pocket unit vector d̂ᵢ gives cos φᵢ = d̂ᵢ · d_θ and angular separation φᵢ = cos⁻¹(d̂ᵢ · d_θ). The pocket(s) with the largest dot product (smallest φᵢ) align best with the shot.',
      formula:
        '\\cos\\phi_i = \\hat{\\mathbf{d}}_i \\cdot \\mathbf{d}_\\theta, \\quad \\phi_i = \\cos^{-1}(\\operatorname{clamp}(\\hat{\\mathbf{d}}_i \\cdot \\mathbf{d}_\\theta, -1, 1))'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Place the Coin and Striker',
      description: 'Read each draggable piece as a position vector on the 10 × 10 coordinate board.'
    },
    {
      step: 2,
      title: 'Find Direction and Distance',
      description:
        'Compute d = C − S, its Euclidean length, and the unit direction toward the coin.'
    },
    {
      step: 3,
      title: 'Add a Displacement',
      description:
        'Advance the coin by repeatedly adding Δr to its position.'
    },
    {
      step: 4,
      title: 'Rotate the Direction of Motion',
      description:
        'Rotate d₀ with R(θ), then add dθ at each step. An out-of-board position is reported without rebound physics.'
    },
    {
      step: 5,
      title: 'Analyze All Four Pocket Directions',
      description:
        'Move the coin with sliders and select any pocket to compare its displacement vector, distance, unit vector, and angle θᵢ.'
    },
    {
      step: 6,
      title: 'Find the Best-Aligned Pocket via Dot Product',
      description:
        'Sweep movement angle θ and coin coordinates to maximize d̂ᵢ · d_θ and minimize angular gap φᵢ.'
    }
  ],
  symbols: [
    { symbol: 'C', name: 'Coin Position', meaning: 'The coin’s 2D coordinate vector on the board.' },
    { symbol: 'S', name: 'Striker Position', meaning: 'The striker’s 2D coordinate vector on the board.' },
    { symbol: 'd = C − S', name: 'Displacement Vector', meaning: 'The vector pointing from the striker to the coin.' },
    { symbol: '‖d‖₂', name: 'Euclidean Distance', meaning: 'The straight-line distance between the striker and coin.' },
    { symbol: 'd̂', name: 'Unit Direction Vector', meaning: 'A length-one vector pointing in the direction from striker to coin.' },
    { symbol: 'Δr', name: 'Movement Displacement', meaning: 'The vector added to the coin position for each Step 3 movement.' },
    { symbol: 'R(θ)', name: 'Rotation Matrix', meaning: 'The 2 × 2 matrix that rotates a direction counterclockwise by angle θ.' },
    { symbol: 'dθ', name: 'Rotated Displacement', meaning: 'The displacement R(θ)d₀ added to the coin at each Step 4 movement.' },
    { symbol: 'θᵢ = atan2(dᵢy, dᵢx)', name: 'Pocket Direction Angle', meaning: 'Quadrant-accurate angle from the coin toward pocket Pᵢ relative to +x.' },
    { symbol: 'φᵢ = cos⁻¹(d̂ᵢ · d_θ)', name: 'Alignment Angle', meaning: 'Angle between the coin’s movement direction d_θ and pocket direction d̂ᵢ.' }
  ],
  workedExample: {
    title: 'Finding the Aim Direction',
    input: 'Let the coin be C = [4, 4]ᵀ and the striker be S = [7, 1]ᵀ:',
    matrixDisplay: [
      [4, 4],
      [7, 1]
    ],
    calculation:
      'd = C − S = [4 − 7, 4 − 1]ᵀ = [−3, 3]ᵀ\n' +
      '‖d‖₂ = √((−3)² + 3²) = √18 ≈ 4.243\n' +
      'd̂ = [−3, 3]ᵀ / √18 ≈ [−0.707, 0.707]ᵀ',
    output: 'The coin lies 3 units left and 3 units above the striker; the unit vector points diagonally toward it.'
  },
  observations: [
    'Dragging either piece changes the displacement vector and distance immediately.',
    'The unit direction has length one and preserves the direction of the original displacement.',
    'When the striker and coin overlap, no unit direction exists because normalizing the zero vector would divide by zero.',
    'Step 3 adds a displacement to update position.',
    'Step 4 rotates the displacement direction; out-of-board positions are reported without rebound physics.'
  ],
  applications: [
    { name: 'Robot Navigation', desc: 'Represent a target offset as a vector and normalize it to obtain a heading direction.' },
    { name: 'Computer Game Movement', desc: 'Use position and displacement vectors to update objects across a bounded play area.' },
    { name: 'Motion Planning', desc: 'Measure distances and plan directional steps between a current position and a target.' }
  ],
  keyTakeaways: [
    'A position on the board is represented by a 2D vector.',
    'Subtracting two position vectors gives the direction and distance between them.',
    'Normalizing a nonzero displacement creates a unit direction vector.',
    'Vector addition updates position at each step.',
    'A rotation matrix changes the displacement direction; out-of-board positions are reported without rebound physics.',
    'Dot products between unit direction vectors rank pocket alignment by minimizing angle φᵢ.'
  ]
};

export const TICTAC_DOCUMENTATION = {
  code: 'Sport 03',
  title: 'TicTacLens — Matrix Representation, Pattern Masks & Linear Pattern Recognition',
  category: 'GameLens • Board & Pattern Matrix',
  oneLiner:
    'Map game symbols onto signed matrices, add sparse move matrices, construct binary winning masks, evaluate patterns via Hadamard and vector dot products, unify all checks as s = Wx, and locate hidden patterns using sliding masks.',
  formula: 'A_n = A_0 + \\sum_{i=1}^{n} M_i, \\quad s = p^T x = \\sum_{i,j}(A \\circ P)_{ij}, \\quad s = Wx',
  formulaDisplay: 'Aₙ = A₀ + ∑ Mᵢ   |   s = Wx',
  whatIsThis:
    'TicTacLens uncovers the linear algebra behind Tic-Tac-Toe across three modules: encoding symbols into $n \\times n$ integer matrices ($X = +1, O = -1, \\text{Empty} = 0$), constructing binary winning pattern masks $P_1 \\dots P_8$, and unifying multi-pattern detection into matrix-vector multiplication $s = Wx$ and 2D sliding-window pattern scans.',
  whyNeedIt:
    'Direct line-by-line checking only suffices for a fixed $3 \\times 3$ grid. Expressing pattern matching as Hadamard products ($A \\circ P$), Frobenius inner products ($p^T x$), combined pattern operators ($W \\in \\mathbb{R}^{8\\times 9}$ or $\\mathbb{R}^{12\\times 25}$), and sliding masks extends the exact same algebra to $5 \\times 5$ and large datasets.',
  subsections: [
    {
      title: 'Module I — Symbols to Matrices & Move Addition',
      content:
        'An empty board starts as $A_0 = 0_{n\\times n}$ across $3\\times 3$, $5\\times 5$, and $10\\times 10$ grids. Each turn adds a sparse move matrix $M_k$ ($+1$ for $X$, $-1$ for $O$) so $A_n = A_0 + \\sum_{i=1}^n M_i$.',
      formula: 'A_k = A_{k-1} + M_k, \\quad X = +1,\\; O = -1,\\; \\text{Empty} = 0'
    },
    {
      title: 'Module II — Pattern Masks, Hadamard Product & Vector Dot Product',
      content:
        'Eight binary masks $P_1 \\dots P_8 \\in \\{0,1\\}^{3\\times 3}$ isolate horizontal, vertical, and diagonal winning lines. For any board $A$ and mask $P$, the Frobenius inner product $s = p^T x = \\sum_{i,j} (A \\circ P)_{ij}$ gives the exact pattern score, which is interpreted alongside direct cell inspection to separate blocked lines from open single marks.',
      formula: 'B = A \\circ P, \\quad s = p^T x = \\sum_{i,j} A_{ij} P_{ij} = \\sum_{i,j} (A \\circ P)_{ij}'
    },
    {
      title: 'Module III & Step 4 — Matrix–Vector Operator Wx & Sliding Masks',
      content:
        'Stacking all vectorized masks as fixed rows of $W$ ($8 \\times 9$ for $3\\times 3$; $12 \\times 25$ for $5\\times 5$) computes every winning line score simultaneously via $s = Wx$. Sliding smaller masks across a larger matrix extends dot-product matching to localized spatial search.',
      formula: 's = Wx, \\quad W_{3\\times 3} \\in \\mathbb{R}^{8\\times 9}, \\quad W_{5\\times 5} \\in \\mathbb{R}^{12\\times 25}'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Encode Board & Add Moves (Steps 1–2)',
      description: 'Place X (+1), O (−1), or Empty (0) on 3×3, 5×5, or 10×10 boards and step through A_k = A_{k−1} + M_k move matrices.'
    },
    {
      step: 2,
      title: 'Build Masks & Compare Three Methods (Steps 3–4)',
      description: 'Construct all eight binary masks P₁–P₈ interactively, then inspect Direct Matching, Hadamard Product (A ∘ P), and Vector Dot Product (pᵀx).'
    },
    {
      step: 3,
      title: 'Detect All Lines via Wx & Scan with Sliding Masks (Steps 5–6)',
      description: 'Compute s = Wx across 3×3 (8×9) and 5×5 (12×25) configurations, then sweep a smaller pattern kernel across larger editable grids.'
    }
  ],
  symbols: [
    { symbol: 'A_n', name: 'Board State Matrix', meaning: 'Signed n × n board matrix formed by adding move matrices onto A₀.' },
    { symbol: 'P_k', name: 'Binary Pattern Mask', meaning: 'Binary mask matrix (3 rows, 3 columns, 2 diagonals for 3×3) selecting target winning cells.' },
    { symbol: 'W', name: 'Combined Pattern Matrix', meaning: 'Fixed matrix stacking vectorized masks as rows (8×9 for 3×3, 12×25 for 5×5).' },
    { symbol: 's = Wx', name: 'Pattern Score Vector', meaning: 'Simultaneous score vector where +n identifies a complete X line and −n a complete O line.' }
  ],
  workedExample: {
    title: 'Simultaneous 3×3 Detection Using s = Wx',
    input: 'Top row filled with X (+1, +1, +1) and sides of middle row filled with O (−1, 0, −1):',
    matrixDisplay: [
      [1, 1, 1],
      [-1, 0, -1],
      [0, 0, 0]
    ],
    calculation:
      'x = [1, 1, 1, −1, 0, −1, 0, 0, 0]ᵀ\n' +
      's = Wx = [3, −2, 0, 0, 1, 0, 1, 1]ᵀ',
    output: 'Entry s₁ = +3 detects the complete X pattern along the first row (P₁) in one multiplication.'
  },
  observations: [
    'The Hadamard product sum ∑(A ∘ P)_{ij} and vector dot product pᵀx always produce identical Frobenius inner-product scores.',
    'Because Blocked [1, 1, −1] and Single X [1, 0, 0] both have score +1, direct cell values determine whether a line is blocked or open.',
    'In s = Wx, the pattern matrix W stays unchanged while only x and the output vector s respond to board edits.'
  ],
  applications: [
    { name: '2D Convolution & Template Matching', desc: 'Sliding a pattern kernel across an array mirrors convolutional feature extraction in computer vision.' },
    { name: 'Linear Feature Scoring', desc: 'Stacking multiple templates as rows of a fixed operator matrix W evaluates all detectors in one matrix–vector pass.' }
  ],
  keyTakeaways: [
    'Every board state reduces to signed matrix addition Aₙ = A₀ + ∑ Mᵢ.',
    'Binary masks turn pattern checks into Hadamard products A ∘ P and dot products pᵀx.',
    'Stacking masks yields Wx = s, and sliding kernels generalize detection across larger grids.'
  ]
};

export const SPORT_DOCUMENTATION = {
  rubik: RUBRICS_DOCUMENTATION,
  carrom: CARROM_DOCUMENTATION,
  tictac: TICTAC_DOCUMENTATION
};
