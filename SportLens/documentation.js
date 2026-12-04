import { RUBRICS_DOCUMENTATION } from './RubikLens/constants/documentation.js';

export const CARROM_DOCUMENTATION = {
  code: 'Sport 02',
  title: 'CarromLens — Exploring Linear Algebra Through Carrom',
  category: 'SportLens • Vector Geometry',
  oneLiner:
    'Use coordinate and displacement vectors to describe a striker’s aim and a coin’s movement on a carrom board.',
  formula:
    '\\mathbf{d} = C - S, \\quad \\|\\mathbf{d}\\|_2 = \\sqrt{d_x^2 + d_y^2}, \\quad \\hat{\\mathbf{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|_2}',
  formulaDisplay: 'd = C − S,  ‖d‖₂ = √(dx² + dy²),  d̂ = d / ‖d‖₂',
  whatIsThis:
    'CarromLens models a 10 × 10 carrom board as a Cartesian coordinate plane. The coin position C and striker position S are vectors. Subtracting S from C gives the direction and distance between them, while normalizing that displacement produces a unit vector that points toward the coin.',
  whyNeedIt:
    'Position vectors and vector operations provide a precise way to describe aiming and movement. Visualizing these operations on a familiar board connects coordinate geometry, vector subtraction, Euclidean distance, and vector addition.',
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
        'A displacement Δr updates the coin position by addition. Repeating the same displacement n times gives Cₙ = C₀ + nΔr, with positions clamped to the board boundaries.',
      formula:
        '\\mathbf{C}_{n+1} = \\mathbf{C}_n + \\Delta\\mathbf{r}, \\quad \\mathbf{C}_n = \\mathbf{C}_0 + n\\Delta\\mathbf{r}'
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
      title: 'Subtract Positions',
      description: 'Compute d = C − S to get the horizontal and vertical offsets from striker to coin.'
    },
    {
      step: 3,
      title: 'Measure and Normalize',
      description:
        'Calculate the Euclidean distance ‖d‖₂ and divide by it to obtain a unit aim direction when the positions differ.'
    },
    {
      step: 4,
      title: 'Add a Displacement',
      description:
        'Advance the coin by adding Δr to its current position and keep each coordinate within [0, 10].'
    }
  ],
  symbols: [
    { symbol: 'C', name: 'Coin Position', meaning: 'The coin’s 2D coordinate vector on the board.' },
    { symbol: 'S', name: 'Striker Position', meaning: 'The striker’s 2D coordinate vector on the board.' },
    { symbol: 'd = C − S', name: 'Displacement Vector', meaning: 'The vector pointing from the striker to the coin.' },
    { symbol: '‖d‖₂', name: 'Euclidean Distance', meaning: 'The straight-line distance between the striker and coin.' },
    { symbol: 'd̂', name: 'Unit Direction Vector', meaning: 'A length-one vector pointing in the direction from striker to coin.' },
    { symbol: 'Δr', name: 'Movement Displacement', meaning: 'The vector added to the coin position for each movement step.' }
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
    'Adding a displacement changes a position vector while keeping the result within the board boundaries.'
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
    'Vector addition updates position, while clamping keeps movement inside the board.'
  ]
};

export const SPORT_DOCUMENTATION = {
  rubik: RUBRICS_DOCUMENTATION,
  carrom: CARROM_DOCUMENTATION
};
