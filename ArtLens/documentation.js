/**
 * ArtLens — Structured Academic Documentation (Modules 01 - 09 & Fractal Tree)
 *
 * Follows the unified MathLens documentation schema:
 *  - Concept & Objective (whatIsThis, whyNeedIt)
 *  - Core Working Principles & Mathematical Subsections (subsections with content, points, formula)
 *  - Step-by-Step Execution (howItWorks)
 *  - Formal Equation & Identities (formula, symbols, additionalFormulas)
 *  - Verified Worked Numerical Example (workedExample)
 *  - Observations, Practical Engineering Applications & Learning Outcomes (keyTakeaways)
 *
 * Formatting rules:
 *  - Headings/titles (`title`, `oneLiner`, `sub.title`, `symbols[].name`, `workedExample.title`, `applications[].name`)
 *    and `<pre>` calculation blocks use clean text / Unicode superscripts without literal `$...$` or raw `^`.
 *  - All prose, bullets, and descriptions rendered via `renderFormattedContent` use proper `$...$` LaTeX.
 */

export const BASIC_SHAPES_DOCUMENTATION = {
  code: 'Art 01',
  title: 'Module 1: Create Basic Geometric Shapes',
  category: 'ArtLens • Coordinate Geometry',
  oneLiner:
    'Represent points, line segments, polygons, spirals, flower petals, and concentric circles as 2 × N coordinate matrices.',
  formula:
    'A = \\begin{bmatrix} x_1 & x_2 & \\cdots & x_N \\\\ y_1 & y_2 & \\cdots & y_N \\end{bmatrix} \\in \\mathbb{R}^{2 \\times N}',
  formulaDisplay: 'A = [p₁ | p₂ | … | pₙ] ∈ ℝ²ˣᴺ',
  whatIsThis:
    'Every two-dimensional figure in ArtLens is encoded as an ordered coordinate matrix $A \\in \\mathbb{R}^{2 \\times N}$, where Row $1$ stores horizontal $x$-coordinates and Row $2$ stores vertical $y$-coordinates over $[-5, 5]$. Each column vector $\\mathbf{p}_i = [x_i,\\, y_i]^T$ corresponds to one vertex on the Cartesian SVG plane. With $N = 1$, the matrix defines a point; appending columns constructs line segments, open polylines, regular polygons, star polygons, Archimedean spirals, polar rose petals, and concentric circles.',
  whyNeedIt:
    'Representing geometric forms numerically as $2 \\times N$ matrices establishes the direct correspondence between linear algebra and two-dimensional graphics. Editing column $i$ repositions vertex $\\mathbf{p}_i$ independently, adding $[c_x,\\, c_y]^T$ to every column translates the shape rigidly, and left-multiplying $A$ by $2 \\times 2$ operators enables the additions, symmetries, and fractals explored across Modules 2–9.',
  subsections: [
    {
      title: '1. Mathematical Foundation: Point Vectors and Polylines',
      content:
        'Geometric primitives map directly to matrix dimensions: a single point forms a $2 \\times 1$ column vector, while an ordered vertex sequence $\\mathbf{p}_1, \\dots, \\mathbf{p}_N$ populates $A \\in \\mathbb{R}^{2 \\times N}$.',
      points: [
        'Single Point ($N = 1$): Coordinates $(0, 0)$ yield $A = [0,\\, 0]^T \\in \\mathbb{R}^{2 \\times 1}$.',
        'Line Segment ($N = 2$): Appending $(1, 1)$ gives $A = [[0, 1],\\, [0, 1]] \\in \\mathbb{R}^{2 \\times 2}$ joined by a straight segment.',
        'Custom Path ($1 \\le N \\le 24$): Enabling Connect draws segments $\\mathbf{p}_1 \\to \\mathbf{p}_2 \\to \\cdots \\to \\mathbf{p}_N$; Close Loop adds $\\mathbf{p}_N \\to \\mathbf{p}_1$.'
      ],
      formula:
        'A_{\\text{point}} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}, \\quad A_{\\text{line}} = \\begin{bmatrix} 0 & 1 \\\\ 0 & 1 \\end{bmatrix}'
    },
    {
      title: '2. Working Principle: Parametric Polygons, Spirals, and Petals',
      content:
        'Parametric generators sample coordinate columns cleanly from polar angles $\\theta_i$ around center $(c_x, c_y)$ before writing rows $x_i$ and $y_i$ into $A$.',
      points: [
        'Regular Polygons & Stars: Samples $N \\in [3, 24]$ angles $\\theta_i = \\frac{\\pi}{2} + \\frac{2\\pi i}{N}$ at radius $R \\in [1.0, 4.5]$; Star mode alternates $R$ and $0.45R$ across $2N$ columns.',
        'Archimedean Spiral: Evaluates $r(\\theta) = a\\theta$ linearly from $0$ to $R \\in [1.5, 5.0]$ over $1\\text{--}5$ turns and $N \\in [6, 80]$ points.',
        'Flower Petals & Concentric Circles: Evaluates $k \\in \\{1, 3, 4, 5, 6, 8\\}$ rose petals over $N \\in [12, 120]$ points, or $m \\in [2, 5]$ circular rings of radii $r_j = 1.0 + j\\Delta r$ ($\\Delta r \\in [0.6, 1.4]$).'
      ],
      formula:
        '\\mathbf{p}_i = \\begin{bmatrix} c_x + r(\\theta_i)\\cos\\theta_i \\\\ c_y + r(\\theta_i)\\sin\\theta_i \\end{bmatrix}, \\quad \\theta_i = \\frac{\\pi}{2} + \\frac{2\\pi i}{N}'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'All sliders route through snapSliderValue (step $0.5$ on coordinate sliders over $[-5, 5]$) in sync with direct pointer dragging inside CoordinateArtBoard.jsx.',
      points: [
        'Matrix Builder: pointsToMatrix builds Row 0 ($x_i$) and Row 1 ($y_i$), updating both the KaTeX formula and clickable column table $\\mathbf{p}_1 \\dots \\mathbf{p}_{10}$.',
        'Overlay Controls: Grid, Vectors (origin-to-vertex arrows), Labels, Connect, Close Loop, and Reset toggles act strictly on visual layers without altering matrix data.',
        'Adaptive Bounds: When outer concentric rings expand beyond $[-6, 6]$, the coordinate viewport expands automatically so zero vertices clip.'
      ],
      formula: 'A = \\text{pointsToMatrix}(P) \\in \\mathbb{R}^{2 \\times N}'
    },
    {
      title: '4. Expected Results & Geometric Verification',
      content:
        'Modifying any coordinate slider, dragging an SVG point, or varying sample count $N$ produces immediate synchronized changes in both the plotted figure and matrix columns.',
      points: [
        'Topology Transitions: Increasing columns transitions $N = 1$ (isolated point) $\\to N = 2$ (line segment) $\\to N \\ge 3$ (polygon).',
        'Sampling Resolution: Lowering $N$ (e.g., $N = 6$ on spirals or $N = 4$ on circles) reveals piecewise-linear chord segments.',
        'Translation Invariance: Shifting $(c_x, c_y)$ adds $[c_x,\\, c_y]^T$ to all columns while leaving shape proportions unchanged.'
      ],
      formula: '\\mathbf{p}_i\' = \\mathbf{p}_i + \\begin{bmatrix} c_x \\\\ c_y \\end{bmatrix}'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Select Geometry Mode',
      description: 'Choose Point, Line, Custom, Polygons, Spiral, Flower Petal, or Concentric Circles from the mode strip.'
    },
    {
      step: 2,
      title: 'Adjust Coordinates and Count N',
      description: 'Drag SVG vertices or move $x$ and $y$ sliders over $[-5, 5]$ to modify individual points or center $(c_x, c_y)$.'
    },
    {
      step: 3,
      title: 'Tune Parametric Shape Controls',
      description: 'Vary vertex count $N$, polygon radius and star toggle, spiral turns, petal count, or ring count and spacing $\\Delta r$.'
    },
    {
      step: 4,
      title: 'Inspect Matrix Columns Live',
      description: 'Click any column $\\mathbf{p}_i$ in the table or SVG board to verify the algebraic entry $[x_i,\\, y_i]^T$ against the plotted vertex.'
    }
  ],
  symbols: [
    { symbol: 'A', name: 'Coordinate Matrix', meaning: 'Matrix in $\\mathbb{R}^{2 \\times N}$ holding $x$-coordinates in Row $1$ and $y$-coordinates in Row $2$.' },
    { symbol: 'N', name: 'Column / Vertex Count', meaning: 'Total sampled points ($1 \\le N \\le 120$) determining topology and smoothness.' },
    { symbol: '(c_x, c_y)', name: 'Center Position Vector', meaning: 'Translation offset $[c_x,\\, c_y]^T$ added uniformly to all sampled columns.' },
    { symbol: '\\Delta r', name: 'Ring Step Increment', meaning: 'Radial spacing between successive concentric rings, $r_j = 1.0 + j\\Delta r$.' }
  ],
  additionalFormulas: [
    { label: 'Archimedean Spiral Radius', formula: 'r(\\theta) = \\frac{R}{2\\pi T}\\theta, \\quad \\theta \\in [0, 2\\pi T]', desc: 'Linearly grows radius from $0$ to $R$ across $T$ full turns.' },
    { label: 'Polar Rose Curve', formula: 'r(\\theta) = R\\cos(k\\theta)', desc: 'Generates $k$ petals for odd $k$ and $2k$ petals when sampled over $[0, 2\\pi]$ for even multiples.' }
  ],
  workedExample: {
    title: 'Progressive Construction: Point (0, 0) → Line (1, 1) → Right Triangle',
    input: 'Initialize $\\mathbf{p}_1 = (0, 0)$, append $\\mathbf{p}_2 = (1, 1)$, and close with $\\mathbf{p}_3 = (1, 0)$:',
    matrixDisplay: [
      [0, 1, 1],
      [0, 1, 0]
    ],
    calculation:
      'N = 1 (Point):    A = [[0], [0]] ∈ ℝ²ˣ¹           → single point plotted at (0, 0)\n' +
      'N = 2 (Line):     A = [[0, 1], [0, 1]] ∈ ℝ²ˣ²     → segment joining (0, 0) to (1, 1)\n' +
      'N = 3 (Triangle): A = [[0, 1, 1], [0, 1, 0]] ∈ ℝ²ˣ³ → closed right triangle with legs of length 1',
    output: 'Each appended coordinate appends one column to $A$ and extends the geometric outline on the SVG canvas.'
  },
  observations: [
    'With $N = 1$ vertex, Connect produces no line segment because a segment requires at least two distinct endpoints.',
    'Low vertex counts ($N = 6$ on spirals or $N = 4$ on concentric rings) demonstrate polygonal discretization of smooth curves.',
    'Modifying $(c_x, c_y)$ translates every matrix column equally without altering edge lengths or interior angles.',
    'Five concentric rings at $\\Delta r = 1.4$ reach $r = 6.6$, triggering automatic symmetric grid expansion.'
  ],
  applications: [
    { name: 'Vector Graphics & CAD Geometry', desc: 'Encodes SVG outlines, technical drawings, and polygonal meshes as ordered $2 \\times N$ vertex matrices.' },
    { name: 'Game Hitboxes & 2D Sprites', desc: 'Stores boundary polygons as column arrays prepared for affine transformation pipelines.' },
    { name: 'Generative Polar Artwork', desc: 'Produces spirals, rose curves, and concentric targets from polar coordinate sampling.' }
  ],
  keyTakeaways: [
    'Any 2D polyline or parametric outline can be represented algebraically as a coordinate matrix $A \\in \\mathbb{R}^{2 \\times N}$.',
    'Column count $N$ controls both geometric class and sampling smoothness.',
    'Interactive pointer dragging and coordinate sliders remain strictly synchronized with the underlying matrix entries.'
  ]
};

export const SHAPE_ADDITION_DOCUMENTATION = {
  code: 'Art 02',
  title: 'Module 2: Create Basic Geometric Shapes Using Addition',
  category: 'ArtLens • Matrix & Vector Addition',
  oneLiner:
    'Combine shapes via pixel-grid matrix addition R = A + B = B + A, parametric vector addition r(t) = a·r₁(t) + b·r₂(t), and translation A′ = A + T.',
  formula:
    "R = \\sum_{k=1}^{m} M_k, \\quad \\mathbf{r}(t) = a\\begin{pmatrix} R\\cos t \\\\ R\\sin t \\end{pmatrix} + b\\begin{pmatrix} r\\cos(nt) \\\\ r\\sin(nt) \\end{pmatrix}, \\quad A' = A + T",
  formulaDisplay: "R = A + B = B + A,   r(t) = a·r₁(t) + b·r₂(t),   A′ = A + T",
  whatIsThis:
    'Module 2 demonstrates three distinct ways matrix and vector addition construct composite geometry and spatial motion. Step 1 rasterizes multiple shapes onto a shared $G \\times G$ binary occupancy matrix so element-wise summation $R = \\sum_k M_k$ highlights overlapping regions ($R_{i,j} \\ge 2$) and verifies commutativity $A + B = B + A$. Step 2 adds two circular position vectors $\\mathbf{r}_1(t)$ and $\\mathbf{r}_2(t)$ with weights $a, b$ to trace epitrochoids. Step 3 repositions coordinate matrices rigidly by adding a uniform translation matrix $T$.',
  whyNeedIt:
    'Element-wise matrix summation underpins raster compositing and spatial overlap detection, linear combinations of rotating vectors model harmonic trajectories and gear epicycles, and constant-column matrix addition executes rigid mesh translation across every vertex simultaneously.',
  subsections: [
    {
      title: '1. Mathematical Foundation: Raster Sum, Vector Sum, and Translation',
      content:
        'Each experiment realizes addition in a distinct vector space: discrete $G \\times G$ integer occupancy grids in Step 1, continuous $\\mathbb{R}^2$ vector sums in Step 2, and $2 \\times N$ coordinate matrices in Step 3.',
      points: [
        'Pixel-Grid Superposition: $R_{i,j} = \\sum_{k=1}^{m} (M_k)_{i,j}$, where entries $R_{i,j} \\ge 2$ identify multi-shape overlaps.',
        'Weighted Harmonic Combination: $\\mathbf{r}(t) = a\\mathbf{r}_1(t) + b\\mathbf{r}_2(t)$ scales and sums circular vectors of frequencies $1$ and $n$.',
        'Rigid Matrix Translation: Adding $T = \\mathbf{t}\\mathbf{1}^T \\in \\mathbb{R}^{2 \\times N}$ shifts every column $\\mathbf{p}_i$ by identical displacement $\\mathbf{t} = [t_x,\\, t_y]^T$.'
      ],
      formula: "R = A + B = B + A, \\quad A' = A + \\mathbf{t}\\mathbf{1}^T"
    },
    {
      title: '2. Working Principle & Interactive Controls',
      content:
        'Parameters across all three steps adjust mathematical inputs directly through stabilized visualizers and ArtSlider controls.',
      points: [
        'Step 1 (Superposition): Supports up to $10$ shapes over $[-6, 6]^2$ across $11 \\times 11$, $15 \\times 15$, or $19 \\times 19$ grids, with Circle + Triangle, Flower Motif ($6$ petals), Fish Motif, and Mandala presets plus Swap $A \\rightleftarrows B$ proof.',
        'Step 2 (Coordinate Vectors): Controls $R \\in [0.5, 5.0]$, $r \\in [0.2, 3.5]$, frequency $n \\in [-8, 12]$, scalar weights $a, b \\in [-2, 2]$, live phase $t \\in [0, 2\\pi]$, dotted reference circles, and tip-to-tail vectors.',
        'Step 3 (Translation): Shifts PDF Triangle $A = [[0, 2, 1],\\, [0, 0, 2]]$ (or Square, Pentagon, House) via $t_x, t_y \\in [-4.5, 4.5]$ inside a stabilized symmetric grid.'
      ],
      formula: 'x(t) = aR\\cos t + br\\cos(nt), \\quad y(t) = aR\\sin t + br\\sin(nt)'
    },
    {
      title: '3. Implementation Details',
      content:
        'Rasterization tests Euclidean distance-to-outline ($\\le 0.50\\,\\Delta x$) or point-in-polygon membership when Filled is active. Step 2 samples $420$ points smoothly across $[0, 2\\pi]$ alongside an interactive sampled matrix table; Step 3 recomputes translated columns in computeMatrixTranslation.',
      points: [
        'Exact Commutativity Check: matricesEqual confirms entry-by-entry identity between $A + B$ and $B + A$ whenever layers swap.',
        'Stabilized Viewports: Steps 2 and 3 use stabilizeSymmetricBound so dragging radius, weight, or displacement sliders never causes grid jitter.'
      ],
      formula: '(A + B)_{i,j} = (B + A)_{i,j} \\quad \\forall\\, 0 \\le i, j < G'
    },
    {
      title: '4. Expected Results & Learning Outcomes',
      content:
        'Students verify algebraic laws directly on screen: swapping layer order leaves $R$ unchanged, $n = 5$ traces four inner loops inside dotted circle bounds, and translation vectors $P_i \\to P\'_i$ stay parallel across all vertices.',
      points: [
        'Frequency Rule: With $n > 0$, $\\mathbf{r}_1 + \\mathbf{r}_2$ produces $|n - 1|$ inner loops; with $n < 0$, it forms $|n| + 1$ outer cusps.',
        'Rigid Congruence: Translation preserves all edge lengths and angles while moving every column uniformly.'
      ],
      formula: '\\|P_i\' - P_j\'\\|_2 = \\|P_i - P_j\\|_2'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Superpose Shapes on Pixel Grids',
      description: 'Load presets or add up to $10$ shapes, tune position, size, orientation, and colors, and verify $A + B = B + A$.'
    },
    {
      step: 2,
      title: 'Add Parametric Coordinate Vectors',
      description: 'Adjust radii $R, r$, frequency $n$, weights $a, b$, and scrubber $t$ to watch $\\mathbf{r}_1(t) + \\mathbf{r}_2(t)$ trace epitrochoids.'
    },
    {
      step: 3,
      title: 'Translate Matrices Rigidly',
      description: 'Vary horizontal displacement $t_x$ and vertical displacement $t_y$ to verify uniform shift $A\' = A + T$.'
    },
    {
      step: 4,
      title: 'Compare Algebraic and Visual Outputs',
      description: 'Inspect pixel cell sums, sampled vector coordinates, and translated columns synchronized in real time.'
    }
  ],
  symbols: [
    { symbol: 'M_k', name: 'Binary Occupancy Matrix', meaning: 'Grid matrix storing $1$ on cells occupied by shape $k$ and $0$ otherwise.' },
    { symbol: 'R', name: 'Resultant Superposition Grid', meaning: 'Element-wise sum $\\sum_k M_k$; entries $\\ge 2$ highlight overlaps.' },
    { symbol: '\\mathbf{r}_1(t), \\mathbf{r}_2(t)', name: 'Parametric Circle Vectors', meaning: 'Rotating vectors of radii $R, r$ and angular frequencies $1$ and $n$.' },
    { symbol: 'a, b', name: 'Scalar Linear Weights', meaning: 'Real coefficients in $[-2, 2]$ weighting $\\mathbf{r}_1(t)$ and $\\mathbf{r}_2(t)$.' },
    { symbol: 'T', name: 'Translation Matrix', meaning: 'Matrix in $\\mathbb{R}^{2 \\times N}$ repeating displacement column $[t_x,\\, t_y]^T$.' }
  ],
  additionalFormulas: [
    { label: 'Matrix Addition Commutativity', formula: 'R = A + B = B + A', desc: 'Reordering summed binary occupancy matrices preserves every pixel sum.' },
    { label: 'Linear Combination of Vectors', formula: '\\mathbf{r}(t) = a\\,\\mathbf{r}_1(t) + b\\,\\mathbf{r}_2(t)', desc: 'Weighted vector addition produces scaled and inverted epitrochoids.' },
    { label: 'Rigid Translation Matrix Form', formula: "A' = A + \\begin{bmatrix} t_x & t_x & \\cdots & t_x \\\\ t_y & t_y & \\cdots & t_y \\end{bmatrix}", desc: 'Applies identical translation $(t_x, t_y)$ across all $N$ vertices.' }
  ],
  workedExample: {
    title: 'Worked Matrix Addition & Step 3 Triangle Translation (A′ = A + T)',
    input: 'Translate triangle $A = [[0, 2, 1],\\, [0, 0, 2]]$ by $\\mathbf{t} = [3,\\, 1]^T$ (with Step 2 check at $R = 2.6, r = 1.4, a = b = 1, t = 0$):',
    matrixDisplay: [
      [3, 5, 4],
      [1, 1, 3]
    ],
    calculation:
      'Step 1 (Overlap Cell): A[r, c] = 1 and B[r, c] = 1  ⇒  (A + B)[r, c] = (B + A)[r, c] = 2\n' +
      'Step 2 (t = 0 Sum):    r₁(0) = [2.6, 0]ᵀ, r₂(0) = [1.4, 0]ᵀ  ⇒  r(0) = [4.0, 0]ᵀ\n' +
      'Step 3 (Translation):  A′ = [[0, 2, 1], [0, 0, 2]] + [[3, 3, 3], [1, 1, 1]] = [[3, 5, 4], [1, 1, 3]]',
    output: 'Every vertex moves by $(+3, +1)$, giving $P\'_1(3, 1)$, $P\'_2(5, 1)$, and $P\'_3(4, 3)$.'
  },
  observations: [
    'Swapping shapes $A$ and $B$ exchanges layer badges without altering any entry of Resultant Matrix $R$.',
    'Switching a shape between Outline Only and Filled Region switches interior cells between $0$ and $1$.',
    'In Step 2, frequency $n = 5$ traces four inner loops tangent to the reference circles.',
    'In Step 3, shift arrows remain equal and parallel across all vertices regardless of translation distance.'
  ],
  applications: [
    { name: '2D Compositing & Collision Rasters', desc: 'Identifies shape intersection multiplicities via integer occupancy summation.' },
    { name: 'Gear Trains & Harmonic Analysis', desc: 'Synthesizes looping trajectories and multi-tone waveforms from rotating vector sums.' },
    { name: 'Camera & Sprite Positioning', desc: 'Shifts entire polygonal buffers rigidly using uniform vector offsets.' }
  ],
  keyTakeaways: [
    'Shape superposition is element-wise matrix addition $R = A + B = B + A$.',
    'Weighted parametric curves visualize vector linear combinations $\\mathbf{r}(t) = a\\mathbf{r}_1(t) + b\\mathbf{r}_2(t)$ in $\\mathbb{R}^2$.',
    'Coordinate matrix translation shifts every column uniformly via $A\' = A + T$.'
  ]
};

export const PATTERN_TRANSFORMS_DOCUMENTATION = {
  code: 'Art 03',
  title: 'Module 3: From Simple Shapes to Artistic Patterns',
  category: 'ArtLens • Matrix Transformations & Symmetry',
  oneLiner:
    'Generate mandalas via cumulative rotation Aₖ = R(kθ)A, symmetric motifs via reflection A′ = MA (M² = I), and spirals via nested powers Aₖ = [R(θ)S]ᵏA.',
  formula:
    "R(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\quad M(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}, \\quad A_k = [R(\\theta)S]^k A",
  formulaDisplay: "Aₖ = R(kθ)A,   A′ = MA (M² = I),   Aₖ = [R(θ)S]ᵏA",
  whatIsThis:
    'Rather than overwriting the starting coordinate matrix $A$ after a single linear map, Module 3 retains and merges successive iterates to turn basic geometric primitives—ellipses, circles, triangles, petals, squares, and stars—into rotational mandalas, dihedral mirror patterns, and self-similar logarithmic spirals inside a stabilized origin-centered plane.',
  whyNeedIt:
    'Observing merged matrix families builds direct intuition for cyclic periodicity ($360^\\circ / \\theta$), determinant area preservation ($|\\det R(\\theta)| = |\\det M(\\theta)| = 1$), reflection involution ($M^2 = I$), composition of two reflections into a rotation ($M_y M_x = -I$), and geometric decay or growth under iterated matrix powers $[R(\\theta)S]^k$.',
  subsections: [
    {
      title: '1. Step 1: Cumulative Rotation Patterns',
      content:
        'Evaluates successive rotations $A_k = R(k\\theta)A$ for $k = 0 \\dots K - 1$ ($K \\in [1, 36]$, $\\theta \\in [5^\\circ, 180^\\circ]$) and merges all copies on one plane.',
      points: [
        'Default Preset: Ellipse with $\\theta = 30^\\circ$ and $K = 12$ ($360^\\circ / 30^\\circ = 12$ steps completes one full cycle).',
        'Area Preservation: Because $\\det R(\\theta) = \\cos^2\\theta + \\sin^2\\theta = +1$, every rotated copy retains exact size and chirality.',
        'Interactive Inspection: Selecting chips $A_0 \\dots A_{K-1}$ or pressing Play highlights individual transforms.'
      ],
      formula: 'A_k = R(k\\theta)A, \\quad \\det R(\\theta) = +1'
    },
    {
      title: '2. Step 2: Single and Successive Reflections',
      content:
        'Applies primary mirror matrix $M_1$ ($M_x$, $M_y$, or $M(\\theta_1)$ across $y = x\\tan\\theta_1$), optionally reflects the entire composite $A \\cup M_1 A$ across $M_2$, and supports Verify $M_1^2 = I$.',
      points: [
        'Involution Law: Applying $M_1$ twice maps $M_1(M_1 A) = I A = A$ identically.',
        'Orientation Reversal: $\\det(M(\\theta)) = -\\cos^2(2\\theta) - \\sin^2(2\\theta) = -1$ preserves area while reversing vertex winding.',
        'Dual-Axis Composition: Successive reflection across perpendicular lines gives $M_y M_x = -I = R(180^\\circ)$.'
      ],
      formula: 'M^2 = I, \\quad M_y M_x = -I = R(180^\\circ)'
    },
    {
      title: '3. Step 3: Nested Scaling and Spiral Self-Similarity',
      content:
        'Iterates $A_k = [R(\\theta)S]^k A$ across $K \\in [1, 24]$ powers using diagonal scaling $S = \\text{diag}(s_x, s_y)$ ($s \\in [0.45, 1.10]$) and rotation $R(\\theta)$ ($\\theta \\in [-45^\\circ, 45^\\circ]$).',
      points: [
        'Default Spiral Preset: Square (size $4.6$), $s = 0.77$, $\\theta = 12^\\circ$, $K = 12$ scales successive squares in area by $s^2 = 0.5929$.',
        'Convergence vs. Divergence: $s < 1$ contracts inward toward $(0, 0)$; $s = 1$ preserves area; $s > 1$ expands outward cleanly inside stabilized bounds.',
        'Anisotropic Toggle: Switching $s_x \\neq s_y$ stretches patterns elliptically while twisting.'
      ],
      formula: 'A_k = [R(\\theta)S]^k A, \\quad S = \\begin{bmatrix} s_x & 0 \\\\ 0 & s_y \\end{bmatrix}'
    },
    {
      title: '4. Implementation & Stabilized Grid Behavior',
      content:
        'Each step computes vertex bounds via computeSymmetricPatternBound and applies stabilizeSymmetricBound hysteresis so slider adjustments never clip patterns or induce grid jitter.',
      points: [
        'Non-Destructive Rendering: Coordinate arrays stay exact in $\\mathbb{R}^2$ while SVG mapping scales uniformly.',
        'Responsive Controls: Memoized ArtSlider controls update rotation, reflection angle, scaling, and iteration count smoothly.'
      ],
      formula: '\\det([R(\\theta)S]^k) = (s_x s_y)^k'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Merge Cumulative Rotations',
      description: 'Pick a base shape, vary angle $\\theta$ and count $K$, and inspect individual iterates $A_k$ via chips or Step Play.'
    },
    {
      step: 2,
      title: 'Compose Mirror Reflections',
      description: 'Compare Stage 1 ($A$), Stage 2 ($M_1 A$), and Stage 3 ($M_2(A \\cup M_1 A)$) while testing $M_1^2 = I$.'
    },
    {
      step: 3,
      title: 'Iterate Scaling Powers',
      description: 'Toggle Scale + Rotate vs. Scale Only and Uniform $s$ vs. $s_x \\neq s_y$ to explore inward spirals and outward growth.'
    },
    {
      step: 4,
      title: 'Inspect Determinants & Symmetries',
      description: 'Verify $|\\det| = 1$ area invariance for orthogonal maps versus area factor $(s_x s_y)^k$ for scaling powers.'
    }
  ],
  symbols: [
    { symbol: 'R(\\theta)', name: 'Rotation Matrix', meaning: 'Orthogonal matrix with $\\det = +1$ rotating counterclockwise by $\\theta$.' },
    { symbol: 'M_x, M_y, M(\\theta)', name: 'Reflection Matrices', meaning: 'Symmetric matrices with $\\det = -1$ satisfying $M^2 = I$.' },
    { symbol: 'S', name: 'Scaling Matrix', meaning: 'Diagonal matrix $\\text{diag}(s_x, s_y)$ scaling area by $\\det(S) = s_x s_y$.' },
    { symbol: '[R(\\theta)S]^k', name: 'k-th Nested Power', meaning: 'Composite linear operator applied $k$ consecutive times to $A$.' }
  ],
  additionalFormulas: [
    { label: 'Reflection Involution', formula: 'M(\\theta)^2 = I_2, \\quad \\det M(\\theta) = -1', desc: 'Reflecting twice across the same line yields the identity matrix.' },
    { label: 'Dual Reflection Rotation Theorem', formula: 'M(\\theta_2)\\,M(\\theta_1) = R(2(\\theta_2 - \\theta_1))', desc: 'Two reflections across lines at angle $\\alpha$ compose into rotation by $2\\alpha$.' }
  ],
  workedExample: {
    title: 'Step 3 Default Square Iteration k = 1 (size = 4.6, s = 0.77, θ = 12°)',
    input: 'Compute $T = R(12^\\circ)\\,\\text{diag}(0.77, 0.77)$ on vertex $\\mathbf{p}_1 = [3.253,\\, 3.253]^T$ of Square $A_0$:',
    matrixDisplay: [
      [0.753, -0.16],
      [0.16, 0.753]
    ],
    calculation:
      'Operator: T = [[0.75314, -0.16008], [0.16008, 0.75314]]\n' +
      'Vertex p₁ of A₀: [4.6 cos 45°, 4.6 sin 45°]ᵀ = [3.253, 3.253]ᵀ\n' +
      'Image p′₁ in A₁: T · [3.253, 3.253]ᵀ = [1.929, 2.971]ᵀ   (area factor 0.77² ≈ 0.593)',
    output: 'Successive squares $A_1, A_2, \\dots, A_{11}$ contract by $0.77$ and rotate $+12^\\circ$ per step around $(0, 0)$.'
  },
  observations: [
    'In Step 1, $\\theta = 30^\\circ$ returns to the initial orientation after $12$ rotations ($360^\\circ / 30^\\circ = 12$).',
    'In Step 2, toggling Verify $M_1^2 = I$ places the double reflection directly on top of original matrix $A$.',
    'Perpendicular reflection axes produce $M_y M_x = -I$, equivalent to a $180^\\circ$ half-turn rotation.',
    'In Step 3, $s < 1$ forms an inward spiral while $s > 1$ expands smoothly across the stabilized grid.'
  ],
  applications: [
    { name: 'Mandala & Tile Symmetry', desc: 'Builds cyclic ($C_n$) and dihedral ($D_n$) geometric motifs from $R(\\theta)$ and $M(\\theta)$.' },
    { name: 'CAD Mirroring & Optics', desc: 'Applies exact area-preserving reflections and dual-mirror angular deflections.' },
    { name: 'Logarithmic Spirals', desc: 'Models botanical phyllotaxis and shell spirals as discrete powers $[R(\\theta)S]^k A$.' }
  ],
  keyTakeaways: [
    'Superposing all transformed iterates $A_k$ transforms basic $2 \\times 2$ operators into intricate art.',
    'Rotations and reflections are isometries ($|\\det| = 1$); scaling scales area by $(s_x s_y)^k$.',
    'Composing two reflections yields a rotation equal to twice the angle between the mirror axes.'
  ]
};

export const FRACTAL_ART_DOCUMENTATION = {
  code: 'Art 04',
  title: 'Module 4: From Simple Shapes to Fractal Art',
  category: 'ArtLens • Recursive Affine Fractals',
  oneLiner:
    'Generate binary fractal trees from vertical trunk A = [[0, 0], [0, L]] by repeating origin translation, scaling, ±θ rotation, and tip anchoring.',
  formula:
    'A_{\\text{child}} = R(\\pm\\theta) S (A_{\\text{parent}} - T_0) + T_{\\text{end}}, \\quad \\text{Total}(k) = 2^{k+1} - 1',
  formulaDisplay: 'A₁ = R(+θ)SA + T,   A₂ = R(−θ)SA + T,   |Level k| = 2ᵏ',
  whatIsThis:
    'Starting from a vertical trunk segment encoded as a $2 \\times 2$ coordinate matrix $A = [[0, 0],\\, [0, L]]$, Module 4 builds a recursive binary fractal tree across four structured steps: (1) trunk representation, (2) first branch bifurcation $A_1, A_2$, (3) the four-operation recursion rule with toggleable Origin Shift, and (4) the interactive Fractal Tree Studio supporting up to $8$ iterations and independent left/right asymmetry.',
  whyNeedIt:
    'Because $2 \\times 2$ linear matrices $S$ and $R(\\pm\\theta)$ always act about the global origin $(0, 0)$, any segment rooted away from $(0, 0)$ must first be translated to the origin ($B = A_{\\text{parent}} - T_0$), scaled and rotated, and translated ($+T_{\\text{end}}$) to the parent tip. This conjugate rule guarantees unbroken connectivity and exact exponential branching ($2^k$ new segments per depth).',
  subsections: [
    {
      title: '1. Mathematical Foundation: Trunk Matrix and First Bifurcation',
      content:
        'A trunk from $P_1(0, 0)$ to $P_2(0, L)$ ($L \\in [1.5, 5.0]$) is stored in $A = [[0, 0],\\, [0, L]]$. Child limbs apply uniform scaling $S = sI_2$ ($s \\in [0.30, 0.98]$), orthogonal rotations $R(\\pm\\theta)$ ($\\theta \\in [0^\\circ, 75^\\circ]$), and shift $T = [[0, 0],\\, [L, L]]$.',
      points: [
        'Left Child ($+\\theta$): $A_1 = R(+\\theta) S A + T$ rotates counterclockwise relative to the vertical trunk.',
        'Right Child ($-\\theta$): $A_2 = R(-\\theta) S A + T$ rotates clockwise by equal angle.',
        'PDF Reference Note: Standard $R(\\theta) = [[\\cos\\theta, -\\sin\\theta],\\, [\\sin\\theta, \\cos\\theta]]$ reproduces $A_1 = [[0, -1],\\, [4, 5.732]]$ and $A_2 = [[0, 1],\\, [4, 5.732]]$.'
      ],
      formula: 'A_1 = R(+\\theta)SA + T, \\quad A_2 = R(-\\theta)SA + T'
    },
    {
      title: '2. Working Principle: Four-Operation Conjugate Recursion',
      content:
        'In Step 3, computeChildBranch transforms any parent segment $A_{\\text{parent}}$ rooted at $T_0$ into two children anchored at $T_{\\text{end}}$ via four ordered stages.',
      points: [
        'Op 1 (To Origin): Subtract start endpoint $B = A_{\\text{parent}} - T_0$ so base sits at $(0, 0)$.',
        'Op 2 (Scale): Compute $SB = sI_2 B$ (e.g., $s = 0.5$ yields $SB_1 = [[0, -0.5],\\, [0, 0.866]]$).',
        'Op 3 (Rotate): Apply $R(\\pm\\theta)SB$ relative to the parent direction.',
        'Op 4 (Attach): Translate by parent tip $+T_{\\text{end}}$. Disabling Origin Shift omits Op 1 and visibly detaches depth-$2+$ twigs.'
      ],
      formula: 'A_{\\text{child}} = R(\\pm\\theta) S (A_{\\text{parent}} - T_0) + T_{\\text{end}}'
    },
    {
      title: '3. Implementation & Interactive Controls (Step 4 Studio)',
      content:
        'Generates $k \\in [0, 8]$ generations while retaining every ancestor branch, alongside five curated presets and independent left/right parameter sliders.',
      points: [
        'Exponential Segment Count: $\\text{Total}(k) = \\sum_{j=0}^{k} 2^j = 2^{k+1} - 1$ ($1, 3, 7, \\dots, 511$) with $2^k$ outer leaves ($1, 2, 4, \\dots, 256$).',
        'Asymmetric Mode: Enables independent left angle ($0^\\circ\\text{--}75^\\circ$), right angle ($-75^\\circ\\text{--}0^\\circ$), and left/right scale factors ($0.30\\text{--}0.95$).',
        'Stabilized $1:1$ Grid: measureFractalBounds and stabilizeFractalViewport use $1\\text{--}2\\text{--}5$ adaptive tick steps ($1, 2, 5, 10, 20, 50, 100$) so wide canopies ($L = 5, \\theta = \\pm 27^\\circ, s = 0.98$) remain completely unclipped without jitter.'
      ],
      formula: '\\text{Total}(k) = \\sum_{j=0}^{k} 2^j = 2^{k+1} - 1, \\quad \\text{Leaves}(k) = 2^k'
    },
    {
      title: '4. Expected Results & Parameter Sensitivity',
      content:
        'Small parameter adjustments compound geometrically across recursion depths, altering canopy density, silhouette symmetry, and span.',
      points: [
        'Zero Angle ($\\theta = 0^\\circ$): $R(0^\\circ) = I$ aligns every limb vertically along the $y$-axis.',
        'Near-Unity Scaling ($s \\to 0.98$): Minimal contraction lets child branches span over $47$ units horizontally while staying fitted inside the stabilized grid.',
        'Self-Similarity: Every branch subtree forms an exact scaled, rotated copy of the entire tree.'
      ],
      formula: '\\text{span} \\ge \\max\\!\\left(16, \\frac{2\\max(|x_{\\min}|,|x_{\\max}|)}{0.76}, \\frac{y_{\\max} - \\min(0, y_{\\min})}{0.76}\\right)'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Encode Trunk Matrix A ∈ ℝ²ˣ²',
      description: 'Adjust Initial Trunk Length $L \\in [1.5, 5.0]$ and inspect columns $(0, 0)^T$ and $(0, L)^T$.'
    },
    {
      step: 2,
      title: 'Generate First Bifurcation A₁, A₂',
      description: 'Vary $\\theta \\in [0^\\circ, 75^\\circ]$ and $s \\in [0.30, 0.98]$ to compare left $R(+\\theta)$ and right $R(-\\theta)$ child matrices.'
    },
    {
      step: 3,
      title: 'Test Origin Shift and 4-Step Stages',
      description: 'Toggle Origin Shift ON/OFF and click Op 1–Op 4 stages to verify why subtracting $T_0$ keeps joints connected.'
    },
    {
      step: 4,
      title: 'Build Symmetric & Asymmetric Fractals',
      description: 'Explore depths $0\\text{--}8$, presets, near-unity scale $s = 0.92$, and asymmetric left/right controls.'
    }
  ],
  symbols: [
    { symbol: 'A', name: 'Trunk Coordinate Matrix', meaning: 'Matrix $[[0, 0],\\, [0, L]]$ storing base root and trunk tip.' },
    { symbol: 'S', name: 'Uniform Scaling Matrix', meaning: 'Diagonal matrix $sI_2$ scaling vectors by contraction ratio $s \\in (0, 1)$.' },
    { symbol: 'R(\\pm\\theta)', name: '2D Rotation Matrices', meaning: 'Counterclockwise ($+\\theta$, left) and clockwise ($-\\theta$, right) operators.' },
    { symbol: 'T_0, T_{\\text{end}}', name: 'Origin & Endpoint Shifts', meaning: 'Constant $2 \\times 2$ translations shifting base to $(0, 0)$ and anchoring to parent tip.' }
  ],
  additionalFormulas: [
    { label: 'Cumulative Segment Sum', formula: '\\text{Total}(k) = \\sum_{j=0}^{k} 2^j = 2^{k+1} - 1', desc: 'Retaining all generations forms a geometric series of $2^j$ segments per depth.' },
    { label: 'Asymmetric Child Map', formula: 'A_{\\text{side}} = R(\\theta_{\\text{side}})\\,S_{\\text{side}}(A_{\\text{parent}} - T_0) + T_{\\text{end}}', desc: 'Independent left/right angles and scales break mirror symmetry.' }
  ],
  workedExample: {
    title: 'Worked Example (L = 4, s = 0.5, θ = 30°, Depths 1 and 2)',
    input: 'Given $A = [[0, 0],\\, [0, 4]]$, $s = 0.5$, $\\theta = 30^\\circ$, and $T = [[0, 0],\\, [4, 4]]$: ',
    matrixDisplay: [
      [0, -1],
      [4, 5.732]
    ],
    calculation:
      'Depth 1: S A = [[0, 0], [0, 2]]\n' +
      '  A₁ = R(+30°) S A + T = [[0, -1], [0, 1.732]] + [[0, 0], [4, 4]] = [[0, -1], [4, 5.732]]\n' +
      '  A₂ = R(−30°) S A + T = [[0, +1], [4, 5.732]]\n' +
      'Depth 2 (from A₁): B₁ = A₁ − T = [[0, -1], [0, 1.732]]\n' +
      '  S B₁ = 0.5 B₁ = [[0, -0.5], [0, 0.866]]\n' +
      '  B₁₁ = R(+30°) S B₁ = [[0, -0.866], [0, 0.5]]  ⇒  A₁₁ = [[-1, -1.866], [5.732, 6.232]]',
    output: 'Both depth-$2$ children share base $(-1, 5.732)$ with $A_1$ tip, doubling leaf count every iteration ($1 \\to 2 \\to \\dots \\to 256$).'
  },
  observations: [
    'At $\\theta = 0^\\circ$, $R(0^\\circ) = I$ merges all branches vertically along the $y$-axis.',
    'Extreme parameters ($L = 5, \\theta = \\pm 27^\\circ, s = 0.98$, depth $6$) remain centered and unclipped inside the $1:1$ grid.',
    'Turning Origin Shift OFF scales and rotates depth-$2+$ twigs around $(0, 0)$, disconnecting them from parent tips.',
    'Asymmetric angles and scales produce wind-swept trees whose subtrees retain strict self-similarity.'
  ],
  applications: [
    { name: 'Botanical Canopy & Vascular Modeling', desc: 'Synthesizes trees, root systems, and river deltas recursively.' },
    { name: 'Hierarchical Frame Kinematics', desc: 'Chains local conjugate transforms $T_{\\text{end}}(R\\,S)T_0^{-1}$ in robotics and animation.' },
    { name: 'Space-Filling Fractal Antennas', desc: 'Designs compact multi-band branching resonators.' }
  ],
  keyTakeaways: [
    'Translating each branch to the origin before scaling and rotating ensures continuous joints.',
    'Retaining every ancestor generates $2^{k+1} - 1$ total branches and $2^k$ outer leaves at depth $k$.',
    'Dynamic viewport scaling preserves exact mathematical coordinates without grid clipping or instability.'
  ]
};

export const FRACTAL_TREE_DOCUMENTATION = {
  code: 'Art 04',
  title: 'Module 4: From Simple Shapes to Fractal Art (Fractal Tree)',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Grow a self-similar fractal tree by translating branches to the origin, scaling, rotating by ±θ, anchoring to parent endpoints, and iterating.',
  formula:
    'A_1 = R(\\theta) S A + T, \\quad A_2 = R(-\\theta) S A + T',
  formulaDisplay: 'A₁ = R(θ)SA + T,   A₂ = R(−θ)SA + T',
  whatIsThis:
    'Starting from vertical trunk segment $A = [[0, 0],\\, [0, L]]$ ($L \\in [2, 6]$), each child limb is generated via four matrix operations: translate the parent base to the origin ($B = A_{\\text{parent}} - T_{\\text{start}}$), contract by diagonal scaling $S$, rotate by $+\\theta$ and $-\\theta$, and translate ($+T_{\\text{end}}$) to the parent tip across $k \\in [0, 9]$ iterations inside a stabilized symmetric grid.',
  whyNeedIt:
    'Linear matrix transformations $S$ and $R(\\pm\\theta)$ rotate and scale exclusively around $(0, 0)$. Conjugating by origin translation preserves joint connectivity across arbitrary recursive generations.',
  subsections: [
    {
      title: '1. Mathematical Foundation: Trunk Matrix and First Bifurcation',
      content:
        'Endpoints $P_1(0, 0)$ and $P_2(0, L)$ define $A = [[0, 0],\\, [0, L]]$. Scaling by $S = sI_2$ ($s \\in [0.30, 0.95]$), rotating by $\\pm\\theta$ ($\\theta \\in [0^\\circ, 85^\\circ]$), and translating by $T = [[0, 0],\\, [L, L]]$ generates child limbs $A_1$ and $A_2$.',
      points: [
        'Root Matrix: $A = [[0, 0],\\, [0, L]] \\in \\mathbb{R}^{2 \\times 2}$.',
        'Level-1 Split: $A_1 = R(+\\theta)SA + T$ and $A_2 = R(-\\theta)SA + T$.'
      ],
      formula: 'A = \\begin{bmatrix} 0 & 0 \\\\ 0 & L \\end{bmatrix}, \\quad A_1 = R(\\theta)SA + T'
    },
    {
      title: '2. Working Principle: Four-Step Conjugate Recursion',
      content:
        'Step 3 displays a four-panel breakdown isolating each stage of recursion while letting learners toggle origin translation directly.',
      points: [
        'Panel 1 (Original Branch): Parent segment $A_1$ rooted at $(0, L)$.',
        'Panel 2 (Translate to Origin): Computes $B_1 = A_1 - T$ anchored at $(0, 0)$.',
        'Panel 3 (Scale & Rotate): Applies $R(\\pm\\theta) S B_1$ locally about the origin.',
        'Panel 4 (Translate to Tip): Shifts $+T_1$ onto $A_1$\'s tip, maintaining continuous branching.'
      ],
      formula: 'A_{\\text{child}} = R(\\pm\\theta)S(A_{\\text{parent}} - T_{\\text{start}}) + T_{\\text{end}}'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'Provides ArtSlider controls for depth ($0\\text{--}9$), trunk length ($2\\text{--}6$), angle ($0^\\circ\\text{--}85^\\circ$), scale ($0.30\\text{--}0.95$), Asymmetric Branches, Highlight Subtree, and symmetric Grid visibility.',
      points: [
        'Asymmetric Mode: Sets independent left/right angles ($0^\\circ\\text{--}85^\\circ$) and scales ($0.30\\text{--}0.85$).',
        'Subtree Inspection: Highlight Subtree colors descendant branch $0L$ amber to show structural self-similarity.'
      ],
      formula: '\\text{Total}(k) = 2^{k+1} - 1, \\quad \\text{New Leaves}(k) = 2^k'
    },
    {
      title: '4. Expected Results',
      content:
        'Turning origin translation off visually separates depth-$2+$ twigs from parent tips, while Highlight Subtree reveals that subtree $0L$ matches a scaled, rotated copy of the entire tree.',
      points: [
        'Iteration $6$ produces $64$ new branches and $127$ total segments inside a stabilized $1\\text{--}2\\text{--}5$ grid.'
      ],
      formula: '|\\text{Level } k| = 2^k'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Represent Trunk as a 2 × 2 Matrix', description: 'Store $(0, 0)^T$ and $(0, L)^T$ in $A$.' },
    { step: 2, title: 'Branch from Origin', description: 'Scale by $S = sI_2$, rotate $\\pm\\theta$, and translate by $T$ to form $A_1$ and $A_2$.' },
    { step: 3, title: 'Inspect 4-Step Conjugate Rule', description: 'Compare the 4-panel breakdown and toggle Translate to Origin First ON/OFF.' },
    { step: 4, title: 'Customize Asymmetric Trees', description: 'Vary $k, L, \\theta, s$, Asymmetric Branches, Highlight Subtree, and Grid toggle.' }
  ],
  symbols: [
    { symbol: 'A', name: 'Branch Matrix', meaning: 'Segment matrix $[[x_0, x_1],\\, [y_0, y_1]]$ storing endpoints.' },
    { symbol: 'S', name: 'Scaling Matrix', meaning: 'Diagonal contraction $\\text{diag}(s, s)$.' },
    { symbol: 'R(\\pm\\theta)', name: 'Rotation Matrices', meaning: 'Counterclockwise ($+\\theta$) and clockwise ($-\\theta$) operators.' },
    { symbol: 'T', name: 'Translation Matrix', meaning: 'Constant shift anchoring child bases onto parent tips.' }
  ],
  additionalFormulas: [
    { label: 'Total Retained Branches', formula: '\\sum_{j=0}^{k} 2^j = 2^{k+1} - 1', desc: 'Sum of all binary generations up to depth $k$.' }
  ],
  workedExample: {
    title: 'First and Second Generation Branches (L = 4, s = 0.5, θ = 30°)',
    input: 'Compute children from trunk $A = [[0, 0],\\, [0, 4]]$ with $s = 0.5$ and $\\theta = 30^\\circ$:',
    matrixDisplay: [
      [0, -1],
      [4, 5.732]
    ],
    calculation:
      'Step 2: A₁ = R(+30°) · 0.5 A + [[0, 0], [4, 4]] = [[0, -1], [4, 5.732]]\n' +
      'Step 3: B₁ = A₁ − [[0, 0], [4, 4]] = [[0, -1], [0, 1.732]]  ⇒  A₁₁ = R(+30°) · 0.5 B₁ + T₁',
    output: 'Every generation stays anchored to parent tips and adds $2^k$ outer segments ($2^{k+1} - 1$ total).'
  },
  observations: [
    'Skipping origin translation rotates segments about $(0, 0)$ and detaches child branches.',
    'Highlighting subtree $0L$ isolates a miniature self-similar replica of the full tree.'
  ],
  applications: [
    { name: 'Botanical Canopy Modeling', desc: 'Models recursive branching structures in plant biology and computer graphics.' },
    { name: 'Kinematic Articulated Chains', desc: 'Applies local-origin conjugation to multi-link mechanisms.' }
  ],
  keyTakeaways: [
    'Origin translation before $R(\\theta)S$ is essential for joint connectivity.',
    'Recursive retention doubles leaf count every generation ($2^k$) with exact subtree self-similarity.'
  ]
};

export const KOCH_SNOWFLAKE_DOCUMENTATION = {
  code: 'Art 05',
  title: 'Module 5: Koch Curve & Koch Snowflake',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Trisect line segments via S = (1/3)I₂, replace middle thirds with ±60° arms, and apply outward replacement to an equilateral triangle.',
  formula:
    "S = \\begin{bmatrix} 1/3 & 0 \\\\ 0 & 1/3 \\end{bmatrix}, \\quad C_1' = R(60^\\circ)SA + \\begin{bmatrix} 1 & 1 \\\\ 0 & 0 \\end{bmatrix}",
  formulaDisplay: 'B = (1/3)A,   C₁′ = R(60°)B + T₁,   Lₖ = L₀(4/3)ᵏ',
  whatIsThis:
    'Unlike fractal trees (which retain every parent branch), the Koch construction replaces each line segment with four segments of one-third the original length. Scaling $A = [[0, 3],\\, [0, 0]]$ by $S = \\frac{1}{3}I_2$ produces three unit sub-segments $B_1, B_2, B_3$; deleting $B_2$ and inserting arms rotated by $+60^\\circ$ and $-60^\\circ$ builds an equilateral spike. Applying this outward replacement rule to all three edges of an equilateral triangle produces the Koch snowflake inside a stabilized symmetric grid.',
  whyNeedIt:
    'The Koch snowflake illustrates a fundamental paradox in fractal geometry: a closed curve generated by simple matrix substitutions can achieve unbounded total perimeter ($L_k = 9\\left(\\frac{4}{3}\\right)^k \\to \\infty$) while enclosing a strictly finite limiting area ($\\frac{8}{5}A_0$).',
  subsections: [
    {
      title: '1. Mathematical Foundation: Matrix Trisection and Replacement',
      content:
        'Generator segment $P(0, 0)$ to $Q(3, 0)$ is stored in $A = [[0, 3],\\, [0, 0]]$. Uniform scaling $S = \\frac{1}{3}I_2$ yields unit segment $B = [[0, 1],\\, [0, 0]]$.',
      points: [
        'Trisection Shifts: $B_1 = B$, $B_2 = B + [[1, 1],\\, [0, 0]]$, $B_3 = B + [[2, 2],\\, [0, 0]]$.',
        'Outward Arm $C_1\'$: Rotating $B$ by $+60^\\circ$ at $(1, 0)$ rises to apex $(1.5, \\frac{\\sqrt{3}}{2})$.',
        'Descending Arm $C_2\'$: Rotating $B$ by $-60^\\circ$ at $(1.5, \\frac{\\sqrt{3}}{2})$ returns to $(2, 0)$.'
      ],
      formula: 'B = SA = \\begin{bmatrix} 0 & 1 \\\\ 0 & 0 \\end{bmatrix}, \\quad C_2\' = R(-60^\\circ)B + \\begin{bmatrix} 1.5 & 1.5 \\\\ \\sqrt{3}/2 & \\sqrt{3}/2 \\end{bmatrix}'
    },
    {
      title: '2. Working Principle: Edge Growth vs. Finite Enclosed Area',
      content:
        'Replacing $1$ edge of length $L$ with $4$ edges of length $\\frac{L}{3}$ multiplies boundary length by $\\frac{4}{3}$ at every recursion depth $k$, whereas added triangular areas decay by factor $\\frac{4}{9}$.',
      points: [
        'Segment Count: $4^k$ segments for the open Koch curve; $3 \\cdot 4^k$ segments for the closed snowflake.',
        'Perimeter Growth: $P_k = 3\\left(\\frac{4}{3}\\right)^k$ (curve) or $9\\left(\\frac{4}{3}\\right)^k$ (snowflake), diverging as $k \\to \\infty$.',
        'Convergent Area: $\\text{Area}_k = A_0\\left(\\frac{8}{5} - \\frac{3}{5}\\left(\\frac{4}{9}\\right)^k\\right) \\to \\frac{8}{5}A_0$, where $A_0 = \\frac{9\\sqrt{3}}{4}$.'
      ],
      formula: 'L_k = L_0 \\left(\\frac{4}{3}\\right)^k, \\quad \\text{Area}_k = A_0\\left(\\frac{8}{5} - \\frac{3}{5}\\left(\\frac{4}{9}\\right)^k\\right)'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'Steps 1–5 guide learners from the single segment through trisection, $\\pm 60^\\circ$ spike insertion, and full triangle recursion on a locked symmetric grid.',
      points: [
        'Mode Switcher (Step 5): Toggle between Koch Curve (1 Side) and Koch Snowflake (Triangle).',
        'Iteration Slider: ArtSlider steps $k \\in [0, 5]$ (up to $3{,}072$ segments) with live tabular readouts of segment count, perimeter, and area.',
        'Symmetric Grid: Uses stabilizeSquareGridViewport keyed by curve vs. snowflake so iterations $0\\text{--}5$ never shift grid lines.'
      ],
      formula: '\\dim_H = \\frac{\\log 4}{\\log 3} \\approx 1.2619'
    },
    {
      title: '4. Expected Results',
      content:
        'Clockwise vertex ordering $[P(0, 0),\\, R(1.5, \\frac{3\\sqrt{3}}{2}),\\, Q(3, 0)]$ ensures $+60^\\circ$ rotations project every spike outward around the entire hexagonal star.',
      points: [
        'At $k = 0$, the snowflake shows the base equilateral triangle ($3$ sides, perimeter $9.000$).',
        'At $k = 3$, the boundary contains $3 \\times 4^3 = 192$ segments with perimeter $21.333$ and area $6.1538$.'
      ],
      formula: '\\lim_{k \\to \\infty} \\text{Area}_k = \\frac{8}{5} A_0 = \\frac{18\\sqrt{3}}{5}'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Encode Generator Segment', description: 'Inspect length-$3$ segment $A = [[0, 3],\\, [0, 0]]$ on the symmetric grid.' },
    { step: 2, title: 'Trisect via S = (1/3)I₂', description: 'View color-coded equal unit thirds $B_1, B_2, B_3$ across $[0, 3]$.' },
    { step: 3, title: 'Replace Middle Third', description: 'Verify $+60^\\circ$ and $-60^\\circ$ arms meeting at peak $(1.5, \\frac{\\sqrt{3}}{2})$.' },
    { step: 4, title: 'Recurse on Curve or Triangle', description: 'Slide $k \\in [0, 5]$ and compare segment count, perimeter, and enclosed area.' }
  ],
  symbols: [
    { symbol: 'S', name: 'Trisection Matrix', meaning: 'Uniform scaling operator $\\frac{1}{3}I_2$ scaling segments to one-third length.' },
    { symbol: 'R(\\pm 60^\\circ)', name: 'Equilateral Rotations', meaning: '$\\pm 60^\\circ$ orthogonal rotation matrices forming outward peaks.' },
    { symbol: 'k', name: 'Iteration Depth', meaning: 'Replacement step ($0 \\le k \\le 5$) yielding $4^k$ or $3 \\cdot 4^k$ edges.' },
    { symbol: 'A_0', name: 'Base Triangle Area', meaning: 'Area $\\frac{9\\sqrt{3}}{4} \\approx 3.8971$ of the equilateral initiator of side $3$.' }
  ],
  additionalFormulas: [
    { label: 'Single-Edge Replacement Rule', formula: 'N_{\\text{curve}}(k) = 4^k', desc: 'Each segment splits into $4$ one-third segments per step.' },
    { label: 'Similarity Dimension', formula: 'D = \\frac{\\ln 4}{\\ln 3} \\approx 1.2619', desc: 'Non-integer Hausdorff dimension strictly between a $1$D line and $2$D plane.' }
  ],
  workedExample: {
    title: 'Single-Edge Replacement (k = 1) Peak Coordinates',
    input: 'Scale $A = [[0, 3],\\, [0, 0]]$ by $\\frac{1}{3}$ to $B = [[0, 1],\\, [0, 0]]$, then replace $B_2$:',
    matrixDisplay: [
      [1, 1.5],
      [0, 0.866]
    ],
    calculation:
      'C₁′ = R(+60°) · [[0, 1], [0, 0]] + [[1, 1], [0, 0]] = [[1, 1.5], [0, 0.866]]\n' +
      'C₂′ = R(−60°) · [[0, 1], [0, 0]] + [[1.5, 1.5], [0.866, 0.866]] = [[1.5, 2], [0.866, 0]]\n' +
      'Resulting path: (0,0) → (1,0) → (1.5, 0.866) → (2,0) → (3,0), total length = 4',
    output: 'Replacing $1$ edge of length $3$ produces $4$ unit edges, scaling total perimeter by $\\frac{4}{3}$.'
  },
  observations: [
    'At iteration $k = 5$, the Koch snowflake comprises $3{,}072$ segments and perimeter $37.926$ units.',
    'Because prior edges are replaced rather than kept, interior area converges smoothly while boundary complexity grows exponentially.'
  ],
  applications: [
    { name: 'Compact Multiband Fractal Antennas', desc: 'Maximizes resonant conductor length inside compact cellular hardware footprints.' },
    { name: 'Coastline & Surface Roughness Modeling', desc: 'Demonstrates scale-dependent perimeter divergence in physical boundaries.' }
  ],
  keyTakeaways: [
    'Replacement generates $4^k$ (curve) or $3 \\cdot 4^k$ (snowflake) segments at iteration $k$.',
    'The Koch snowflake encloses finite area ($\\frac{8}{5}A_0$) inside an unbounded boundary ($\\left(\\frac{4}{3}\\right)^k \\to \\infty$).'
  ]
};

export const SIERPINSKI_TRIANGLE_DOCUMENTATION = {
  code: 'Art 06',
  title: 'Module 6: Sierpiński Triangle',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Construct the Sierpiński gasket via three half-scaled translated triangles or central removal, and investigate the critical ratio s = 0.5.',
  formula:
    'F_i(X) = sX + (1-s)\\mathbf{v}_i, \\quad S = \\begin{bmatrix} 0.5 & 0 \\\\ 0 & 0.5 \\end{bmatrix}',
  formulaDisplay: 'Fᵢ(X) = sX + (1−s)vᵢ,   A₂ = B + [2,2,2; 0,0,0]',
  whatIsThis:
    'Starting from an equilateral triangle of side length $4$ with vertices $P(0, 0)$, $Q(4, 0)$, and $R(2, 2\\sqrt{3})$, scaling by $S = 0.5I_2$ halves every side and reduces enclosed area to $\\frac{1}{4}$. Positioning three half-scaled copies at the corners leaves an inverted central triangular gap, generating the exact same self-similar gasket produced by recursively removing the midpoint triangle.',
  whyNeedIt:
    'Exploring the generalized contraction ratio $s \\in [0.25, 0.70]$ visualizes the open-set condition of Iterated Function Systems: $s < 0.5$ yields disconnected Cantor dust, $s = 0.5$ achieves exact corner-to-corner contact with dimension $\\frac{\\log 3}{\\log 2} \\approx 1.585$, and $s > 0.5$ forces neighboring triangles to overlap.',
  subsections: [
    {
      title: '1. Mathematical Foundation: Scaling and Dual Constructions',
      content:
        'Initiator matrix $A = [[0, 4, 2],\\, [0, 0, 2\\sqrt{3}]]$ contracts under $S = 0.5I_2$ to $B = [[0, 2, 1],\\, [0, 0, \\sqrt{3}]]$, yielding two mathematically equivalent algorithms when $s = 0.5$.',
      points: [
        'Three Translated Copies (IFS): $A_1 = B$, $A_2 = B + [[2, 2, 2],\\, [0, 0, 0]]$, and $A_3 = B + [[1, 1, 1],\\, [\\sqrt{3}, \\sqrt{3}, \\sqrt{3}]]$.',
        'Central Removal: Connects edge midpoints $(2, 0)$, $(3, \\sqrt{3})$, $(1, \\sqrt{3})$ and removes the central inverted triangle.',
        'Generalized Vertex Contractions: $F_i(X) = sX + (1 - s)\\mathbf{v}_i$ fixes corner $\\mathbf{v}_i$ while shrinking every other point toward $\\mathbf{v}_i$.'
      ],
      formula: 'A_2 = B + \\begin{bmatrix} 2 & 2 & 2 \\\\ 0 & 0 & 0 \\end{bmatrix}, \\quad A_3 = B + \\begin{bmatrix} 1 & 1 & 1 \\\\ \\sqrt{3} & \\sqrt{3} & \\sqrt{3} \\end{bmatrix}'
    },
    {
      title: '2. Working Principle: Count Growth and Area Measure',
      content:
        'At depth $k$, every active triangle splits into $3$ smaller triangles scaled by factor $s$, driving triangle count up as $3^k$ while total area evolves as $(3s^2)^k$.',
      points: [
        'Exact Gasket ($s = 0.5$): Each step keeps $\\frac{3}{4}$ of prior area, so $\\text{Area Fraction}(k) = \\left(\\frac{3}{4}\\right)^k \\to 0$.',
        'Gaps Regime ($s < 0.5$): Sub-triangles never touch, leaving open gaps between edges.',
        'Overlap Regime ($s > 0.5$): Child triangles intersect each other ($3s^2 > 0.75$); area formula assumes disjoint copies.'
      ],
      formula: '\\text{Triangles}(k) = 3^k, \\quad \\text{Disjoint Area Fraction}(k) = (3s^2)^k'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'Supports Steps 1–5 across a fixed symmetric $[0, 4] \\times [0, 2\\sqrt{3}]$ grid with smooth ArtSlider controls.',
      points: [
        'Mode Toggle (Steps 3–5): Switch instantaneously between 3 Translated Copies (IFS) and Remove Central Triangle.',
        'Iterations & Scale Controls: Iterations slider spans $k \\in [0, 6]$ (up to $729$ triangles); Scaling Factor slider $s \\in [0.25, 0.70]$ triggers live regime diagnostics.',
        'Grid Visibility: Toggle clean symmetric grid ticks cleanly via the Grid button.'
      ],
      formula: '\\dim_H = \\frac{\\log 3}{\\log 2} \\approx 1.5850'
    },
    {
      title: '4. Expected Results',
      content:
        'Both IFS and Central Removal modes yield identical triangle counts ($27$ at $k = 3$) and area fraction $0.4219$ when $s = 0.50$.',
      points: [
        'At $s = 0.40$, visible whitespace gaps separate every triangle copy.',
        'At $s = 0.60$, translucent overlapping edges reveal double-covered zones.'
      ],
      formula: 's = 0.5 \\iff \\text{Exact Midpoint Contact}'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Initialize Equilateral Matrix A', description: 'Inspect vertices $P(0, 0)$, $Q(4, 0)$, and $R(2, 2\\sqrt{3})$ plotted on the grid.' },
    { step: 2, title: 'Scale by 0.5', description: 'Compare half-scaled $B = SA$ (quarter area) inside the dashed base outline.' },
    { step: 3, title: 'Compare IFS vs. Removal', description: 'Switch between 3 Translated Copies (IFS) and Remove Central Triangle across iterations.' },
    { step: 4, title: 'Probe Critical Scale s = 0.5', description: 'Vary $k \\in [0, 6]$ and $s \\in [0.25, 0.70]$ to inspect disconnected, touching, and overlapping regimes.' }
  ],
  symbols: [
    { symbol: 'S', name: 'Half-Scale Matrix', meaning: 'Uniform scaling $\\text{diag}(0.5, 0.5)$ contracting side lengths by half.' },
    { symbol: 'F_i(X)', name: 'Vertex Contraction Map', meaning: 'Affine contraction $sX + (1 - s)\\mathbf{v}_i$ anchored at vertex $\\mathbf{v}_i$.' },
    { symbol: 's', name: 'Contraction Ratio', meaning: 'Scaling factor in $[0.25, 0.70]$; exact touching occurs at $s = 0.5$.' }
  ],
  additionalFormulas: [
    { label: 'Hausdorff Fractal Dimension', formula: 'D = \\frac{\\ln 3}{\\ln 2} \\approx 1.585', desc: 'At $s = 0.5$, $3$ copies scaled by $2^{-1}$ produce dimension $\\log_2 3$.' },
    { label: 'Central Removal Area Decay', formula: '\\text{Area}_k = \\left(\\frac{3}{4}\\right)^k A_0', desc: 'Punching out $\\frac{1}{4}$ of each triangle leaves zero Lebesgue measure as $k \\to \\infty$.' }
  ],
  workedExample: {
    title: 'Iteration k = 1 Corner Triangles (s = 0.5)',
    input: 'Contract initiator $P(0, 0)$, $Q(4, 0)$, $R(2, 2\\sqrt{3})$ by $s = 0.5$ toward each corner:',
    matrixDisplay: [
      [0, 2, 1],
      [0, 0, 1.732]
    ],
    calculation:
      'A₁ (at P): [[0, 2, 1], [0, 0, 1.732]]   (area = 1/4 A₀)\n' +
      'A₂ (at Q): A₁ + [[2, 2, 2], [0, 0, 0]] = [[2, 4, 3], [0, 0, 1.732]]\n' +
      'A₃ (at R): A₁ + [[1, 1, 1], [√3, √3, √3]] = [[1, 3, 2], [1.732, 1.732, 3.464]]',
    output: 'Combined filled fraction is $\\frac{3}{4} = 0.7500$; the remaining $\\frac{1}{4}$ forms the central inverted triangle hole.'
  },
  observations: [
    'Values $s < 0.5$ (such as $0.40$) create clear triangular air gaps between adjacent child copies.',
    'Values $s > 0.5$ (such as $0.60$) produce overlapping boundaries across sibling copies.',
    'Central Removal mode at every iteration $k$ yields exact $3^k$ upright triangles identical to $s = 0.5$ IFS.'
  ],
  applications: [
    { name: 'Cellular Automata & Combinatorics', desc: 'Odd binomial entries modulo $2$ in Pascal’s triangle generate the Sierpiński gasket.' },
    { name: 'Lightweight Hierarchical Trusses', desc: 'Triangular cutouts minimize structural weight while maintaining rigid load paths.' }
  ],
  keyTakeaways: [
    'Each iteration splits surviving triangles by $3$, yielding $3^k$ tiles with area $\\left(\\frac{3}{4}\\right)^k A_0$ at $s = 0.5$.',
    'Only $s = 0.5$ satisfies exact touching without gaps or overlapping regions.'
  ]
};

export const PYTHAGORAS_TREE_DOCUMENTATION = {
  code: 'Art 07',
  title: 'Module 7: Pythagoras Tree',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Construct a fractal tree of squares capped by right triangles with scales s_L = cos α and s_R = sin α (1/√2 at 45°).',
  formula:
    's = \\frac{1}{\\sqrt{2}}, \\quad A_L = R(45^\\circ)SA + T_U, \\quad A_R = R(-45^\\circ)SA + T_V',
  formulaDisplay: 'A_L = R(45°)SA + T_U,   A_R = R(−45°)SA + T_V',
  whatIsThis:
    'Starting from a $4 \\times 4$ base square $A = [[0, 4, 4, 0],\\, [0, 0, 4, 4]]$, placing a right-angled triangle along its upper edge $U(0, 4)\\text{--}R(4, 4)$ produces leg lengths $4\\cos\\alpha$ and $4\\sin\\alpha$ ($2\\sqrt{2}$ each for $\\alpha = 45^\\circ$). Seating child square $A_L$ (scale $s_L = \\cos\\alpha$, rotation $+\\alpha$ at $U$) and child square $A_R$ (scale $s_R = \\sin\\alpha$, rotation $-(90^\\circ - \\alpha)$ at apex $V$) onto those legs recursively constructs the Pythagoras tree.',
  whyNeedIt:
    'Every single branch visually proves the Pythagorean theorem directly in linear algebra: because $s_L^2 + s_R^2 = \\cos^2\\alpha + \\sin^2\\alpha = 1$, the sum of the areas of the two child squares always equals the area of the parent square.',
  subsections: [
    {
      title: '1. Mathematical Foundation: Base Square, Right Triangle, and Scaling',
      content:
        'Root square $A$ has hypotenuse $UR$ of length $4$. With symmetric triangle angle $\\alpha = 45^\\circ$, apex $V(2, 6)$ forms equal legs of length $2\\sqrt{2}$ ($a^2 + a^2 = 4^2$).',
      points: [
        'Base Square: $A = [[0, 4, 4, 0],\\, [0, 0, 4, 4]] \\in \\mathbb{R}^{2 \\times 4}$ with area $16$.',
        'Step 3 Preview ($B = SA$): Dashed overlay square of side $2\\sqrt{2} \\approx 2.828$ shows uniform scaling $s = \\frac{1}{\\sqrt{2}}$ prior to rotation.',
        'Corner Placement: $A_L = R(+45^\\circ)SA + T_U$ anchors at $U(0, 4)$; $A_R = R(-45^\\circ)SA + T_V$ anchors at apex $V(2, 6)$.'
      ],
      formula: 'a^2 + b^2 = 4^2 \\implies a = 2\\sqrt{2}, \\quad B = \\frac{1}{\\sqrt{2}}A'
    },
    {
      title: '2. Working Principle: General Angle α and Area Conservation',
      content:
        'Allowing base angle $\\alpha \\in [20^\\circ, 70^\\circ]$ traces apex $V$ along Thales’ semicircle over hypotenuse $UR$, assigning asymmetric scales while conserving area at every split.',
      points: [
        'Trigonometric Scales: Left scale $s_L = \\cos\\alpha$ and right scale $s_R = \\sin\\alpha$.',
        'Area Identity: $\\text{Area}(A_L) + \\text{Area}(A_R) = (s_L^2 + s_R^2)\\,\\text{Area}(A) = 1 \\cdot \\text{Area}(A)$.',
        'Total Retained Squares: At iteration $k \\in [0, 9]$, total squares equal $2^{k+1} - 1$ (up to $1{,}023$ tiles at $k = 9$).'
      ],
      formula: 's_L = \\cos\\alpha, \\quad s_R = \\sin\\alpha, \\quad s_L^2 + s_R^2 = 1'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'generatePythagorasTree computes child vertices cleanly from outward edge normals on every frontier square while keeping transformation matrices synchronized live.',
      points: [
        'Sliders: ArtSlider controls Iterations ($0\\text{--}9$) and Triangle Base Angle $\\alpha$ ($20^\\circ\\text{--}70^\\circ$).',
        'Live Matrix Display: Changing $\\alpha$ dynamically updates $s_L, s_R$, and depth-$1$ coordinate matrices $A_L, A_R$.',
        'Display Toggles: Toggle Show Right Triangles and symmetric Grid freely without re-centering jitter.'
      ],
      formula: 'A_k \\text{ square count} = \\sum_{j=0}^{k} 2^j = 2^{k+1} - 1'
    },
    {
      title: '4. Expected Results',
      content:
        'Symmetric $\\alpha = 45^\\circ$ produces a balanced broccoli-like canopy; varying $\\alpha$ away from $45^\\circ$ creates curved spiraling trees without breaking right-angle joints.',
      points: [
        'When $\\alpha < 45^\\circ$, $s_L > s_R$ leans the canopy rightward.',
        'When $\\alpha > 45^\\circ$, $s_R > s_L$ leans the canopy leftward.'
      ],
      formula: '\\text{Area}_L + \\text{Area}_R = 16 \\quad (k = 1)'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Encode Base Square A ∈ ℝ²ˣ⁴', description: 'Store corners $P(0, 0), Q(4, 0), R(4, 4), U(0, 4)$ in matrix $A$.' },
    { step: 2, title: 'Construct Right-Triangle Cap', description: 'Observe apex $V(2, 6)$ above hypotenuse $UR$ forming two $45^\\circ$ legs.' },
    { step: 3, title: 'Scale by 1/√2', description: 'View dashed scaled square $B = SA$ ($2\\sqrt{2} \\times 2\\sqrt{2}$) inside base square $A$.' },
    { step: 4, title: 'Recurse & Tilt Angle α', description: 'Adjust iterations ($0\\text{--}9$) and angle $\\alpha \\in [20^\\circ, 70^\\circ]$ while checking live $A_L, A_R$ matrices.' }
  ],
  symbols: [
    { symbol: 's', name: 'Isosceles Scale Factor', meaning: 'Ratio $\\frac{1}{\\sqrt{2}} \\approx 0.707$ for $\\alpha = 45^\\circ$ right triangles.' },
    { symbol: '\\alpha', name: 'Triangle Base Angle', meaning: 'Angle in $[20^\\circ, 70^\\circ]$ governing asymmetry while maintaining $s_L^2 + s_R^2 = 1$.' },
    { symbol: 'T_U, T_V', name: 'Corner Anchor Shifts', meaning: 'Translations anchoring $A_L$ at corner $U$ and $A_R$ at apex $V$.' }
  ],
  additionalFormulas: [
    { label: 'Pythagorean Scale Identity', formula: 's_L^2 + s_R^2 = \\cos^2\\alpha + \\sin^2\\alpha = 1', desc: 'Guarantees exact area conservation at every branch split.' },
    { label: 'Total Cumulative Area (Depth k)', formula: '\\text{Total Tile Area}(k) = (k + 1)\\,\\text{Area}(A)', desc: 'Each level $0, 1, \\dots, k$ contributes equal total area if overlaps are counted separately.' }
  ],
  workedExample: {
    title: 'Symmetric 45° Generation-1 Squares A_L and A_R',
    input: 'Base square $A = [[0, 4, 4, 0],\\, [0, 0, 4, 4]]$ with $\\alpha = 45^\\circ$ ($s = \\frac{1}{\\sqrt{2}}$):',
    matrixDisplay: [
      [0, 2, 0, -2],
      [4, 6, 8, 6]
    ],
    calculation:
      'Left child:  A_L = R(+45°) S A + [[0, 0, 0, 0], [4, 4, 4, 4]] = [[0, 2, 0, -2], [4, 6, 8, 6]]   (area = 8)\n' +
      'Right child: A_R = R(−45°) S A + [[2, 2, 2, 2], [6, 6, 6, 6]] = [[2, 4, 6, 4], [6, 4, 6, 8]]   (area = 8)\n' +
      'Area check:  8 + 8 = 16 = Area(A)',
    output: 'Both child squares sit flush on the triangle legs with total area $8 + 8 = 16$ matching root square $A$.'
  },
  observations: [
    'At iteration $k = 5$, $2^6 - 1 = 63$ squares assemble cleanly inside the stabilized $1\\text{--}2\\text{--}5$ grid.',
    'Tilting $\\alpha$ dynamically updates both the right-triangle caps and the live coordinate matrices $A_L, A_R$.'
  ],
  applications: [
    { name: 'Constructive Proof of Pythagoras’ Theorem', desc: 'Visualizes $a^2 + b^2 = c^2$ hierarchically across recursive squares.' },
    { name: 'Area-Preserving Vascular Branching', desc: 'Reflects Murray’s law conservation principles in biological transport trees.' }
  ],
  keyTakeaways: [
    'Retaining squares produces $2^{k+1} - 1$ tiles at iteration $k$.',
    'Child square areas always sum to their parent square area via $\\cos^2\\alpha + \\sin^2\\alpha = 1$.'
  ]
};

export const CUSTOM_SHAPE_DOCUMENTATION = {
  code: 'Art 08',
  title: 'Module 8: Create Your Own Shape & Transforms',
  category: 'ArtLens • Custom Interactive Studio',
  oneLiner:
    'Author custom polygons, edit 2 × N coordinate matrices bi-directionally, apply shearing and affine transforms, and export to Module 9.',
  formula:
    "A' = R(\\theta)\\,H\\,M\\,S\\,A + T, \\quad H = \\begin{bmatrix} 1 & h_x \\\\ h_y & 1 \\end{bmatrix}",
  formulaDisplay: "A' = R(θ) H M S A + T",
  whatIsThis:
    'Module 8 enables learners to construct arbitrary $2 \\times N$ coordinate matrices ($2 \\le N \\le 16$) by clicking vertices directly on the Cartesian plane, loading preset outlines (House, Arrow, Diamond), or editing matrix entries numerically in real time. Step 3 applies the complete 2D affine pipeline $A\' = R(\\theta)\\,H\\,M\\,S\\,A + T$, introducing horizontal and vertical shearing $H$ alongside anisotropic scaling, reflection, rotation, and translation.',
  whyNeedIt:
    'Bidirectional synchronization between canvas dragging and tabular numbers proves that geometric manipulation and algebraic column mutation are identical operations. Introducing shearing $H$ extends transformations beyond rigid/uniform maps, while localStorage export turns any user polygon into a fractal initiator in Module 9.',
  subsections: [
    {
      title: '1. Mathematical Foundation: Composite Affine Pipeline',
      content:
        'Every point vector $\\mathbf{p}_i$ passes through scaling $S$, reflection $M_{\\text{ref}}$, shearing $H$, rotation $R(\\theta)$, and translation offset $[t_x,\\, t_y]^T$.',
      points: [
        'Linear Core: $M_{\\text{total}} = R(\\theta)\\,H(h_x, h_y)\\,M_{\\text{ref}}\\,S(s_x, s_y) \\in \\mathbb{R}^{2 \\times 2}$.',
        'Shearing Operator: $H = [[1, h_x],\\, [h_y, 1]]$ tilts vertical or horizontal edges while $\\det(H) = 1 - h_x h_y$.',
        'Affine Output: $A\' = M_{\\text{total}} A + T$ overlays $A\'$ atop original shape $A$ when Superpose Original is active.'
      ],
      formula: "M_{\\text{total}} = R(\\theta)\\begin{bmatrix} 1 & h_x \\\\ h_y & 1 \\end{bmatrix} M_{\\text{ref}} \\begin{bmatrix} s_x & 0 \\\\ 0 & s_y \\end{bmatrix}"
    },
    {
      title: '2. Working Principle: Bidirectional Graph-Matrix Editing',
      content:
        'Vertices plotted inside $[-5, 5]^2$ stay synchronized in three views simultaneously: SVG handles, KaTeX matrix display, and editable $x$/$y$ table inputs.',
      points: [
        'Canvas Actions: Click empty space to append vertices (up to $16$), drag handles to reshape, or click templates (House, Arrow, Diamond).',
        'Tabular Input: Typing values in $[-5, 5]$ updates polygon geometry and $A\'$ immediately.',
        'Cross-Module Export: Pressing Use Custom Shape in Module 9 saves points under key artlens_custom_shape_v1 and opens Module 9.'
      ],
      formula: 'A = \\begin{bmatrix} x_1 & x_2 & \\cdots & x_N \\\\ y_1 & y_2 & \\cdots & y_N \\end{bmatrix} \\in \\mathbb{R}^{2 \\times N}'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'Seven ArtSlider controls tune $s_x, s_y \\in [0.25, 1.8]$, $h_x, h_y \\in [-1, 1]$, $\\theta \\in [-180^\\circ, 180^\\circ]$, and $t_x, t_y \\in [-3.5, 3.5]$, paired with four reflection modes ($\\text{None}, M_x, M_y, M_{y=x}$).',
      points: [
        'Overflow Prevention: In Step 3, stabilizeSquareGridViewport auto-expands symmetrically when scaled/translated shapes reach past $[-5, 5]$.',
        'Pointer Calibration: World-to-SVG mapping stays calibrated with current viewport span so dragging remains exact even when expanded.'
      ],
      formula: '\\det(M_{\\text{total}}) = (\\pm 1)(1 - h_x h_y)\\,s_x s_y'
    },
    {
      title: '4. Expected Results',
      content:
        'Pure horizontal shear ($h_x \\neq 0, h_y = 0$) slants upright shapes into parallelograms of identical area, while full compositions combine stretches, tilts, flips, and shifts without clipping.',
      points: [
        'Enabling Closed Loop toggles between open polylines and filled polygons.',
        'Reset restores default transforms ($s = 0.8, \\theta = 25^\\circ, t = [1.5,\\, 0.5]^T$) instantly.'
      ],
      formula: '\\det(H) = 1 - h_x h_y'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Draw Vertices or Load Templates', description: 'Click the coordinate plane or select House, Arrow, or Diamond starters.' },
    { step: 2, title: 'Edit Graph and Matrix Together', description: 'Drag SVG vertex handles or type numbers directly in the $2 \\times N$ table.' },
    { step: 3, title: 'Apply Composite Affine Transforms', description: 'Adjust scaling, shearing $h_x, h_y$, rotation $\\theta$, translation, and reflection while comparing $A$ and $A\'$.' },
    { step: 4, title: 'Export Initiator to Module 9', description: 'Save custom matrix $A$ into Module 9 to generate personalized fractals.' }
  ],
  symbols: [
    { symbol: 'H', name: '2D Shearing Matrix', meaning: 'Linear operator $[[1, h_x],\\, [h_y, 1]]$ slanting coordinates along axes.' },
    { symbol: 'A', name: 'Custom Polygon Matrix', meaning: 'User-authored $2 \\times N$ coordinate array exported to Module 9.' },
    { symbol: 'T', name: 'Translation Offset', meaning: 'Uniform displacement $[t_x,\\, t_y]^T$ added after linear map $R(\\theta) H M S$.' }
  ],
  additionalFormulas: [
    { label: 'Horizontal & Vertical Shear', formula: 'H(h_x, h_y) = \\begin{bmatrix} 1 & h_x \\\\ h_y & 1 \\end{bmatrix}', desc: 'Unidirectional shear ($h_x = 0$ or $h_y = 0$) preserves area exactly ($\\det H = 1$).' },
    { label: 'Diagonal Reflection y = x', formula: 'M_{y=x} = \\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix}', desc: 'Swaps $x$ and $y$ coordinates across the $45^\\circ$ line.' }
  ],
  workedExample: {
    title: 'Horizontal Shear h_x = 0.5 on Unit Square Corner [0, 1]ᵀ',
    input: 'Apply $H = [[1, 0.5],\\, [0, 1]]$ with $h_y = 0$ to upper-left vertex $[0,\\, 1]^T$:',
    matrixDisplay: [
      [1, 0.5],
      [0, 1]
    ],
    calculation:
      'H · [0, 1]ᵀ = [1·0 + 0.5·1, 0·0 + 1·1]ᵀ = [0.5, 1]ᵀ\n' +
      'det(H) = 1·1 − 0.5·0 = 1   (area remains invariant under horizontal shear)',
    output: 'Vertical edges tilt horizontally into a parallelogram while base, height, and area remain unchanged.'
  },
  observations: [
    'Even extreme scaling ($s_x = 1.8$) with translation ($t_x = 3.5$) remains unclipped inside the stabilized grid.',
    'Because matrix multiplication does not commute, changing parameter order ($R$ vs. $H$ vs. $S$) changes $A\'$.'
  ],
  applications: [
    { name: 'Oblique Typography & Font Rendering', desc: 'Synthesizes slanted italic letterforms using rapid horizontal shear matrices.' },
    { name: '2D CAD & Custom Fractal Assets', desc: 'Authors arbitrary polygon initiators for iterated matrix generation.' }
  ],
  keyTakeaways: [
    'Canvas dragging and matrix-cell editing modify the exact same $2 \\times N$ coordinate array.',
    'Unidirectional shearing preserves area ($\\det H = 1$) while distorting interior angles.'
  ]
};

export const CUSTOM_FRACTAL_DOCUMENTATION = {
  code: 'Art 09',
  title: 'Module 9: Create Your Own Fractal',
  category: 'ArtLens • Custom Fractal Builder',
  oneLiner:
    'Design personalized fractals from basic or custom shapes using 1–4 affine rules Aᵢ = R(θᵢ)HᵢMᵢSᵢA + Tᵢ and Retain vs. Replace recursion.',
  formula:
    'A_i = R(\\theta_i)\\,H_i\\,M_i\\,S_i\\,A + T_i \\quad (i = 1, \\dots, k)',
  formulaDisplay: 'Aᵢ = R(θᵢ) Hᵢ Mᵢ Sᵢ A + Tᵢ',
  whatIsThis:
    'Module 9 unifies every transformation from Modules 1–8 into an open-ended Iterated Function System (IFS) studio. Learners select an initiator shape (Line, Triangle, Square, Circle, or imported Custom Shape from Module 8), configure $1$ to $4$ affine copy rules ($s_i, \\theta_i, t_{x,i}, t_{y,i}, h_{x,i}, h_{y,i}$, and reflection $M_i$), select Retain Parent versus Replace Parent recursion, and advance step-by-step while inspecting resultant $2 \\times N$ matrices.',
  whyNeedIt:
    'Testing identical affine rules under both Retain Parent and Replace Parent rules reveals the unifying principle behind all fractals in Modules 4–7: Fractal Trees and Pythagoras Trees retain parent shapes ($\\bigcup_{d=0}^{m} F^d(A)$), whereas Koch Snowflakes and Sierpiński Triangles replace parents with their transformed children ($F^m(A)$).',
  subsections: [
    {
      title: '1. Mathematical Foundation: Multi-Rule IFS Operators',
      content:
        'Each copy rule $i \\in \\{1, \\dots, k\\}$ ($1 \\le k \\le 4$) constructs an independent composite affine transformation applied to every shape in the active frontier.',
      points: [
        'Copy Transformation: $F_i(A) = R(\\theta_i)\\,H(h_{x,i}, h_{y,i})\\,M_i\\,S(s_i)\\,A + T_i$.',
        'Identity Substitution: Any unselected transform defaults cleanly to $I_2$, allowing pure rotation-scale rules or full sheared reflections.',
        'Custom Initiators: Reads saved polygons from Module 8 automatically via CUSTOM_SHAPE_STORAGE_KEY.'
      ],
      formula: 'F_i(A) = R(\\theta_i)\\,H_i\\,M_i\\,S_i\\,A + T_i'
    },
    {
      title: '2. Working Principle: Retain vs. Replace Recursion',
      content:
        'Toggling the construction rule alters fractal topology even when every rule parameter remains identical.',
      points: [
        'Retain Parent (Tree Style): Accumulates all generations $\\bigcup_{d=0}^{m} F^d(A)$, displaying $1 + k + k^2 + \\dots + k^m$ depth-colored shapes.',
        'Replace Parent (Koch / Sierpiński Style): Discards parent shapes at every iteration, displaying only frontier $F^m(A)$ ($k^m$ shapes).'
      ],
      formula: '\\text{Retain}: \\bigcup_{d=0}^{m} F^d(A), \\quad \\text{Replace}: F^m(A)'
    },
    {
      title: '3. Implementation & Interactive Controls',
      content:
        'Provides three Starter Presets (Symmetric Bloom, 3-Copy Cluster, Spiral Whirl), five initiator selectors, $1\\text{--}4$ Copy tabs with ArtSlider controls, and live Copy # matrix inspection.',
      points: [
        'Per-Copy Controls: Scale $s_i \\in [0.25, 0.90]$, Rotation $\\theta_i \\in [-180^\\circ, 180^\\circ]$, Translate $t_x, t_y \\in [-3, 3]$, Shear $h_x, h_y \\in [-0.6, 0.6]$, and Reflections $I, M_x, M_y, M_{y=x}$.',
        'Performance Cap: Display safely caps at $600$ visible shapes so slider dragging stays smooth inside the stabilized symmetric grid.'
      ],
      formula: '|F^m(A)| = k^m \\le 600'
    },
    {
      title: '4. Expected Results',
      content:
        'Color-coded depth layers highlight recursive self-similarity immediately, while Copy # chips reveal the exact coordinates generated at the latest iteration.',
      points: [
        'Three copies scaled by $0.5$ with zero rotation in Replace mode reconstruct the Sierpiński gasket.',
        'Stepping Next Iteration increments depth sequentially from $0$ to $6$.'
      ],
      formula: '\\text{Retain Count}(k, m) = \\sum_{d=0}^{m} k^d'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Select Initiator Shape or Preset', description: 'Pick Line, Triangle, Square, Circle, imported Custom Shape, or a starter preset.' },
    { step: 2, title: 'Configure 1 to 4 Copy Rules', description: 'Set copy count $k \\in [1, 4]$ and tune scale, rotation, translation, shear $h_x, h_y$, and reflection per tab.' },
    { step: 3, title: 'Choose Retain or Replace Topology', description: 'Toggle tree-style parent retention against pure frontier replacement.' },
    { step: 4, title: 'Step Iterations and Inspect Matrices', description: 'Advance with Next Iteration and click Copy # chips to inspect resultant $2 \\times N$ matrices.' }
  ],
  symbols: [
    { symbol: 'k', name: 'Transformed Copy Count', meaning: 'Number of affine rules ($1 \\le k \\le 4$) applied per frontier shape.' },
    { symbol: 'I', name: 'Identity Matrix', meaning: 'Substituted automatically for unselected transformation steps.' },
    { symbol: 'H_i', name: 'Per-Copy Shear Matrix', meaning: 'Independent shear $[[1, h_{x,i}],\\, [h_{y,i}, 1]]$ applied to copy $i$.' }
  ],
  additionalFormulas: [
    { label: 'Cumulative Retain Count', formula: 'N_{\\text{retain}}(m) = \\frac{k^{m+1} - 1}{k - 1} \\quad (k > 1)', desc: 'Total visible copies across depths $0 \\dots m$ in Retain mode.' },
    { label: 'Replace Frontier Count', formula: 'N_{\\text{replace}}(m) = k^m', desc: 'Visible copies in Replace mode where parents are discarded.' }
  ],
  workedExample: {
    title: 'Symmetric Bloom (k = 2) Retain vs. Replace Copy Counts',
    input: 'Triangle initiator with $k = 2$ rules ($s = 0.62, \\theta = \\pm 32^\\circ, t_x = \\pm 1.3, t_y = 1.8$):',
    matrixDisplay: [
      [-1.2, 1.2, 0],
      [-0.8, -0.8, 1.3]
    ],
    calculation:
      'Retain mode counts:  Iter 0 → 1,  Iter 1 → 1 + 2 = 3,  Iter 2 → 3 + 4 = 7,  Iter 3 → 15 shapes\n' +
      'Replace mode counts: Iter 0 → 1,  Iter 1 → 2,      Iter 2 → 4,      Iter 3 → 8 shapes',
    output: 'Clicking Copy # chips reveals each transformed $2 \\times N$ coordinate matrix generated at the latest iteration.'
  },
  observations: [
    'Configuring $k = 3$ copies at scale $0.5$ in Replace mode reproduces the Sierpiński gasket attractor.',
    'Applying reflection $M_y$ to Copy $2$ alongside asymmetric rotation generates chiral spiral fractals.'
  ],
  applications: [
    { name: 'IFS Fractal Compression', desc: 'Encodes natural textures and ferns using compact tuples of $2 \\times 2$ affine matrices.' },
    { name: 'Generative Matrix Design', desc: 'Creates custom recursive patterns directly from linear algebra parameters.' }
  ],
  keyTakeaways: [
    'Retain versus Replace construction fundamentally changes fractal topology under identical rules.',
    'Trees, Koch curves, Sierpiński triangles, and Pythagoras trees all generalize as affine Iterated Function Systems.'
  ]
};

export const CHRISTMAS_TREE_DOCUMENTATION = {
  title: 'Art 10 — Creating a Christmas Tree Using Linear Algebra',
  oneLiner: 'Represent circles, regular polygons, triangular canopy translations, trunk geometry, and full-tree concatenation inside 2 x n coordinate matrices.',
  formula: 'M = \\begin{bmatrix} A_1 & A_2 & \\dots & A_{10} & B \\end{bmatrix}, \\quad A_i = A + T_i',
  whatIsThis:
    'This lab constructs an entire Christmas tree through four explicit matrix stages: parameterizing a base circle $A \\in \\mathbb{R}^{2 \\times n}$, translating copies onto a closely packed triangular lattice via $A_i = A + T_i$, defining the tapered trapezium trunk matrix $B \\in \\mathbb{R}^{2 \\times 5}$, and assembling all blocks into $M = [A_1\\; A_2\\; \\dots\\; A_{10}\\; B]$.',
  whyNeedIt:
    'Computer graphics and CAD pipelines encode multi-part scenes as concatenated $2 \\times n$ or $3 \\times n$ vertex matrices so every sub-shape and the combined figure transform uniformly with linear algebra operations.',
  subsections: [
    {
      title: '1. Base Circle & Polygon Matrix A',
      content:
        'Sampling angles $\\theta \\in [0, 2\\pi]$ around the origin builds a $2 \\times n$ matrix $A$ for a unit circle ($r = 1$) or rotated polygons (Hexagon, Triangle, Square, Diamond).',
      points: [
        'Each column $j$ stores $(x_j, y_j) = (r\\cos\\theta_j,\\, r\\sin\\theta_j)$.',
        'Applying a $2 \\times 2$ rotation matrix $R(\\alpha)$ rotates either the base matrix $A$ or the full concatenated tree.'
      ],
      formula: 'A = r \\begin{bmatrix} \\cos\\theta_1 & \\cos\\theta_2 & \\dots & \\cos\\theta_n \\\\ \\sin\\theta_1 & \\sin\\theta_2 & \\dots & \\sin\\theta_n \\end{bmatrix}'
    },
    {
      title: '2. Close-Packed Triangular Tree Translation',
      content:
        'Closely packed tangent rows place centres $2r$ apart horizontally and $\\sqrt{3}\\,r$ apart vertically, positioning $C_1(0, 3\\sqrt{3})$ down to $C_{10}(3, 0)$ for 4 rows ($r = 1$).',
      points: [
        'Translation shifts every vertex column identically via matrix addition $A_i = A + T_i$.',
        'Sliders adjust radius $r$, row count, relative separations $(\\Delta x/r, \\Delta y/r)$, and shape type live.'
      ],
      formula: 'A_i = A + T_i, \\quad T_i = \\begin{bmatrix} t_x & t_x & \\dots & t_x \\\\ t_y & t_y & \\dots & t_y \\end{bmatrix}'
    },
    {
      title: '3. Trunk Matrix B & Horizontal Concatenation M',
      content:
        'A 5-column matrix $B$ closes a tapered trapezium trunk underneath Row 4, and block concatenation appends $B$ right after $A_1 \\dots A_k$.',
      points: [
        'Default trunk entries can be edited cell-by-cell or adjusted symmetrically with sliders.',
        'Total columns in $M$ equal $K \\cdot n + 5$, storing the entire tree in one $2 \\times N$ matrix.'
      ],
      formula: 'M = \\begin{bmatrix} A_1 & A_2 & \\dots & A_{10} & B \\end{bmatrix}, \\quad B = \\begin{bmatrix} -0.6 & 0.6 & 0.8 & -0.8 & -0.6 \\\\ -0.9 & -0.9 & -2.2 & -2.2 & -0.9 \\end{bmatrix}'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Build Base Matrix A', description: 'Select Circle, Hexagon, Triangle, Square, or Diamond and tune radius $r$ and rotation angle $\\alpha$.' },
    { step: 2, title: 'Translate Canopy Copies', description: 'Vary row count and horizontal/vertical separations to generate translated blocks $A_i = A + T_i$.' },
    { step: 3, title: 'Shape Trunk Matrix B', description: 'Adjust trunk sliders or edit any entry of the $2 \\times 5$ matrix $B$ directly.' },
    { step: 4, title: 'Inspect Concatenated M', description: 'Click blocks $A_i$ or $B$ to highlight their column ranges inside $M \\in \\mathbb{R}^{2 \\times N}$.' }
  ],
  symbols: [
    { symbol: 'A', name: 'Base Shape Matrix', meaning: 'Origin-centred $2 \\times n$ coordinate matrix parameterized by radius $r$ and angle $\\theta$.' },
    { symbol: 'T_i', name: 'Translation Matrix', meaning: 'Constant $2 \\times n$ offset matrix repeating centre $(t_x, t_y)$ across every column.' },
    { symbol: 'B', name: 'Trunk Trapezium Matrix', meaning: 'Closed $2 \\times 5$ matrix defining the four trunk corners plus closure column.' },
    { symbol: 'M', name: 'Concatenated Tree Matrix', meaning: 'Combined $2 \\times (Kn + 5)$ scene matrix $[A_1 \\; \\dots \\; A_K \\; B]$.' }
  ],
  additionalFormulas: [
    { label: 'Canopy Shape Count', formula: 'K = \\frac{\\text{rows}(\\text{rows} + 1)}{2}', desc: 'Triangular number of canopy shapes across the tree ($4$ rows give $K = 10$).' },
    { label: 'Row Vertical Offset', formula: 'y_{\\text{row}} = (\\text{rows} - \\text{row}) \\cdot v_{\\text{rel}} \\cdot r', desc: 'Vertical centre position above the bottom canopy row ($v_{\\text{rel}} = \\sqrt{3}$ for close packing).' }
  ],
  workedExample: {
    title: 'Default 4-Row Circle Christmas Tree (r = 1)',
    input: 'Close-packed 4-row circle tree ($r = 1$, $h_{\\text{rel}} = 2$, $v_{\\text{rel}} = \\sqrt{3}$, $n = 32$):',
    matrixDisplay: [
      [-0.6, 0.6, 0.8, -0.8, -0.6],
      [-0.9, -0.9, -2.2, -2.2, -0.9]
    ],
    calculation:
      'Row 1 centre: C1 = (0, 3*sqrt(3)) ~ (0, 5.196)\n' +
      'Row 4 centres: C7(-3, 0), C8(-1, 0), C9(1, 0), C10(3, 0)\n' +
      'Concatenation size: 10 * 32 + 5 = 325 columns in M',
    output: 'Every canopy ornament and the tapered trunk reside cleanly inside one $2 \\times 325$ matrix $M$.'
  },
  observations: [
    'Setting horizontal separation to $2r$ and vertical separation to $\\sqrt{3}\\,r$ makes circular ornaments kiss tangentially along $60^\\circ$ equilateral triangles.',
    'Swapping Circle for Hexagon, Triangle, Square, or Diamond reuses the exact translation matrix pipeline $A_i = A + T_i$.'
  ],
  applications: [
    { name: '2D Vector Scene Buffers', desc: 'Packs independent geometric primitives into contiguous vertex arrays for GPU rendering.' },
    { name: 'Parametric Lattice Design', desc: 'Builds ornamental patterns, tiling, and foliage programmatically using triangular coordinates.' }
  ],
  keyTakeaways: [
    'Translations in homogeneous or explicit Cartesian matrix form compose naturally with block matrix concatenation.',
    'Modular primitives A_i and B separate individual shape geometry from global arrangement.'
  ]
};

export const LOGO_LENS_DOCUMENTATION = {
  title: 'Art 11 — LOGO Lens: Mathematics of Typography & Logo Design',
  oneLiner: 'Represent letters A to Z and bold block fonts as 2 x n matrices, transform typography linearly, test commutativity, and craft reflected letter logos.',
  formula: 'M_{\\text{logo}} = \\begin{bmatrix} L_1 & M_y L_1 \\end{bmatrix}, \\quad X\' = R(\\theta)\\,H\\,M\\,S\\,X',
  whatIsThis:
    'LOGO Lens connects linear algebra directly to graphic identity and typography: starting from coordinate + connectivity representations of all 26 letters and variable-thickness bold letters, advancing to $2 \\times 2$ scaling, rotation, reflection, and shear compositions, and ending with reflected letter-based logo marks.',
  whyNeedIt:
    'Vector font formats and logo suites store glyphs as coordinate matrices paired with stroke topology so italicization, bolding, mirroring, and emblem spacing reduce cleanly to matrix operations.',
  subsections: [
    {
      title: '1. Matrix Typography & Bold Parameterization',
      content:
        'A letter like $A$ encodes vertex coordinates in a $2 \\times 5$ matrix plus stroke connectivity lists, curved glyphs like $O$ sample parametric ellipses, and bold letters like $E$ build closed polygons parameterized by thickness $t$.',
      points: [
        'Straight-line alphabet subset: A, E, F, H, I, K, L, M, N, T, V, W, X, Y, Z.',
        'Curved parametric subset: B, C, D, G, J, O, P, Q, R, S, U.'
      ],
      formula: 'A = \\begin{bmatrix} 1 & 3 & 5 & 2 & 4 \\\\ 1 & 5 & 1 & 3 & 3 \\end{bmatrix}, \\quad x = a\\cos\\theta,\\; y = b\\sin\\theta'
    },
    {
      title: '2. Transform Composition & Commutativity',
      content:
        'Applying $S$, $R(\\theta)$, $M_x/M_y/M_{y=x}$, and shear $H$ reshapes glyphs cleanly while revealing when matrix multiplication fails to commute ($S R \\ne R S$ for anisotropic scaling).',
      points: [
        'Area stays preserved whenever $|\\det(T)| = 1$ (rotations, reflections, and shears).',
        'Shape (congruence) stays preserved only for orthogonal isometries ($T^T T = I$).'
      ],
      formula: 'S R(\\theta) \\neq R(\\theta) S \\quad (s_x \\neq s_y), \\qquad |\\det(T)| = 1 \\implies \\text{Area Preserved}'
    },
    {
      title: '3. Reflected, Shadowed & Monogram Logos (Module 3)',
      content:
        'Combining offset mirrors ($M_y A + t\\mathbf{1}^T$), rotational repetition $A_k = R(2\\pi k/n)A$, perspective shadows $H S A + t\\mathbf{1}^T$, 3D extrusions, and monograms like Chanel $C$ or tilted $E$ produces complete brand marks.',
      points: [
        'Origin-centred letters A, H, M, T, U, V, W, X, Y stay invariant under $M_y$.',
        'Concatenation $L = [A_1 \\mid A_2]$ preserves independent stroke geometry for both glyphs.'
      ],
      formula: 'A_2 = M_y A + t\\mathbf{1}^T, \\qquad A_{\\text{shadow}} = H S A + t\\mathbf{1}^T'
    },
    {
      title: '4. Numeric Logos, Symbols & Negative Space (Modules 4–8)',
      content:
        'Digits 0–9 uncover geometric symmetries ($R(180^\\circ)N_6 = N_9$, $M_y N_2 = N_5$, $S_x R(90^\\circ)N_8 \\to \\infty$), F1-inspired letter-number shear pairs ($H_x F, H_x N_1$), binary negative space subtraction ($M_A - M_{\\text{heart}}$), and 5-ring Olympic circle concatenation.',
      points: [
        '8 symbol primitives (Circle through Star) power scaled progression and rotational symmetry emblems.',
        'Custom 3-panel Studio lets learners compose up to 3 layered transforms into $M_{\\text{studio}}$.'
      ],
      formula: 'M_{\\text{neg}} = M_A - M_{\\text{heart}}, \\qquad M_{\\text{Olympic}} = \\begin{bmatrix} C_1 & C_2 & C_3 & C_4 & C_5 \\end{bmatrix}'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Encode A to Z & Bold E', description: 'Inspect coordinate matrices, connectivity strokes, draggable custom fonts, and variable-thickness bold letters.' },
    { step: 2, title: 'Apply 2 x 2 Transforms', description: 'Scale, rotate over $0^\\circ\\text{--}360^\\circ$, reflect across axes, and shear into italic styles.' },
    { step: 3, title: 'Test Order & Invariants', description: 'Compare transform order pairs visually and verify determinant area and orthogonality rules.' },
    { step: 4, title: 'Generate Reflected Logos', description: 'Mirror letters horizontally, vertically, or in 4-way quad symmetry while adjusting emblem spacing $d$.' }
  ],
  symbols: [
    { symbol: 'A', name: 'Glyph Coordinate Matrix', meaning: 'A $2 \\times n$ vertex matrix storing $x, y$ coordinates joined by explicit stroke lists.' },
    { symbol: 't', name: 'Bold Stroke Thickness', meaning: 'Parameter controlling arm width inside the closed 12-vertex bold polygon $E$.' },
    { symbol: 'M_y', name: 'Vertical Axis Reflection', meaning: 'Reflection matrix $[[-1, 0], [0, 1]]$ leaving centred symmetric glyphs unchanged and creating left-right logos.' }
  ],
  additionalFormulas: [
    { label: 'Anisotropic Scaling', formula: 'S = \\begin{bmatrix} s_x & 0 \\\\ 0 & s_y \\end{bmatrix}', desc: 'Independent horizontal and vertical scaling multipliers.' },
    { label: 'Italic Slant Shear', formula: 'H = \\begin{bmatrix} 1 & h_x \\\\ h_y & 1 \\end{bmatrix}', desc: 'Tilts vertical strokes proportionally to height without changing area ($\\det H = 1 - h_x h_y$).' }
  ],
  workedExample: {
    title: 'Coordinate Matrix for Letter A and Thick Bold E',
    input: 'Compare straight-line stroke letter $A$ and 12-vertex closed bold block letter $E$ ($H=7, W=5, t=1, L_m=4$):',
    matrixDisplay: [
      [1, 3, 5, 2, 4],
      [1, 5, 1, 3, 3]
    ],
    calculation:
      'Letter A strokes: [P1 -> P2 -> P3] (outer chevron) and [P4 -> P5] (horizontal bar)\n' +
      'Centred A under M_y: [-2, 0, 2, -1, 1] maps to [2, 0, -2, 1, -1] (identical shape)\n' +
      'Bold E boundary: 12 vertices forming closed thickness-1 outline',
    output: 'Changing coordinate columns or multiplying by $R(\\theta) S$ restyles or italicizes the glyph immediately.'
  },
  observations: [
    'Orthogonal transforms ($R(\\theta)$ and reflections) keep angles and segment lengths exact, while shear preserves area despite tilting angles.',
    'Centred glyphs in $\\{A, H, M, T, U, V, W, X, Y\\}$ map onto themselves under $M_y$, whereas asymmetric glyphs such as $R$ and $K$ create rich monogram emblems.'
  ],
  applications: [
    { name: 'Outline Vector Font Engines', desc: 'TrueType and OpenType fonts encode glyphs as ordered vertices plus contours transformed via $2 \\times 2$ oblique/italic matrices.' },
    { name: 'Symmetric Brand & Monogram Design', desc: 'Mirror transforms across vertical and horizontal axes guarantee geometric balance in logomarks.' }
  ],
  keyTakeaways: [
    'Separating geometry ($2 \\times n$ matrix) from topology (stroke connectivity) makes arbitrary typography programmable.',
    'Transform order matters whenever operations combine anisotropic scaling, shearing, and rotation.'
  ]
};

export const LOGO_STUDIO_DOCUMENTATION = {
  title: 'Art 12 — LOGO Lens II: Monograms, Numbers, Symbols & Custom Studio',
  oneLiner: 'Compose translated mirrors, shadows, monogram arcs, digits 0 to 9, geometric symbols, negative space subtraction, Olympic rings, and layered custom logos.',
  formula: 'M_{\\text{neg}} = M_A - M_{\\text{heart}}, \\quad M_{\\text{Olympic}} = \\begin{bmatrix} C_1 & C_2 & C_3 & C_4 & C_5 \\end{bmatrix}',
  whatIsThis:
    'LOGO Lens II extends matrix typography into complete brand mark engineering: translated mirror copies ($A_2 = M_y A + t\\mathbf{1}^T$), rotational repetition, drop/perspective/3D shadows ($HSA + t\\mathbf{1}^T$), Chanel-inspired $C$ and tilted-$E$ monograms, digits $0\\text{--}9$ ($N_7$, $6 \\leftrightarrow 9$, $8 \\to \\infty$, $2 \\leftrightarrow 5$, $F1$), 8 symbol primitives, binary negative space masks, Olympic 5-ring concatenation, and a 3-panel custom logo studio.',
  whyNeedIt:
    'Real logos combine multiple affine transforms, Boolean negative space masks, and horizontal block concatenation across typography and geometry.',
  subsections: [
    {
      title: '1. Shadows, Rotational Repetition & Monograms',
      content:
        'Matrix offsets generate drop shadows ($A + t\\mathbf{1}^T$), perspective shadows ($HSA + t\\mathbf{1}^T$), 3D extrusions, and stylized monograms combining circular arcs ($45^\\circ \\le \\theta \\le 315^\\circ$) or tilted-sheared letters.',
      points: [
        'Rotation repetition preserves $n$ copies spaced by $2\\pi k / n$.',
        'Dual-letter monograms concatenate $L = [A\' \\mid V\']$ with independent transform pipelines.'
      ],
      formula: 'A_2 = M_y A + t\\mathbf{1}^T, \\quad A_{\\text{shadow}} = H S A + t\\mathbf{1}^T'
    },
    {
      title: '2. Numbers 0 to 9 & F1 Alphanumeric Shear',
      content:
        'Geometric digit matrices uncover $R(180^\\circ) N_6 = N_9$, vertical mirror $M_y N_2 = N_5$, and $S_x R(90^\\circ) N_8 \\to \\infty$, while horizontal shear $H_x$ builds F1-inspired letter-number logos.',
      points: [
        'Digit $7$ uses the exact 3-column matrix $N_7 = [[1,4,1],[5,5,0]]$.',
        'Combine any two digits (such as $2$ and $5$) or letter-number pair with shared or dual colors.'
      ],
      formula: 'H_x = \\begin{bmatrix} 1 & k \\\\ 0 & 1 \\end{bmatrix}, \\quad F\' = H_x F, \\; N_1\' = H_x N_1'
    },
    {
      title: '3. Negative Space, Olympic Rings & 3-Panel Studio',
      content:
        'Binary matrix subtraction cuts hidden hearts out of thick letters ($M_A - M_{\\text{heart}}$), 5 circle translations reconstruct the Olympic logo, and the 3-panel Studio layers letters, digits, and shapes freely.',
      points: [
        'Olympic rings concatenate 5 translated copies of circle matrix $C(r)$ into $M = [C_1 \\mid \\dots \\mid C_5]$.',
        'Studio supports Letter-Based, Monogram, Geometrical, Symbol-Based, and Letters + Symbols presets.'
      ],
      formula: 'M_{\\text{neg}} = M_A - M_{\\text{mask}}, \\quad C_i = C + T_i'
    }
  ],
  howItWorks: [
    { step: 1, title: 'Craft Letter Monograms & Shadows', description: 'Explore translated reflections, radial copies, perspective shadows, Chanel $C$, tilted $E$, and dual $A+V$.' },
    { step: 2, title: 'Transform Numbers 0 to 9', description: 'Discover $6 \\to 9$, $8 \\to \\infty$, $2 \\to 5$ symmetries and assemble $25$ or sheared $F1$ logos.' },
    { step: 3, title: 'Build Symbol & Negative Space Marks', description: 'Generate scaled/rotated symbol logos and subtract binary heart masks from thick letter $A$.' },
    { step: 4, title: 'Decode Olympic Rings & Design', description: 'Inspect the 5 Olympic ring translations and compose multi-layer emblems in the 3-panel studio.' }
  ],
  symbols: [
    { symbol: 'T = t\\mathbf{1}^T', name: 'Rank-1 Translation Block', meaning: 'Repeats shift vector $t = [t_x, t_y]^T$ across all $n$ columns of a glyph matrix.' },
    { symbol: 'N_7', name: 'Digit 7 Coordinate Matrix', meaning: 'Three-column coordinate matrix $[[1, 4, 1], [5, 5, 0]]$ representing numeral $7$.' },
    { symbol: 'M_A - M_{\\text{heart}}', name: 'Negative Space Subtraction', meaning: 'Element-wise binary subtraction punching a heart silhouette out of thick letter $A$.' }
  ],
  additionalFormulas: [
    { label: 'Uniform Row Repetition', formula: 'A_k = R\\!\\left(\\frac{2\\pi k}{n}\\right) A', desc: 'Produces $n$-fold rotational brand emblems.' },
    { label: 'Scaled Symbol Sequence', formula: 'A_k = S_k A + t_k\\mathbf{1}^T', desc: 'Progressive scaling and linear spacing for circle, bar, and peak motifs.' }
  ],
  workedExample: {
    title: 'Olympic 5-Ring Concatenation and Digit 6 Symmetry',
    input: 'Combine 5 circle matrices $C_i = C + T_i$ or rotate $N_6$ around $(2.5, 2.5)$ by $180^\\circ$:',
    matrixDisplay: [
      [1, 4, 1],
      [5, 5, 0]
    ],
    calculation:
      'Rotating N_6 by 180 deg maps every vertex cleanly onto geometric digit N_9\n' +
      'Reflecting N_2 vertically across x = 2.5 yields geometric digit N_5\n' +
      'Olympic concatenation across 36 samples per ring holds 5 * 36 = 180 columns',
    output: 'Both typographic and iconic brand marks reduce cleanly to composed linear algebra matrices.'
  },
  observations: [
    'Subtracting binary matrices turns hidden counters such as hearts inside bold letters into exact algebraic operations.',
    'Horizontal shearing with $H_x$ immediately unifies letter-number combinations such as $F$ and $1$ into kinetic wordmarks.'
  ],
  applications: [
    { name: 'Brand Identity Prototyping', desc: 'Explores mirror symmetry, radial badges, negative space, and kinetic slant mathematically before vector refinement.' },
    { name: 'Mask-Based Icon Rendering', desc: 'Subtracts foreground cutout bitmaps from base silhouettes via pixel matrix arithmetic.' }
  ],
  keyTakeaways: [
    'Complex logos emerge cleanly by composing small libraries of primitives through translation, rotation, shear, and binary masking.',
    'Concatenation retains independent visual identity for every component glyph or ring.'
  ]
};

export const ART_DOCUMENTATION = {
  'basic-shapes': BASIC_SHAPES_DOCUMENTATION,
  'shape-addition': SHAPE_ADDITION_DOCUMENTATION,
  'pattern-transforms': PATTERN_TRANSFORMS_DOCUMENTATION,
  'fractal-art': FRACTAL_ART_DOCUMENTATION,
  'fractal-tree': FRACTAL_TREE_DOCUMENTATION,
  'koch-snowflake': KOCH_SNOWFLAKE_DOCUMENTATION,
  'sierpinski-triangle': SIERPINSKI_TRIANGLE_DOCUMENTATION,
  'pythagoras-tree': PYTHAGORAS_TREE_DOCUMENTATION,
  'custom-shape': CUSTOM_SHAPE_DOCUMENTATION,
  'custom-fractal': CUSTOM_FRACTAL_DOCUMENTATION,
  'christmas-tree': CHRISTMAS_TREE_DOCUMENTATION,
  'logo-lens': LOGO_LENS_DOCUMENTATION,
  'logo-studio': LOGO_STUDIO_DOCUMENTATION
};
