export const RUBRICS_DOCUMENTATION = {
  stepNumber: 24,
  code: '24',
  title: 'RubikLens — Cube Transformations & Rotation Matrices',
  category: 'Transformations',
  oneLiner:
    'Represent a 3×3 Rubik’s Cube as six numerical matrices, track face rotations via 2×2 coordinate transformations, compare with cyclic sticker orbits, and verify order-4 periodicity (R⁴ = I).',
  formula:
    "C' = R(-90^\\circ) C, \\quad R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}, \\quad R^4 = I, \\quad R^{-1} = R^3 = R^T",
  formulaDisplay: "C' = R(-90°)C,  R(-90°) = [[0, 1], [-1, 0]],  R⁴ = I,  R⁻¹ = R³ = Rᵀ",
  whatIsThis:
    'RubikLens bridges spatial puzzles and linear algebra. Each of the six faces of a 3×3 Rubik’s Cube is encoded as a 3×3 matrix using the numeric color key (White = 1, Yellow = 2, Red = 3, Orange = 4, Green = 5, Blue = 6). Focusing on a single face centered at (0, 0), we represent all nine sticker positions in a 2×9 coordinate matrix C and apply 2×2 orthogonal rotation matrices to predict every sticker’s destination simultaneously.',
  whyNeedIt:
    'Understanding how complex configurations emerge from simple deterministic operations is central to group theory, computer graphics, robotics kinematics, and linear algebra. Matrix transformations reveal why corners, edges, and centers move in disjoint orbits and why repeating a quarter-turn four times always restores the identity state.',
  subsections: [
    {
      title: '1. From Colored Faces to Six 3×3 Matrices',
      content:
        'Every Rubik’s Cube face corresponds to a 3×3 numerical matrix. Turning a face rotates that face’s matrix by 90° and simultaneously shifts the four 3-sticker edge strips on its neighboring faces.',
      points: [
        'Color Encoding: White = 1, Yellow = 2, Red = 3, Orange = 4, Green = 5, Blue = 6.',
        'Synchronized Representations: 3D interactive cube, unfolded 6-face net, and six 3×3 matrices share one underlying state.',
        'Physical Coupling: Every turn updates both the rotated face and its four adjoining neighbor strips.'
      ],
      formula: 'W, Y, R, O, G, B \\in \\{1, 2, 3, 4, 5, 6\\}^{3 \\times 3}'
    },
    {
      title: '2. Coordinate Rotation & Sign Convention',
      content:
        'Placing (0, 0) at the center sticker (position 5) with +x pointing right and +y pointing up, the nine sticker positions form a 2×9 column-vector matrix C. Because positive angle θ rotates counterclockwise, a clockwise 90° turn uses θ = −90°.',
      formula:
        "R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}, \\quad R(+90^\\circ) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}"
    },
    {
      title: '3. Cyclic Sticker Orbits',
      content:
        'A 90° clockwise turn partitions the 9 face positions into three disjoint cycles: corners (1 → 3 → 9 → 7 → 1), edges (2 → 6 → 8 → 4 → 2), and the fixed center (5 → 5).',
      formula: '\\sigma_{\\text{CW}} = (1\\;3\\;9\\;7)(2\\;6\\;8\\;4)(5)'
    },
    {
      title: '4. Order-4 Periodicity & Orthogonal Inverse',
      content:
        'Applying four 90° turns returns every sticker and coordinate to its starting position (R⁴ = I). Because R is orthogonal (RᵀR = I), three clockwise turns equal one counterclockwise turn: R⁻¹ = R³ = Rᵀ.',
      formula: 'R^4 = I, \\quad R^{-1} = R^3 = R^T'
    },
    {
      title: '5. Interconnected Cube Transformations',
      content:
        'Rotating one face by 90°, 180°, 270°, or 360° updates 5 faces in total (the rotated face plus one 3-sticker edge strip on each of its 4 neighbors) while leaving the opposite face unchanged.',
      formula: '\\text{Changed Faces} = 1 + 4 = 5, \\quad \\text{Opposite Face} = \\text{Invariant}'
    },
    {
      title: '6. 3D Cubie Coordinates & Rotation Matrices',
      content:
        'Centering (0, 0, 0) at the cube center gives each cubie a 3D vector v = [x, y, z]ᵀ ∈ {−1, 0, 1}³. Turning the Front layer (z = +1) clockwise uses R_z(−90°), transforming x and y while keeping z fixed.',
      formula: 'R_z(-90^\\circ) = \\begin{bmatrix} 0 & 1 & 0 \\\\ -1 & 0 & 0 \\\\ 0 & 0 & 1 \\end{bmatrix}'
    },
    {
      title: '7. Non-Commutativity vs Opposite Faces',
      content:
        'Adjacent turns share intersecting edge cubies so order matters (T_R T_F ≠ T_F T_R under right-to-left composition), whereas opposite faces act on disjoint layers and commute (T_B T_F = T_F T_B).',
      formula: 'T_R T_F \\neq T_F T_R, \\quad T_B T_F = T_F T_B'
    },
    {
      title: '8. Reversing Sequences with Inverse Products',
      content:
        'Under right-to-left composition S′ = T_U T_R T_F S, restoring S requires reversing both order and direction: (ABC)⁻¹ = C⁻¹B⁻¹A⁻¹.',
      formula: '(A B C)^{-1} = C^{-1} B^{-1} A^{-1}'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Encode Cube Faces as 3×3 Matrices',
      description:
        'Map White=1, Yellow=2, Red=3, Orange=4, Green=5, Blue=6 and apply 90° face turns across the 3D cube, net, and six 3×3 matrices.'
    },
    {
      step: 2,
      title: 'Apply 2×2 Rotation to Coordinate Matrix C',
      description:
        'Pack sticker coordinates 1..9 into the 2×9 matrix C and multiply C′ = R(−90°)C to transform all nine positions at once.'
    },
    {
      step: 3,
      title: 'Compare with Disjoint Cycles',
      description:
        'Track corners 1→3→9→7→1, edges 2→6→8→4→2, and center 5→5 and verify they produce the exact same arrangement.'
    },
    {
      step: 4,
      title: 'Verify Periodicity & Inverse Symmetry',
      description:
        'Step through 90°, 180°, 270°, and 360° to confirm R⁴ = I and R⁻¹ = R³ = Rᵀ.'
    }
  ],
  symbols: [
    {
      symbol: 'W, Y, R, O, G, B',
      name: 'Face Matrices',
      meaning: 'The six 3×3 numerical face matrices of the Rubik’s Cube (values 1–6).'
    },
    {
      symbol: 'C',
      name: 'Coordinate Matrix',
      meaning: '2×9 matrix whose columns are the [x, y]ᵀ positions of stickers 1 through 9.'
    },
    {
      symbol: 'R(-90^\\circ)',
      name: 'Clockwise Rotation',
      meaning: '2×2 orthogonal matrix [[0, 1], [−1, 0]] rotating clockwise when +x is right and +y is up.'
    },
    {
      symbol: 'R(+90^\\circ)',
      name: 'Counterclockwise Rotation',
      meaning: '2×2 orthogonal matrix [[0, −1], [1, 0]], equal to R⁻¹ = R³ = Rᵀ.'
    },
    {
      symbol: 'I',
      name: 'Identity Matrix',
      meaning: '2×2 identity [[1, 0], [0, 1]] reached after four 90° turns (R⁴ = I).'
    }
  ],
  additionalFormulas: [
    {
      label: 'Clockwise 90° Matrix (θ = −90°)',
      formula: 'R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}',
      desc: 'Maps (−1, 1) → (1, 1), matching corner cycle 1 → 3.'
    },
    {
      label: 'Counterclockwise 90° Matrix (θ = +90°)',
      formula: 'R(+90^\\circ) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}',
      desc: 'Inverse of clockwise rotation: R(+90°) = R(−90°)⁻¹ = R(−90°)ᵀ.'
    },
    {
      label: 'Periodicity (Order 4)',
      formula: 'R^4 = I',
      desc: 'Four quarter-turns equal a 360° rotation, restoring the original configuration.'
    }
  ],
  workedExample: {
    title: 'Rotating Sticker #1 Clockwise by 90°',
    input: 'Sticker #1 starts at top-left coordinate (-1, 1) on the 3×3 face:',
    matrixDisplay: [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ],
    calculation:
      'R(-90°) · [-1, 1]ᵀ = [[0, 1], [-1, 0]] · [-1, 1]ᵀ = [1, 1]ᵀ (position of sticker 3).\n' +
      'Applying R(-90°) to all 9 columns of C reconstructs [[7, 4, 1], [8, 5, 2], [9, 6, 3]].\n' +
      'Repeating R(-90°) three times gives R³ = [[0, -1], [1, 0]] = R⁻¹ = Rᵀ.',
    output:
      'Resulting face after 90° clockwise rotation is [[7, 4, 1], [8, 5, 2], [9, 6, 3]], identical to the cyclic swap (1→3→9→7→1)(2→6→8→4→2)(5).'
  },
  observations: [
    'Turning any face on the Rubik’s Cube changes both that face’s 3×3 matrix and the four neighboring edge strips.',
    'In coordinates with +x right and +y up, clockwise rotation uses θ = −90° ([[0, 1], [−1, 0]]), while [[0, −1], [1, 0]] is counterclockwise.',
    'Corner, edge, and center stickers never mix during a face rotation because rotation preserves distance from the origin.',
    'Three clockwise quarter-turns always equal one counterclockwise quarter-turn (R³ = R⁻¹ = Rᵀ).'
  ],
  applications: [
    {
      name: '3D Computer Graphics & Game Engines',
      desc: 'Orthogonal rotation matrices transform vertex coordinates of 3D meshes and puzzles.'
    },
    {
      name: 'Group Theory & Puzzle Solvers',
      desc: 'Cube solvers model face turns as generators of finite permutation groups.'
    },
    {
      name: 'Robotics & Mechanical Orientation',
      desc: 'Repeated discrete rotations rely on orthogonality (R⁻¹ = Rᵀ) to invert movements cleanly.'
    }
  ],
  keyTakeaways: [
    'A Rubik’s Cube state can be represented exactly as six coupled 3×3 numerical matrices.',
    'Multiplying a 2×9 coordinate matrix C by a 2×2 rotation matrix transforms all nine stickers simultaneously.',
    'Coordinate transformation and cyclic sticker orbits describe the exact same rotation from geometric and combinatorial viewpoints.',
    'Quarter-turn matrices form an order-4 cycle where R⁴ = I and R⁻¹ = R³ = Rᵀ.'
  ]
};
