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

export const ART_DOCUMENTATION = {
  'basic-shapes': BASIC_SHAPES_DOCUMENTATION
};
