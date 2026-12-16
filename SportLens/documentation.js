import { RUBRICS_DOCUMENTATION } from './RubikLens/constants/documentation.js';

export const CARROM_DOCUMENTATION = {
  code: 'Sport 02',
  title: 'CarromLens — Exploring Linear Algebra Through Carrom',
  category: 'SportLens • Vector Geometry',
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
  title: 'TicTacLens — Matrix Representation & Addition on a Game Board',
  category: 'SportLens • Board & Pattern Matrix',
  oneLiner:
    'Encode Tic-Tac-Toe moves as matrices and track the live board state through matrix addition.',
  formula: 'A_n = A_0 + M_1 + M_2 + \\dots + M_n, \\quad X = 1, \\; O = -1, \\; \\text{Empty} = 0',
  formulaDisplay: 'Aₙ = A₀ + M₁ + M₂ + … + Mₙ',
  whatIsThis:
    'TicTacLens maps an interactive n × n Tic-Tac-Toe board directly to an n × n numerical matrix. Empty cells store 0, X moves store +1, and O moves store −1, turning every turn into a matrix addition step.',
  whyNeedIt:
    'Representing game boards as matrices allows computers to evaluate winning rows, columns, and diagonals algebraically, scale seamlessly from 3 × 3 to 5 × 5 or 10 × 10 grids, and update states cleanly via matrix addition.',
  subsections: [
    {
      title: 'Zero Matrix & Numeric Encoding',
      content:
        'An empty n × n board starts as the zero matrix A₀. Assigning X → +1 and O → −1 gives opposite signs to competing players so row/column/diagonal sums reveal near-wins and winning lines.',
      formula: 'A_0 = 0_{n \\times n}, \\quad A_{ij} \\in \\{-1, 0, +1\\}'
    },
    {
      title: 'Moves as Sparse Matrices & Matrix Addition',
      content:
        'Each move at (r, c) is a matrix Mₖ with a single nonzero entry (+1 or −1) at (r, c). Summing all move matrices onto A₀ reconstructs the current board state.',
      formula: 'A_n = A_0 + \\sum_{k=1}^{n} M_k'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Select Board Size',
      description: 'Switch between 3 × 3, 5 × 5, and 10 × 10 grids to adjust matrix dimensions.'
    },
    {
      step: 2,
      title: 'Place X or O on the Board',
      description: 'Click any cell to cycle it through X (+1), O (−1), and Empty (0).'
    },
    {
      step: 3,
      title: 'Observe the Live Board Matrix',
      description: 'Watch the numerical matrix update immediately alongside the visual game grid.'
    }
  ],
  symbols: [
    { symbol: 'A_0', name: 'Initial Zero Matrix', meaning: 'All-zero n × n matrix representing an empty board.' },
    { symbol: 'M_k', name: 'k-th Move Matrix', meaning: 'Matrix containing +1 (for X) or −1 (for O) at the played cell.' },
    { symbol: 'A_n', name: 'Current Board Matrix', meaning: 'Matrix sum of the initial board and all active moves.' }
  ],
  workedExample: {
    title: 'Adding Two Moves on a 3 × 3 Board',
    input: 'X plays top-left (0, 0) and O plays center (1, 1):',
    matrixDisplay: [
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, 0]
    ],
    calculation:
      'M₁[0,0] = +1, M₂[1,1] = −1\n' +
      'A₂ = A₀ + M₁ + M₂ = [[1, 0, 0], [0, -1, 0], [0, 0, 0]]',
    output: 'Every entry reflects the exact player symbol at that coordinate.'
  },
  observations: [
    'An empty board always corresponds to the zero matrix of matching dimension n × n.',
    'Because X = +1 and O = −1, a full winning line of n X’s sums to +n and n O’s sums to −n.',
    'Matrix addition scales uniformly whether the board is 3 × 3, 5 × 5, or 10 × 10.'
  ],
  applications: [
    { name: 'Game AI & State Evaluation', desc: 'Evaluate board states and winning patterns using matrix sums.' },
    { name: 'Grid Simulation & Cellular Automata', desc: 'Represent discrete spatial states inside 2D numeric arrays.' }
  ],
  keyTakeaways: [
    'Game boards translate naturally into n × n matrices.',
    'Discrete player symbols map to signed integers (+1, −1, 0).',
    'Sequential turns correspond to matrix addition over sparse move matrices.'
  ]
};

export const SPORT_DOCUMENTATION = {
  rubik: RUBRICS_DOCUMENTATION,
  carrom: CARROM_DOCUMENTATION,
  tictac: TICTAC_DOCUMENTATION
};
