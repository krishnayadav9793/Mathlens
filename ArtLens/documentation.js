export const BASIC_SHAPES_DOCUMENTATION = {
  code: 'Art 01',
  title: 'Module 1: Create Basic Geometric Shapes',
  category: 'ArtLens • Coordinate Geometry',
  oneLiner:
    'Represent points, lines, polygons, spirals, flower petals, and concentric circles as 2 × N coordinate matrices.',
  formula:
    'A = \\begin{bmatrix} x_1 & x_2 & \\cdots & x_N \\\\ y_1 & y_2 & \\cdots & y_N \\end{bmatrix} \\in \\mathbb{R}^{2 \\times N}',
  formulaDisplay: 'A = [p₁ | p₂ | … | pₙ] ∈ ℝ²ˣᴺ',
  whatIsThis:
    'Every 2D drawing made of connected coordinate points is stored in a 2 × N matrix A, where each column [xᵢ, yᵢ]ᵀ is one vertex on the Cartesian plane. Starting from a single 2 × 1 column vector (a point) and increasing N lets us construct lines, polygons, spirals, flower petals, and concentric circles.',
  whyNeedIt:
    'Storing shapes as matrices connects creative geometry directly to linear algebra: once an artistic shape is represented as a 2 × N matrix A, later transformations such as rotation, scaling, reflection, and symmetry reduce to multiplying A by a 2 × 2 matrix.',
  subsections: [
    {
      title: 'From a Single Point (2 × 1) to a Line (2 × 2)',
      content:
        'With N = 1 point at (0, 0), the matrix A = [0, 0]ᵀ has only one column and renders as a single dot. Adding a second coordinate at (1, 1) expands A to a 2 × 2 matrix and connects the two points into a line segment.',
      formula:
        'A_{\\text{point}} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}, \\quad A_{\\text{line}} = \\begin{bmatrix} 0 & 1 \\\\ 0 & 1 \\end{bmatrix}'
    },
    {
      title: 'Polygons & Concentric Circles via Angular Sampling',
      content:
        'Spacing N points evenly around angles θᵢ = 2πi/N generates regular polygons (N = 3 triangle, N = 4 square, N = 5 pentagon). As N grows larger, the polygon approximates a smooth circle, and stacking multiple radii yields concentric circles.',
      formula:
        '\\mathbf{p}_i = \\begin{bmatrix} c_x + r\\cos(\\theta_i) \\\\ c_y + r\\sin(\\theta_i) \\end{bmatrix}, \\quad \\theta_i = \\frac{2\\pi i}{N}'
    },
    {
      title: 'Spirals & Flower Petals',
      content:
        'Varying the radius with angle creates organic art curves. An Archimedean spiral uses r(θ) = aθ, whereas polar rose curves r(θ) = R cos(kθ) generate single and multi-petal flower shapes.',
      formula:
        'r_{\\text{spiral}}(\\theta) = a\\theta, \\quad r_{\\text{petal}}(\\theta) = R\\cos(k\\theta)'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Pick a Shape Mode or Custom Plane',
      description: 'Start with a single Point, Line, Custom draw, Polygon, Spiral, Flower Petal, or Concentric Circles.'
    },
    {
      step: 2,
      title: 'Adjust (x, y) Coordinates',
      description: 'Use the X and Y sliders (or drag directly on the 2D plane) to position points or shift the shape center.'
    },
    {
      step: 3,
      title: 'Vary the Number of Points (N)',
      description: 'Slide N from 1 or 3 up to dozens of points to see coarse polygons smooth into spirals, petals, and circles.'
    },
    {
      step: 4,
      title: 'Inspect the 2 × N Matrix',
      description: 'Observe how every point becomes a column [xᵢ, yᵢ]ᵀ inside the live coordinate matrix A.'
    }
  ],
  symbols: [
    { symbol: 'A', name: 'Coordinate Matrix', meaning: 'A 2 × N matrix holding x-coordinates in row 1 and y-coordinates in row 2.' },
    { symbol: 'N', name: 'Number of Points', meaning: 'Number of columns (vertices) defining the shape.' },
    { symbol: '\\mathbf{p}_i', name: 'Point Column Vector', meaning: 'The i-th point [xᵢ, yᵢ]ᵀ on the 2D plane.' },
    { symbol: 'r(\\theta)', name: 'Radial Curve', meaning: 'Distance from the center as a function of angle θ for spirals and petals.' }
  ],
  workedExample: {
    title: 'Building a Point, a Line, and a Triangle',
    input: 'Start with (0, 0), add (1, 1), then add (1, 0):',
    matrixDisplay: [
      [0, 1, 1],
      [0, 1, 0]
    ],
    calculation:
      'N = 1: A = [[0], [0]] → Single Point at origin\n' +
      'N = 2: A = [[0, 1], [0, 1]] → Diagonal Line Segment\n' +
      'N = 3: A = [[0, 1, 1], [0, 1, 0]] → Closed Right Triangle',
    output: 'Each added column increases the matrix width by 1 and unlocks richer geometry.'
  },
  observations: [
    'A 2 × 1 matrix can only represent a single point because there is no second endpoint to connect.',
    'Increasing N in Polygons or Concentric Circles turns sharp corners into smooth circular curves.',
    'Low point counts on a Spiral or Flower Petal reveal the underlying piecewise-linear segments.',
    'Translating the center (cx, cy) adds [cx, cy]ᵀ uniformly to every column of the coordinate matrix.'
  ],
  applications: [
    { name: 'Vector Graphics (SVG / CAD)', desc: 'Stores curves and illustrations as sequences of coordinate vectors.' },
    { name: '2D Game & Animation Geometry', desc: 'Represents sprites, paths, and hitboxes as 2 × N vertex matrices.' },
    { name: 'Generative & Algorithmic Art', desc: 'Uses parametric equations to populate coordinate matrices for spirals and floral patterns.' }
  ],
  keyTakeaways: [
    'Every 2D geometric shape can be encoded as a 2 × N matrix of (x, y) column vectors.',
    'Changing N controls both topological shape (point → line → polygon) and curve smoothness.',
    'Spirals, flower petals, and concentric circles emerge naturally from parametric rules populating matrix columns.'
  ]
};

export const SHAPE_ADDITION_DOCUMENTATION = {
  code: 'Art 02',
  title: 'Module 2: Create Basic Geometric Shapes Using Addition',
  category: 'ArtLens • Matrix & Vector Addition',
  oneLiner:
    'Combine simple shapes on a common pixel grid via matrix addition (A + B = B + A) and trace looping curves by adding parametric coordinate vectors r(t) = a·r₁(t) + b·r₂(t).',
  formula:
    'R = \\sum_{k=1}^{m} M_k, \\quad \\mathbf{r}(t) = a\\begin{pmatrix} R\\cos t \\\\ R\\sin t \\end{pmatrix} + b\\begin{pmatrix} r\\cos(nt) \\\\ r\\sin(nt) \\end{pmatrix}',
  formulaDisplay: 'R = A + B = B + A,   r(t) = a·r₁(t) + b·r₂(t)',
  whatIsThis:
    'Complex illustrations and symmetric patterns can be built by adding simpler mathematical building blocks together. In Step 1, each shape is represented as a binary matrix on a shared pixel grid so matrix addition directly superposes shapes and highlights overlapping pixels. In Step 2, two circular trajectory vectors are added tip-to-tail—and weighted as linear combinations—to generate rich looping spirograph curves.',
  whyNeedIt:
    'Matrix addition and linear combinations of vectors are two of the most fundamental operations in linear algebra. Seeing them produce recognizable art—such as a circle + triangle, a flower motif, a fish motif, and multi-loop parametric curves—makes commutativity (A + B = B + A) and vector superposition immediately tangible.',
  subsections: [
    {
      title: 'Step 1: Superposition of Shapes on a Common Pixel Grid',
      content:
        'Each shape k is rasterized onto a common G × G grid matrix Mₖ where 1 marks occupied pixels and 0 marks background. Adding the matrices element-wise produces R = M₁ + M₂ + … + Mₘ: cells equal to 1 belong to a single shape, while cells ≥ 2 mark overlapping regions. Because entry-wise addition is commutative, A + B = B + A yields the exact same artwork regardless of order.',
      formula: 'R_{i,j} = (A + B)_{i,j} = A_{i,j} + B_{i,j} = (B + A)_{i,j}'
    },
    {
      title: 'Step 2: Addition & Linear Combinations of Coordinate Vectors',
      content:
        'Adding two circular vectors r₁(t) and r₂(t), where r₂ traverses n revolutions per turn of r₁, produces x(t) = R cos t + r cos(nt) and y(t) = R sin t + r sin(nt). Introducing scalar weights a and b yields r(t) = a·r₁(t) + b·r₂(t), demonstrating linear combinations of vectors in ℝ².',
      formula:
        'x(t) = aR\\cos t + br\\cos(nt), \\quad y(t) = aR\\sin t + br\\sin(nt)'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Select or Add Shapes',
      description: 'Start with Circle + Triangle, Flower, or Fish presets, or add up to 10 shapes on the shared plane.'
    },
    {
      step: 2,
      title: 'Transform Position, Size & Orientation',
      description: 'Drag shapes or adjust X, Y, Size, and Angle θ sliders and assign distinct shape and overlap colours.'
    },
    {
      step: 3,
      title: 'Inspect Matrix Addition & A + B = B + A',
      description: 'Hover over any pixel cell to view M₁ + M₂ + … = R and verify commutativity by swapping addition order.'
    },
    {
      step: 4,
      title: 'Explore Parametric Vector Addition',
      description: 'Switch to Step 2 and vary R, r, n (try n = 5), and weights a, b to animate r(t) = a·r₁(t) + b·r₂(t).'
    }
  ],
  symbols: [
    { symbol: 'M_k', name: 'Shape Grid Matrix', meaning: 'Binary G × G matrix representing the k-th shape on the common pixel grid.' },
    { symbol: 'R', name: 'Resultant Matrix', meaning: 'Element-wise sum ∑ Mₖ; entries ≥ 2 indicate overlapping pixels.' },
    { symbol: '\\mathbf{r}_1(t), \\mathbf{r}_2(t)', name: 'Circular Vectors', meaning: 'Parametric circle trajectories of radii R, r and frequencies 1, n.' },
    { symbol: 'a, b', name: 'Linear Combination Weights', meaning: 'Scalar weights scaling r₁(t) and r₂(t) in r(t) = a·r₁(t) + b·r₂(t).' }
  ],
  workedExample: {
    title: 'Superposing Two 3 × 3 Patches & Adding Two Vectors at t = 0',
    input: 'Consider 3 × 3 shape matrices A (vertical line) and B (horizontal line), and vector parameters R = 2.6, r = 1.4, n = 5 at t = 0:',
    matrixDisplay: [
      [1, 2, 1],
      [0, 1, 0],
      [0, 1, 0]
    ],
    calculation:
      'Step 1 (Grid Addition): A[0,1] + B[0,1] = 1 + 1 = 2 (Overlap cell)\n' +
      'Commutativity: (A + B)[i,j] = (B + A)[i,j] for every cell\n' +
      'Step 2 (t = 0): r1(0) = [2.6, 0]^T, r2(0) = [1.4, 0]^T → r(0) = [4.0, 0]^T',
    output: 'Matrix addition merges shapes cleanly on a common grid, while vector addition builds looping curves from simple circles.'
  },
  observations: [
    'Entries ≥ 2 in the resultant matrix R correspond directly to pixels where two or more shapes overlap.',
    'Swapping A and B changes layer names but leaves R = A + B = B + A completely unchanged.',
    'Adding more than two shapes lets simple primitives compose a Flower Motif (circle + petals) or Fish Motif (ellipse + triangle + dot).',
    'In Step 2, setting n = 5 produces |n − 1| = 4 inward loops inside the dotted reference circles.'
  ],
  applications: [
    { name: '2D Compositing & Layer Blending', desc: 'Combines raster masks and sprites on a shared coordinate pixel grid.' },
    { name: 'Generative Spirograph & CNC Art', desc: 'Synthesizes intricate floral and gear-like curves from summed circular vectors.' },
    { name: 'Fourier & Harmonic Signal Synthesis', desc: 'Models arbitrary periodic paths as weighted linear combinations of rotating vectors.' }
  ],
  keyTakeaways: [
    'Shape superposition on a shared grid is literally element-wise matrix addition R = A + B (+ C + …).',
    'Matrix addition is commutative (A + B = B + A), producing identical composite patterns regardless of summation order.',
    'Adding weighted circular vectors r(t) = a·r₁(t) + b·r₂(t) connects vector linear combinations directly to harmonic geometric art.'
  ]
};

export const PATTERN_TRANSFORMS_DOCUMENTATION = {
  code: 'Art 03',
  title: 'Module 3: From Simple Shapes to Artistic Patterns',
  category: 'ArtLens • Matrix Transformations & Symmetry',
  oneLiner:
    'Generate complex artistic patterns from basic 2 × N shape matrices via cumulative rotation, single/successive reflections, and nested scaling spirals.',
  formula:
    "R(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\quad M(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}, \\quad A_k = [R(\\theta)S]^k A",
  formulaDisplay: "A' = R(θ)A,  A' = M(θ)A,  Aₖ = [R(θ)S]ᵏA",
  whatIsThis:
    'Instead of replacing a geometric shape after a single transformation, merging every transformed matrix A₁, A₂, … with the original coordinate matrix A turns simple primitives—ellipses, petals, triangles, and squares—into intricate mandalas, symmetric leaf motifs, and self-similar spirals.',
  whyNeedIt:
    'Cumulative and iterative matrix multiplication builds visual intuition for orthogonal rotations, involutory reflections (M² = I), area preservation (|det| = 1), and matrix powers [R(θ)S]ᵏ.',
  subsections: [
    {
      title: 'Step 1: Cumulative Rotation Patterns',
      content:
        'Applying R(θ) repeatedly across k = 0, 1, …, K−1 and merging all Aₖ = R(kθ)A creates symmetric rosettes. With θ = 30° and K = 12, an ellipse traces a 12-lobe radial mandala and returns to its exact starting orientation after 360°/30° = 12 steps.',
      formula: 'A_k = R(k\\theta)A'
    },
    {
      title: 'Step 2: Single & Successive Reflections (M² = I)',
      content:
        'Reflection matrices Mₓ, Mᵧ, and M(θ) preserve size and area (|det(M)| = 1) while mirroring across an axis. Reflecting an entire resultant pattern across a second axis builds 4-fold symmetry, and reflecting twice across the same axis verifies M² = I.',
      formula: 'M^2 = I, \\quad M_y M_x = -I'
    },
    {
      title: 'Step 3: Nested Scaling & Spiral Self-Similarity',
      content:
        'Iterating scaling S = diag(sₓ, sᵧ) produces nested shapes Aₖ = SᵏA. Combining scaling with rotation yields Aₖ = [R(θ)S]ᵏA; for a square with s = 0.77 and θ = 12°, the merged pattern forms a twisted logarithmic spiral.',
      formula: 'A_k = [R(\\theta)S]^k A, \\quad S = \\begin{bmatrix} s_x & 0 \\\\ 0 & s_y \\end{bmatrix}'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Step 1 — Rotate & Merge',
      description: 'Pick an ellipse, circle, triangle, or petal and adjust angle θ and shape count K.'
    },
    {
      step: 2,
      title: 'Step 2 — Reflect & Compose',
      description: 'Mirror a leaf motif across x, y, or angle θ, then apply a second reflection or rotation doodle.'
    },
    {
      step: 3,
      title: 'Step 3 — Scale & Twist',
      description: 'Set scaling factor s (e.g. 0.77) and angle θ (e.g. 12°) to iterate nested squares into a spiral.'
    }
  ],
  symbols: [
    { symbol: 'R(\\theta)', name: 'Rotation Matrix', meaning: '2 × 2 orthogonal matrix rotating coordinates counterclockwise by θ.' },
    { symbol: 'M(\\theta)', name: 'Reflection Matrix', meaning: '2 × 2 symmetric orthogonal matrix with det(M) = −1 and M² = I.' },
    { symbol: 'S', name: 'Scaling Matrix', meaning: 'Diagonal matrix diag(sₓ, sᵧ) scaling x and y coordinates.' },
    { symbol: '[R(\\theta)S]^k', name: 'k-th Iteration Operator', meaning: 'Combined rotation-scaling matrix applied k times.' }
  ],
  workedExample: {
    title: 'Nested Rotated Square at k = 1 (s = 0.77, θ = 12°)',
    input: 'Multiply S = diag(0.77, 0.77) by R(12°) and apply to vertex p = [4.6, 4.6]ᵀ:',
    matrixDisplay: [
      [0.753, -0.16],
      [0.16, 0.753]
    ],
    calculation:
      'T = R(12°) S ≈ [[0.753, -0.160], [0.160, 0.753]]\n' +
      'T · [4.6, 4.6]^T ≈ [2.728, 4.200]^T\n' +
      'Repeating A_k = T^k A shrinks area by 0.77² ≈ 0.593 and rotates by 12° per step.',
    output: 'Each nested square sits snugly rotated inside the previous one, forming a spiral corridor.'
  },
  observations: [
    'Rotating by θ = 30° returns to the original orientation after 360° ÷ 30° = 12 steps.',
    'Reflections preserve length and area (|det(M)| = 1), and M² = I always restores the original shape.',
    'Reflecting successively across two perpendicular axes (MᵧMₓ = −I) equals a 180° rotation.',
    'Combining scaling s < 1 with rotation θ ≠ 0 generates self-similar logarithmic spiral patterns.'
  ],
  applications: [
    { name: 'Mandala & Textile Pattern Design', desc: 'Generates rotational and dihedral wallpaper symmetries from a single motif.' },
    { name: 'Computer Graphics & Fractal Geometry', desc: 'Builds self-similar recursive structures using iterated matrix transformations.' },
    { name: 'CAD & Architectural Rosettes', desc: 'Constructs symmetric radial lattices and spiral staircases from 2 × 2 operators.' }
  ],
  keyTakeaways: [
    'Merging transformed copies instead of overwriting turns basic shapes into rich artistic patterns.',
    'Rotations R(θ) and reflections M(θ) preserve size and area; reflections satisfy M² = I.',
    'Iterating [R(θ)S]ᵏ introduces discrete dynamical systems and self-similar spiral art.'
  ]
};

export const ART_DOCUMENTATION = {
  'basic-shapes': BASIC_SHAPES_DOCUMENTATION,
  'shape-addition': SHAPE_ADDITION_DOCUMENTATION,
  'pattern-transforms': PATTERN_TRANSFORMS_DOCUMENTATION
};
