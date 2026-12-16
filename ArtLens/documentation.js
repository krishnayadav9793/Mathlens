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
    'Every 2D drawing is encoded as an ordered 2 × N matrix A whose rows store x- and y-coordinates in [-5, 5] and whose columns [xᵢ, yᵢ]ᵀ correspond directly to vertices plotted on the SVG Cartesian plane. Starting with N = 1 gives a point; adding columns constructs line segments, open paths, polygons, spirals, flower petals, and concentric rings.',
  whyNeedIt:
    'Translating geometric shapes into numerical 2 × N matrices bridges visual intuition and linear algebra: editing column i moves a single vertex, shifting every column by [cx, cy]ᵀ translates the whole figure, and multiplying A on the left by 2 × 2 matrices powers rotations, reflections, and fractals in Modules 3 and 4.',
  subsections: [
    {
      title: 'From Point (2 × 1) and Line (2 × 2) to Custom Matrix A',
      content:
        'In Point mode, selecting (0, 0) populates a 2 × 1 column vector A = [[0], [0]]. Switching to Line mode (or pressing Add Point (1, 1) → Make Line) appends a second column at (1, 1), producing A = [[0, 1], [0, 1]] connected by a straight segment. In Custom mode (1–24 points), clicking the grid or using Add Point appends columns; Connect draws ordered segments P₁ → P₂ → … → Pₙ and Close Loop adds Pₙ → P₁.',
      formula:
        'A_{\\text{point}} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}, \\quad A_{\\text{line}} = \\begin{bmatrix} 0 & 1 \\\\ 0 & 1 \\end{bmatrix}'
    },
    {
      title: 'Regular Polygons, Stars & Concentric Circles',
      content:
        'Polygons sample N ∈ [3, 24] vertices evenly spaced at θᵢ = π/2 + 2πi/N around center (cx, cy) with radius R ∈ [1, 4.5] (enabling Star mode alternates outer R and inner 0.45R across 2N vertices). Concentric Circles sample m ∈ [2, 5] rings of N ∈ [4, 48] points at radii rⱼ = 1.0 + j·Δr (Δr ∈ [0.6, 1.4]), closing each ring cleanly on a self-scaling Cartesian plane.',
      formula:
        '\\mathbf{p}_i = \\begin{bmatrix} c_x + r\\cos(\\theta_i) \\\\ c_y + r\\sin(\\theta_i) \\end{bmatrix}, \\quad \\theta_i = \\frac{\\pi}{2} + \\frac{2\\pi i}{N}'
    },
    {
      title: 'Spirals & Flower Petals (Parametric Matrices)',
      content:
        'Archimedean Spiral varies r(t) linearly from 0 to R ∈ [1.5, 5] across turns ∈ [1, 5] and N ∈ [6, 80] points (r(θ) = aθ). Flower Petal samples N ∈ [12, 120] points using k ∈ {1, 3, 4, 5, 6, 8} petals: 1 petal traces r = R cos(2θ) upright, odd 3/5 trace r = R cos(kθ) over [0, π], 4/8 use cos(2θ)/cos(4θ) over [0, 2π], and 6 petals use r = R|sin(3θ)|.',
      formula:
        'r_{\\text{spiral}}(\\theta) = a\\theta, \\quad r_{\\text{petal}}(\\theta) = R\\cos(k\\theta)'
    },
    {
      title: 'Implementation & Interactive Controls',
      content:
        'Coordinate inputs update React state through snapSliderValue (step 0.5 on X/Y ∈ [-5, 5], or pointer dragging on points/center anchor inside CoordinateArtBoard.jsx). pointsToMatrix builds row 0 (xᵢ) and row 1 (yᵢ), updating both the KaTeX formula box and interactive p₁…p₁₀ table live; the Grid, Vectors (origin-to-vertex arrows), Labels, Connect, and Reset controls toggle SVG overlays cleanly.',
      formula: 'A = \\text{pointsToMatrix}(P) \\in \\mathbb{R}^{2 \\times N}'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Select Shape Mode',
      description: 'Choose Point, Line, Custom, Polygons, Spiral, Flower Petal, or Concentric Circles in the mode strip.'
    },
    {
      step: 2,
      title: 'Adjust X, Y, and Count N',
      description: 'Move X/Y sliders ([-5, 5], step 0.5) or drag SVG handles to edit active point Pᵢ or translate center (cx, cy).'
    },
    {
      step: 3,
      title: 'Tune Shape Parameters',
      description: 'Vary N, Polygon Radius & Star toggle, Spiral Turns & Outer Radius, Petal Count & Length, or Rings & Spacing Δr.'
    },
    {
      step: 4,
      title: 'Verify Matrix Columns Live',
      description: 'Click any column pᵢ in the Coordinate Matrix table or SVG point to inspect its exact column [xᵢ, yᵢ]ᵀ.'
    }
  ],
  symbols: [
    { symbol: 'A', name: 'Coordinate Matrix', meaning: '2 × N matrix with x-coordinates on row 1 and y-coordinates on row 2.' },
    { symbol: 'N', name: 'Point / Column Count', meaning: 'Number of sampled points defining the path or polygon resolution.' },
    { symbol: '(c_x, c_y)', name: 'Shape Center Vector', meaning: 'Translation offset added uniformly to every sampled column vector.' },
    { symbol: '\\Delta r', name: 'Ring Step Radius', meaning: 'Radial spacing between successive concentric circles (rⱼ = 1.0 + j·Δr).' }
  ],
  workedExample: {
    title: 'Point (0,0) → Line (1,1) → Right Triangle Vertex Matrix',
    input: 'Start at P₁ = (0, 0), append P₂ = (1, 1), then append P₃ = (1, 0):',
    matrixDisplay: [
      [0, 1, 1],
      [0, 1, 0]
    ],
    calculation:
      'N = 1 (Point):  A = [[0], [0]] ∈ R^{2×1}  → single vertex dot\n' +
      'N = 2 (Line):   A = [[0, 1], [0, 1]] ∈ R^{2×2} → connects (0,0) to (1,1)\n' +
      'N = 3 (Closed): A = [[0, 1, 1], [0, 1, 0]] ∈ R^{2×3} → closed right triangle',
    output: 'Each column appended widens A by 1 column and extends the SVG path P₁ → P₂ → … → Pₙ.'
  },
  observations: [
    'With N = 1 column, Connect draws no segment because a line requires at least two endpoints.',
    'Low point counts (e.g., N = 6 on Spiral or N = 4 on Concentric Circles) visibly reveal straight piecewise-linear chords.',
    'Translating center (cx, cy) adds [cx, cy]ᵀ to every matrix column without distorting edge lengths or angles.',
    'When parametric shapes exceed [-6, 6] (e.g., 5 concentric rings at Δr = 1.4, r = 6.6), the board expands its grid bounds automatically.'
  ],
  applications: [
    { name: 'Vector Graphics (SVG / CAD)', desc: 'Encodes paths, splines, and parametric outlines as ordered 2 × N coordinate arrays.' },
    { name: '2D Game Geometry & Hitboxes', desc: 'Stores polygon colliders and sprites as column-vector arrays ready for matrix transforms.' },
    { name: 'Generative Parametric Art', desc: 'Synthesizes spirals, rose curves, and nested rings directly from polar-to-Cartesian sampling.' }
  ],
  keyTakeaways: [
    'Any 2D polyline or curve is stored numerically as a 2 × N coordinate matrix A.',
    'Matrix width N controls both topology (point → segment → polygon) and sampling smoothness.',
    'Every slider or SVG drag directly mutates the column vectors displayed in A and re-renders the SVG path.'
  ]
};

export const SHAPE_ADDITION_DOCUMENTATION = {
  code: 'Art 02',
  title: 'Module 2: Create Basic Geometric Shapes Using Addition',
  category: 'ArtLens • Matrix & Vector Addition',
  oneLiner:
    'Combine shapes on a common pixel grid via matrix addition (R = A + B = B + A), trace epitrochoids via coordinate vector addition r(t) = a·r₁(t) + b·r₂(t), and translate shapes via A′ = A + T.',
  formula:
    "R = \\sum_{k=1}^{m} M_k, \\quad \\mathbf{r}(t) = a\\begin{pmatrix} R\\cos t \\\\ R\\sin t \\end{pmatrix} + b\\begin{pmatrix} r\\cos(nt) \\\\ r\\sin(nt) \\end{pmatrix}, \\quad A' = A + T",
  formulaDisplay: "R = A + B = B + A,   r(t) = a·r₁(t) + b·r₂(t),   A′ = A + T",
  whatIsThis:
    'Module 2 teaches three complementary ways addition creates geometry and motion: Step 1 rasterizes multiple shapes onto a shared G × G binary pixel matrix so matrix sum R = M₁ + M₂ + … highlights overlapping pixels (R ≥ 2); Step 2 sums two rotating coordinate vectors tip-to-tail (with weights a, b) to draw looping curves; Step 3 translates every vertex rigidly via matrix addition A′ = A + T.',
  whyNeedIt:
    'Matrix addition and linear combinations sit at the heart of computer graphics, layered compositing, harmonic motion, and rigid translation. Visual proofs such as swapping A + B into B + A, combining petals into a Flower or Fish motif, and adding a repeated offset column T make algebraic laws immediately observable.',
  subsections: [
    {
      title: 'Step 1: Superposition on a Common Pixel Grid (A + B = B + A)',
      content:
        'Each visible shape k (up to 10 shapes across Circle, Triangle, Square, Ellipse, Petal, Polygon, and Small Circle) is rasterized over [-6, 6]² onto an 11 × 11, 15 × 15, or 19 × 19 binary matrix Mₖ using distance-to-outline <= 0.50·cellStep (or point-in-polygon when Filled). Element-wise summation gives R = ∑ Mₖ where entries ≥ 2 trigger the custom Overlap Colour. Because integer addition commutes cell-by-cell, Swap A ⇄ B leaves R unchanged.',
      formula: 'R_{i,j} = (A + B)_{i,j} = A_{i,j} + B_{i,j} = (B + A)_{i,j}'
    },
    {
      title: 'Step 2: Coordinate Vector Addition r(t) = a·r₁(t) + b·r₂(t)',
      content:
        'Two circular trajectories r₁(t) = [R cos t, R sin t]ᵀ (R ∈ [0.5, 5]) and r₂(t) = [r cos nt, r sin nt]ᵀ (r ∈ [0.2, 3.5], frequency n ∈ [-8, 12]) are weighted by scalars a, b ∈ [-2, 2] and summed across t ∈ [0, 2π]. At n = 5, a = b = 1, the second circle completes 5 revolutions per turn of the first, tracing 4 inner loops bounded by dotted reference circles of radii |aR| and |br|.',
      formula:
        'x(t) = aR\\cos t + br\\cos(nt), \\quad y(t) = aR\\sin t + br\\sin(nt)'
    },
    {
      title: 'Step 3: Rigid Translation via Matrix Addition (A′ = A + T)',
      content:
        'Starting from Triangle [[0, 2, 1], [0, 0, 2]] (or Square, Pentagon, House Motif), x- and y-displacement sliders tₓ, tᵧ ∈ [-4.5, 4.5] build translation vector t = [tₓ, tᵧ]ᵀ. Repeating t across all N columns creates T ∈ ℝ²ˣᴺ so A′ = A + T shifts every vertex identically by [tₓ, tᵧ]ᵀ while preserving edge lengths and angles, displayed dynamically on a self-fitting plane.',
      formula: "A' = A + T, \\quad T = \\begin{bmatrix} t_x & \\cdots & t_x \\\\ t_y & \\cdots & t_y \\end{bmatrix}"
    },
    {
      title: 'Interactive Controls & Matrix Inspector',
      content:
        'Step 1 provides Circle + Triangle, Flower Motif (circle + 6 petals), Fish Motif (ellipse + triangle + dot), and Geometric Mandala presets, Hybrid / Pixel Grid / Smooth Art views, live cell hover inspector, and side-by-side A + B vs B + A proof cards. Step 2 provides continuous Animation and t-scrubber, Dotted Circles, Vectors, Epicycle toggles, and a sampled matrix table.',
      formula: 'T = \\mathbf{t}\\mathbf{1}^T \\in \\mathbb{R}^{2 \\times N}'
    },
    {
      title: 'Step 3: Reposition Shapes Using Translation Matrices',
      content:
        'Translating a shape with N vertices by displacement vector t = [tₓ, tᵧ]ᵀ requires constructing a 2 × N translation matrix T whose columns all equal t, then adding A′ = A + T.',
      formula:
        "A' = A + T = \\begin{bmatrix} 0 & 2 & 1 \\\\ 0 & 0 & 2 \\end{bmatrix} + \\begin{bmatrix} 3 & 3 & 3 \\\\ 1 & 1 & 1 \\end{bmatrix} = \\begin{bmatrix} 3 & 5 & 4 \\\\ 1 & 1 & 3 \\end{bmatrix}"
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Superpose & Inspect Pixel Grids',
      description: 'Select presets or add up to 10 shapes, tune X/Y/Size/Angle/Colours, hover cells, and toggle A + B = B + A.'
    },
    {
      step: 2,
      title: 'Add Circular Coordinate Vectors',
      description: 'Adjust R, r, frequency n, and weights a, b (or animate t) to watch r₁ + r₂ trace looping epitrochoids.'
    },
    {
      step: 3,
      title: 'Translate Shape Matrices (A′ = A + T)',
      description: 'Pick Triangle [[0,2,1],[0,0,2]] and slide tₓ, tᵧ (default [3, 1]ᵀ) to verify uniform vertex displacement.'
    },
    {
      step: 4,
      title: 'Compare Algebraic & Visual Output',
      description: 'Confirm entry-wise matrix entries match pixel cells, vector tips, and shifted polygon vertices in real time.'
    }
  ],
  symbols: [
    { symbol: 'M_k', name: 'Binary Shape Grid Matrix', meaning: 'G × G matrix with 1 on occupied cells of shape k and 0 elsewhere.' },
    { symbol: 'R', name: 'Resultant Superposition Matrix', meaning: 'Element-wise sum ∑ Mₖ; cells ≥ 2 highlight multi-shape overlaps.' },
    { symbol: '\\mathbf{r}_1(t), \\mathbf{r}_2(t)', name: 'Parametric Circle Vectors', meaning: 'Circular trajectories with radii R, r and angular frequencies 1, n.' },
    { symbol: 'a, b', name: 'Combination Weights', meaning: 'Scalar weights in [-2, 2] forming linear combination a·r₁(t) + b·r₂(t).' },
    { symbol: 'T', name: 'Translation Matrix', meaning: '2 × N matrix with identical column t = [tₓ, tᵧ]ᵀ added to coordinate matrix A.' }
  ],
  workedExample: {
    title: 'Step 1 (A+B), Step 2 (t=0 Sum), and Step 3 PDF Translation (A′ = A + T)',
    input: 'PDF Step 3 Triangle A = [[0, 2, 1], [0, 0, 2]] translated by t = [3, 1]ᵀ (plus Step 2 with R = 2.6, r = 1.4, a = b = 1 at t = 0):',
    matrixDisplay: [
      [3, 5, 4],
      [1, 1, 3]
    ],
    calculation:
      'Step 1 (Overlap): A[r,c] = 1 and B[r,c] = 1  =>  (A + B)[r,c] = (B + A)[r,c] = 2\n' +
      'Step 2 (t = 0): r₁(0) = [2.6, 0]ᵀ, r₂(0) = [1.4, 0]ᵀ  =>  r(0) = [4.0, 0]ᵀ\n' +
      'Step 3 (Shift): A′ = [[0,2,1],[0,0,2]] + [[3,3,3],[1,1,1]] = [[3, 5, 4], [1, 1, 3]]',
    output: 'Each vertex shifts rigidly by (+3, +1), forming translated vertices P′₁(3, 1), P′₂(5, 1), P′₃(4, 3).'
  },
  observations: [
    'In Step 1, swapping A and B swaps layer labels cleanly while leaving Resultant Matrix R 100% identical.',
    'Switching a shape between Outline Only and Filled Region immediately changes its interior binary grid entries between 0 and 1.',
    'In Step 2, frequency n produces |n − 1| loops when n > 0 or |n| + 1 outer cusps when n < 0.',
    'In Step 3, displacement arrows Pᵢ → P′ᵢ remain parallel and equal to [tₓ, tᵧ]ᵀ across every vertex.'
  ],
  applications: [
    { name: '2D Compositing & Collision Grids', desc: 'Detects shape overlap multipliers cleanly by summing binary occupancy rasters.' },
    { name: 'Epitrochoid & Harmonic Synthesis', desc: 'Builds gear curves and periodic signals from weighted rotating vectors.' },
    { name: 'Rigid Camera & Sprite Translation', desc: 'Repositions entire vertex buffers identically via uniform column offset addition.' }
  ],
  keyTakeaways: [
    'Shape superposition is element-wise matrix addition R = A + B = B + A on a common pixel grid.',
    'Weighted parametric curves r(t) = a·r₁(t) + b·r₂(t) visualize vector linear combinations in ℝ².',
    'Rigid translation shifts every column of A uniformly by t = [tₓ, tᵧ]ᵀ via A′ = A + T.'
  ]
};

export const PATTERN_TRANSFORMS_DOCUMENTATION = {
  code: 'Art 03',
  title: 'Module 3: From Simple Shapes to Artistic Patterns',
  category: 'ArtLens • Matrix Transformations & Symmetry',
  oneLiner:
    'Build mandala rosettes via cumulative rotation Aₖ = R(kθ)A, symmetric motifs via single & successive reflections (M² = I), and self-similar spirals via nested scaling Aₖ = [R(θ)S]ᵏA.',
  formula:
    "R(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\quad M(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}, \\quad A_k = [R(\\theta)S]^k A",
  formulaDisplay: "Aₖ = R(kθ)A,   A′ = MA (M² = I),   Aₖ = [R(θ)S]ᵏA",
  whatIsThis:
    'Rather than discarding the original shape after one linear transformation, merging every transformed copy with the original coordinate matrix A turns simple primitives—ellipses, circles, triangles, petals, squares, and stars—into intricate artistic mandalas, symmetric mirror doodles, and logarithmic spirals on a self-fitting symmetric coordinate grid.',
  whyNeedIt:
    'Visualizing merged matrix families builds deep intuition for orthogonal rotation periodicity (360°/θ), determinant magnitude (|det| = 1 preserving area for R and M), reflection involutions (M² = I), reflection composition (MᵧMₓ = −I), and geometric contraction/expansion under matrix powers [R(θ)S]ᵏ.',
  subsections: [
    {
      title: 'Step 1: Cumulative Rotation Patterns Aₖ = R(kθ)A',
      content:
        'Choosing a base shape A (Ellipse, Circle, Triangle, Petal, Square, Star), angle θ ∈ [5°, 180°], copy count K ∈ [1, 36], size ∈ [1.2, 4.8], ellipse width ratio ∈ [0.15, 0.85], and offsets ∈ [-3, 3] computes Aₖ = R(kθ)A for k = 0…K−1 and merges all copies. With PDF defaults (Ellipse, θ = 30°, K = 12), 360°/30° = 12 copies complete a full rotational mandala.',
      formula: 'A_k = R(k\\theta)A, \\quad \\det R(\\theta) = +1'
    },
    {
      title: 'Step 2: Single & Successive Reflections (M² = I)',
      content:
        'Applies M₁ (across x-axis Mₓ, y-axis Mᵧ, or inclined line M(θ₁) for θ₁ ∈ [0°, 180°]) to an asymmetric leaf/petal or polygon motif, optionally reflects the entire composite pattern across a second axis M₂, and can compose up to 6× rotation doodles. Toggling Verify M₁² = I overlays M₁(M₁A) atop A to confirm M₁² = I and |det(M₁)| = 1 (area invariant).',
      formula: 'M^2 = I, \\quad M_y M_x = -I = R(180^\\circ)'
    },
    {
      title: 'Step 3: Nested Scaling & Spiral Iteration Aₖ = [R(θ)S]ᵏA',
      content:
        'Multiplies A by powers of scaling S = diag(sₓ, sᵧ) (s ∈ [0.45, 1.10]) and optional rotation R(θ) (θ ∈ [-45°, 45°]) over iterations K ∈ [1, 24] with Uniform s or Independent sₓ ≠ sᵧ toggles. Default PDF values (Square, size = 4.6, s = 0.77, θ = 12°, K = 12) generate a tightly nested spiral corridor where each square scales area by s² = 0.5929.',
      formula: 'A_k = [R(\\theta)S]^k A, \\quad S = \\begin{bmatrix} s_x & 0 \\\\ 0 & s_y \\end{bmatrix}'
    },
    {
      title: 'Dynamic Origin-Centered Grid Fitting & Interactive Controls',
      content:
        'Each Module 3 SVG plane scans all rotated, reflected, and scaled vertices via computeSymmetricPatternBound to size [-bound, +bound]² symmetrically around (0, 0) with 14% margin—preventing large offset ellipses, petal doodles, or s > 1 spirals from clipping outside the grid. Interactive chips and Step Play let learners highlight any individual Aₖ matrix.',
      formula: '\\text{bound} = \\max(3.6, 1.14 \\cdot \\max_{(x,y)} \\max(|x|,|y|))'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Step 1 — Merge Cumulative Rotations',
      description: 'Select Ellipse (default θ = 30°, 12 shapes) or other primitives, vary angle/offset, and click chips or Step Play.'
    },
    {
      step: 2,
      title: 'Step 2 — Mirror & Compose Reflections',
      description: 'Compare Stage 1 Original A, Stage 2 M₁A, and Stage 3 M₂(A ∪ M₁A), plus Verify M₁² = I and rotation doodles.'
    },
    {
      step: 3,
      title: 'Step 3 — Iterate Scaling Powers [R(θ)S]ᵏ',
      description: 'Toggle Scale + Rotate vs Scale Only and Uniform vs sₓ ≠ sᵧ to inspect nested spirals and outward s > 1 growth.'
    }
  ],
  symbols: [
    { symbol: 'R(\\theta)', name: 'Rotation Matrix', meaning: '2 × 2 orthogonal matrix with det = +1 rotating counterclockwise by θ.' },
    { symbol: 'M_x, M_y, M(\\theta)', name: 'Reflection Matrices', meaning: 'Symmetric 2 × 2 matrices with det = −1 satisfying M² = I.' },
    { symbol: 'S', name: 'Scaling Matrix', meaning: 'Diagonal matrix diag(sₓ, sᵧ) scaling area by det(S) = sₓ sᵧ.' },
    { symbol: '[R(\\theta)S]^k', name: 'k-th Nested Operator', meaning: 'Iterated matrix power applied k times to base shape matrix A.' }
  ],
  workedExample: {
    title: 'Step 3 Default Square Iteration k = 1 (size = 4.6, s = 0.77, θ = 12°)',
    input: 'Matrix T = R(12°)·diag(0.77, 0.77) applied to first vertex p₁ = [3.253, 3.253]ᵀ of Square A₀ (circumradius 4.6):',
    matrixDisplay: [
      [0.753, -0.16],
      [0.16, 0.753]
    ],
    calculation:
      'Step matrix: T = [[0.75314, -0.16008], [0.16008, 0.75314]]\n' +
      'Vertex p₁ of A₀: [4.6 cos 45°, 4.6 sin 45°]ᵀ = [3.253, 3.253]ᵀ\n' +
      'Transformed p′₁ in A₁: T · [3.253, 3.253]ᵀ = [1.929, 2.971]ᵀ (area × 0.77² ≈ 0.593)',
    output: 'Each nested copy A₁, A₂, …, A₁₁ shrinks uniformly by 0.77 and twists +12° around the origin.'
  },
  observations: [
    'In Step 1, rotating by 30° returns exactly to the original shape after 360° ÷ 30° = 12 steps; 45° returns in 8 steps.',
    'In Step 2, M² = I guarantees every point reflected twice across the same axis lands back on itself, and |det(M)| = 1 preserves area.',
    'Reflecting successively across two lines meeting at α equals a pure rotation by 2α (for perpendicular axes α = 90°, rotation = 180°, MᵧMₓ = −I).',
    'In Step 3, s < 1 shrinks inward into a converging spiral, s = 1 preserves size, and s > 1 expands outward into the auto-fitted grid.'
  ],
  applications: [
    { name: 'Mandala & Tile Symmetry Design', desc: 'Constructs cyclic (Cₙ) and dihedral (Dₙ) patterns via repeated R(θ) and M(θ) products.' },
    { name: 'Rigid-Body & CAD Reflectors', desc: 'Verifies area preservation and reflection composition rules in 2D geometric modeling.' },
    { name: 'Logarithmic Spirals & Growth', desc: 'Models discrete phyllotaxis and shell spirals as matrix powers [R(θ)S]ᵏA.' }
  ],
  keyTakeaways: [
    'Merging every transformed matrix Aₖ with A turns single 2 × 2 operators into structured visual patterns.',
    'Rotations and reflections are area-preserving isometries (|det| = 1), whereas scaling changes area by sₓ sᵧ.',
    'Successive reflections compose into rotations by twice the angle between the mirror axes.'
  ]
};

export const FRACTAL_ART_DOCUMENTATION = {
  code: 'Art 04',
  title: 'Module 4: From Simple Shapes to Fractal Art',
  category: 'ArtLens • Recursive Affine Fractals',
  oneLiner:
    'Generate binary fractal trees from vertical trunk A = [[0, 0], [0, L]] by repeating origin translation, uniform scaling, ±θ rotation, and endpoint reattachment.',
  formula:
    'A_{\\text{child}} = R(\\pm\\theta) S (A_{\\text{parent}} - T_0) + T_{\\text{end}}, \\quad \\text{Total}(k) = 2^{k+1} - 1',
  formulaDisplay: 'A₁ = R(+θ)SA + T,   A₂ = R(−θ)SA + T,   |Level k| = 2ᵏ',
  whatIsThis:
    'Starting from a single vertical trunk segment stored in a 2 × 2 matrix A = [[0, 0], [0, L]], Module 4 builds a complete binary fractal tree across four interactive steps: (1) trunk representation, (2) first branch split A₁, A₂, (3) the 4-operation affine recursion rule with toggleable Origin Shift, and (4) the full Fractal Tree Studio supporting up to 8 iterations and independent left/right parameters.',
  whyNeedIt:
    'Recursive fractal trees reveal why matrix transformation order is essential: 2 × 2 matrices S and R(±θ) always scale and rotate relative to the origin (0, 0). Translating a limb back to the origin (B = A − T₀) before applying R(±θ)S, and then translating (+ T_end) to the parent tip, guarantees seamlessly joined subtrees and exact exponential branching (2ᵏ leaves per level).',
  subsections: [
    {
      title: 'Step 1 & Step 2: Trunk Matrix A & First Split A₁, A₂',
      content:
        'A vertical trunk of length L ∈ [1.5, 5.0] from P₁ = (0, 0) to P₂ = (0, L) is encoded as A = [[0, 0], [0, L]]. Scaling by S = sI₂ (s ∈ [0.30, 0.98]), rotating counterclockwise (+θ) for Left Branch 1 and clockwise (−θ) for Right Branch 2 (θ ∈ [0°, 75°]), and adding T = [[0, 0], [L, L]] yields A₁ = R(+θ)SA + T and A₂ = R(−θ)SA + T. Note: PDF p. 7 prints a reflection matrix before computing its worked values A₁ = [[0,-1],[4,5.732]], which actually use the standard rotation matrix R(θ) = [[cos θ, −sin θ], [sin θ, cos θ]] implemented here.',
      formula: 'A_1 = R(+\\theta)SA + T, \\quad A_2 = R(-\\theta)SA + T'
    },
    {
      title: 'Step 3: 4-Operation Recursive Rule & Origin Shift',
      content:
        'Any branch A_parent whose base root is T₀ ≠ 0 undergoes four operations in computeChildBranch: (1) Translate to origin B = A_parent − T₀, (2) Scale SB = sI₂B (note: s = 0.5 scales BOTH coordinates, so SB₁ = [[0, -0.5], [0, 0.866]], correcting PDF p. 8 typo 1.732), (3) Rotate R(±θ)SB, and (4) Translate to parent tip + T_end. Toggling Origin Shift OFF skips Operation 1 and visually disconnects depth 2+ twigs.',
      formula: 'A_{\\text{child}} = R(\\pm\\theta) S (A_{\\text{parent}} - T_0) + T_{\\text{end}}'
    },
    {
      title: 'Step 4: Fractal Tree Studio & Asymmetric Self-Similarity',
      content:
        'Generates k ∈ [0, 8] iterations while retaining all ancestor segments (Total = 2^{k+1} − 1: 1, 3, 7, 15, 31, 63, 127, 255, 511; New leaves = 2ᵏ: 1, 2, 4, 8, 16, 32, 64, 128, 256). Asymmetric Mode unlocks independent Left Angle (0°..75°), Right Angle (-75°..0°), Left Scale (0.30..0.95), and Right Scale (0.30..0.95), alongside 5 presets (PDF Classic, Lush Canopy, Asymmetric Tree, Near-Unity Scale s = 0.92, Zero Angle).',
      formula: '\\text{Total Segments}(k) = \\sum_{j=0}^{k} 2^j = 2^{k+1} - 1, \\quad \\text{New Leaves}(k) = 2^k'
    },
    {
      title: 'Implementation & Dynamic 1:1 Viewport Scaling',
      content:
        'generateFractalTree scans every level symmetrically from level 0 to k in O(2^{k+1}) time without mutating mathematical coordinates. computeFractalViewport then fits the entire bounding box across all generated segments into a quantized 1:1 square viewport ([10, 14, 20, 28, 36, 48, 60, 80, 100, 120]) with ~10% margins, keeping extreme canopies like L = 5, θ = ±27°, s = 0.98 completely unclipped and free of grid jitter.',
      formula: '\\text{span} \\ge \\max\\!\\left(10, \\frac{2\\max(|x_{\\min}|,|x_{\\max}|)}{0.80}, \\frac{y_{\\max} - \\min(0, y_{\\min})}{0.80}\\right)'
    }
  ],
  howItWorks: [
    {
      step: 1,
      title: 'Encode Trunk A ∈ ℝ²ˣ²',
      description: 'Slide Initial Trunk Length L (1.5–5.0) to inspect Column 1 (0, 0) and Column 2 (0, L).'
    },
    {
      step: 2,
      title: 'Inspect First Branch Split A₁, A₂',
      description: 'Tune θ (0°–75°) and s (0.30–0.98) to compare left R(+θ) and right R(−θ) child matrices.'
    },
    {
      step: 3,
      title: 'Test Origin Shift & 4-Step Stages',
      description: 'Toggle Origin Shift ON/OFF and click Op 1–Op 4 stages to verify why A_parent − T₀ keeps joints connected.'
    },
    {
      step: 4,
      title: 'Craft Symmetric & Asymmetric Fractals',
      description: 'Vary depth 0–8, approach s = 0.98, or enable Asymmetric Branches using presets and independent sliders.'
    }
  ],
  symbols: [
    { symbol: 'A', name: 'Trunk Coordinate Matrix', meaning: '2 × 2 column matrix [[0, 0], [0, L]] encoding base root and tip.' },
    { symbol: 'S', name: 'Scaling Matrix', meaning: 'Diagonal matrix sI₂ scaling both vector components by factor s ∈ (0, 1).' },
    { symbol: 'R(\\pm\\theta)', name: 'Standard 2D Rotation', meaning: 'Counterclockwise (+θ, Left Branch) and clockwise (−θ, Right Branch) orthogonal matrices.' },
    { symbol: 'T_0, T_{\\text{end}}', name: 'Origin & Endpoint Shifts', meaning: '2 × 2 constant column matrices moving root to (0, 0) and attaching child to parent tip.' }
  ],
  workedExample: {
    title: 'PDF Worked Example (L = 4, s = 0.5, θ = 30°, Depths 1 & 2)',
    input: 'Start with A = [[0, 0], [0, 4]], s = 0.5, θ = 30°, T = [[0, 0], [4, 4]]:',
    matrixDisplay: [
      [0, -1],
      [4, 5.732]
    ],
    calculation:
      'Depth 1: S A = [[0, 0], [0, 2]]\n' +
      '  A₁ = R(+30°) S A + T = [[0, -1], [0, 1.732]] + [[0, 0], [4, 4]] = [[0, -1], [4, 5.732]]\n' +
      '  A₂ = R(-30°) S A + T = [[0, +1], [4, 5.732]]\n' +
      'Depth 2 (from A₁): B₁ = A₁ − T = [[0, -1], [0, 1.732]]\n' +
      '  S B₁ = 0.5 B₁ = [[0, -0.5], [0, 0.866]]\n' +
      '  B₁₁ = R(+30°) S B₁ = [[0, -0.866], [0, 0.5]]  =>  A₁₁ = [[-1, -1.866], [5.732, 6.232]]',
    output: 'Both depth-2 children share exact root (-1, 5.732) with A₁ tip and double total leaves per generation (1 → 2 → 4 → … → 256).'
  },
  observations: [
    'Setting θ = 0° makes R(0°) = I, stacking every branch vertically along the trunk y-axis.',
    'As s approaches 0.98 with L = 5 and depth 6+, total span expands past 47 units horizontally and 31+ units vertically while staying fitted inside the 1:1 grid.',
    'Turning Origin Shift OFF causes every depth 2+ twig to rotate/scale about (0, 0) before adding T_end, detaching branches from their parents.',
    'Using different left/right angles and scale factors breaks bilateral symmetry while every smaller subtree still mirrors the overall tree geometry.'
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

export const FRACTAL_TREE_DOCUMENTATION = {
  code: 'Art 04',
  title: 'Module 4: From Simple Shapes to Fractal Art (Fractal Tree)',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Grow a self-similar fractal tree by translating branches to the origin, scaling, rotating by ±θ, translating to parent tips, and recursing.',
  formula:
    'A_1 = R(\\theta) S A + T, \\quad A_2 = R(-\\theta) S A + T',
  formulaDisplay: 'A₁ = R(θ)SA + T,   A₂ = R(−θ)SA + T',
  whatIsThis:
    'Starting from a vertical trunk segment A = [0, 0; 0, 4], generating child branches on any parent branch requires four matrix operations: translate the branch base to the origin (B = A_parent − T_start), scale by S, rotate by +θ and −θ, and translate to the parent tip (+ T_end). Retaining all branches across k iterations creates a recursive fractal tree.',
  whyNeedIt:
    'Linear matrix transformations R(θ) and S always act about the origin (0, 0). Translating to the origin before rotating/scaling—and translating back afterwards—is the foundational conjugate operation behind hierarchical computer graphics and botanical fractals.',
  howItWorks: [
    { step: 1, title: 'Represent Trunk as 2 × 2 Matrix', description: 'Store endpoints (0, 0) and (0, L) as columns of A.' },
    { step: 2, title: 'Branch from Origin', description: 'Scale by S = sI₂, rotate by ±θ, and shift up by T to form A₁ and A₂.' },
    { step: 3, title: '4-Step Conjugate Recursion', description: 'For each child branch, subtract its start point, scale, rotate, and add its endpoint.' },
    { step: 4, title: 'Explore Asymmetric & Self-Similar Trees', description: 'Vary θ, s, iterations, and left/right asymmetry.' }
  ],
  symbols: [
    { symbol: 'A', name: 'Segment Matrix', meaning: '2 × 2 matrix storing [x₀, x₁; y₀, y₁] of a branch.' },
    { symbol: 'S', name: 'Scaling Matrix', meaning: 'Uniform contraction diag(s, s) reducing branch length.' },
    { symbol: 'R(\\pm\\theta)', name: 'Rotation Matrices', meaning: 'Counterclockwise and clockwise branching rotations.' },
    { symbol: 'T', name: 'Translation Matrix', meaning: '2 × 2 shift matrix anchoring branches onto parent tips.' }
  ],
  keyTakeaways: [
    'Skipping the translate-to-origin step breaks branch connectivity because R(θ)S acts around (0, 0).',
    'Each iteration adds 2ᵏ new branches, producing self-similar subtrees at every scale.'
  ]
};

export const KOCH_SNOWFLAKE_DOCUMENTATION = {
  code: 'Art 05',
  title: 'Module 5: Koch Curve & Koch Snowflake',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Trisect line segments with S = (1/3)I₂, replace the middle third with ±60° arms, and apply outward replacement to an equilateral triangle.',
  formula:
    "S = \\begin{bmatrix} 1/3 & 0 \\\\ 0 & 1/3 \\end{bmatrix}, \\quad C_1' = R(60^\\circ)SA + \\begin{bmatrix} 1 & 1 \\\\ 0 & 0 \\end{bmatrix}",
  formulaDisplay: 'B = (1/3)A,   C₁′ = R(60°)B + T₁,   Lₖ = L₀(4/3)ᵏ',
  whatIsThis:
    'Unlike the fractal tree, the Koch construction replaces every segment rather than retaining it. Scaling by 1/3 splits a length-3 segment into B₁, B₂, B₃; removing B₂ and inserting two segments rotated by +60° and −60° turns 1 segment into 4. Applying this rule outward on all three sides of an equilateral triangle yields the Koch snowflake.',
  whyNeedIt:
    'The Koch snowflake demonstrates how simple affine replacement rules generate a curve of infinite perimeter (growing by 4/3 every step) enclosing a finite area.',
  howItWorks: [
    { step: 1, title: 'Encode Segment', description: 'Start with A = [0, 3; 0, 0].' },
    { step: 2, title: 'Trisect via S = (1/3)I₂', description: 'Create B₁, B₂, B₃ of unit length 1.' },
    { step: 3, title: 'Replace Middle Third', description: 'Rotate copies by +60° and −60° to peak at (1.5, √3/2).' },
    { step: 4, title: 'Recurse on Triangle', description: 'Apply outward replacement to all 3 triangle sides.' }
  ],
  symbols: [
    { symbol: 'S', name: 'Trisection Scale', meaning: '1/3 uniform scaling matrix.' },
    { symbol: 'R(\\pm 60^\\circ)', name: 'Spike Rotations', meaning: '60° rotations building equilateral peaks.' }
  ],
  keyTakeaways: [
    'Segment count grows exponentially as 4ᵏ (curve) or 3·4ᵏ (snowflake).',
    'The snowflake perimeter diverges as (4/3)ᵏ while enclosed area converges to (8/5)A₀.'
  ]
};

export const SIERPINSKI_TRIANGLE_DOCUMENTATION = {
  code: 'Art 06',
  title: 'Module 6: Sierpiński Triangle',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Construct the Sierpiński gasket via three half-scaled translated triangles or central inverted triangle removal, and inspect why s = 0.5 is critical.',
  formula:
    'F_i(X) = sX + (1-s)\\mathbf{v}_i, \\quad S = \\begin{bmatrix} 0.5 & 0 \\\\ 0 & 0.5 \\end{bmatrix}',
  formulaDisplay: 'Fᵢ(X) = sX + (1−s)vᵢ,   A₂ = B + [2,2,2; 0,0,0]',
  whatIsThis:
    'Starting from an equilateral triangle of side 4, scaling by 0.5 reduces side lengths by half and area by one-fourth. Placing three translated copies at the three corners automatically leaves an inverted triangular hole in the center—equivalent to punching out the midpoint triangle recursively.',
  whyNeedIt:
    'Adjusting the scaling factor s around 0.5 reveals the topological transition between disconnected dust (s < 0.5), the exact self-similar gasket (s = 0.5), and overlapping regions (s > 0.5).',
  howItWorks: [
    { step: 1, title: 'Build Initiator', description: 'Encode P(0,0), Q(4,0), R(2, 2√3) in A.' },
    { step: 2, title: 'Scale by 0.5', description: 'Compute B = SA with 1/4 area.' },
    { step: 3, title: 'Translate or Remove', description: 'Place 3 copies (A₁, A₂, A₃) or punch out the central inverted triangle.' },
    { step: 4, title: 'Test Scaling Factor s', description: 'Compare s < 0.5 (gaps), s = 0.5 (touching), and s > 0.5 (overlap).' }
  ],
  symbols: [
    { symbol: 'S', name: 'Half-Scale Matrix', meaning: 'Diagonal matrix diag(0.5, 0.5).' },
    { symbol: 'F_i(X)', name: 'Vertex Contraction', meaning: 'Affine map pulling points toward vertex vᵢ.' }
  ],
  keyTakeaways: [
    'At iteration k, 3ᵏ smaller triangles remain with total area (3/4)ᵏ A₀ → 0.',
    'Only s = 0.5 makes the three sub-triangles touch cleanly at edge midpoints.'
  ]
};

export const PYTHAGORAS_TREE_DOCUMENTATION = {
  code: 'Art 07',
  title: 'Module 7: Pythagoras Tree',
  category: 'ArtLens • Recursive Fractals',
  oneLiner:
    'Construct a fractal tree of squares using a right-angled triangle, scaling by s = 1/√2, ±45° rotation, and corner translation.',
  formula:
    's = \\frac{1}{\\sqrt{2}}, \\quad A_L = R(45^\\circ)SA + T_U, \\quad A_R = R(-45^\\circ)SA + T_V',
  formulaDisplay: 'A_L = R(45°)SA + T_U,   A_R = R(−45°)SA + T_V',
  whatIsThis:
    'Starting from a 4 × 4 square A, placing an isosceles right-angled triangle on its upper edge yields leg lengths 2√2 by the Pythagorean theorem (a² + a² = 4²). Scaling the square by 1/√2, rotating copies by +45° and −45°, and translating to U(0, 4) and V(2, 6) seats two smaller squares onto the triangle legs.',
  whyNeedIt:
    'The Pythagoras tree visually proves the Pythagorean theorem at every single branch: the sum of the two child square areas equals the parent square area (s_L² + s_R² = cos²α + sin²α = 1).',
  howItWorks: [
    { step: 1, title: 'Encode Base Square', description: 'Store P, Q, R, U in 2 × 4 matrix A.' },
    { step: 2, title: 'Cap with Right Triangle', description: 'Form U(0,4), R(4,4), V(2,6) on the top edge.' },
    { step: 3, title: 'Scale by 1/√2', description: 'Shrink square sides from 4 to 2√2.' },
    { step: 4, title: 'Rotate ±45° & Anchor', description: 'Seat A_L at U and A_R at V, then recurse.' }
  ],
  symbols: [
    { symbol: 's', name: 'Pythagorean Scale', meaning: '1/√2 for 45° isosceles right triangle.' },
    { symbol: '\\alpha', name: 'Triangle Angle', meaning: 'Controls left/right asymmetry while preserving cos²α + sin²α = 1.' }
  ],
  keyTakeaways: [
    'Every generation adds 2ᵏ squares, retaining all parent squares (2^{k+1} − 1 total).',
    'Area is conserved across each individual split by the Pythagorean identity.'
  ]
};

export const CUSTOM_SHAPE_DOCUMENTATION = {
  code: 'Art 08',
  title: 'Module 8: Create Your Own Shape & Transforms',
  category: 'ArtLens • Custom Interactive Studio',
  oneLiner:
    'Draw custom polygons, edit their 2 × N coordinate matrices bi-directionally, apply shearing and affine transforms, and export to Module 9.',
  formula:
    "A' = R(\\theta)\\,H\\,M\\,S\\,A + T, \\quad H = \\begin{bmatrix} 1 & h_x \\\\ h_y & 1 \\end{bmatrix}",
  formulaDisplay: "A' = R(θ) H M S A + T",
  whatIsThis:
    'Place points directly on the Cartesian plane, drag vertices or edit entries in the coordinate matrix table synchronously, then apply full 2D affine transformations—scaling, shearing, reflection, rotation, and translation—while superposing the original and transformed shapes.',
  whyNeedIt:
    'Direct bi-directional manipulation bridges geometric intuition and matrix algebra while letting students author custom initiator shapes for fractal generation.',
  howItWorks: [
    { step: 1, title: 'Plot Custom Vertices', description: 'Click the plane or load House/Arrow/Diamond templates.' },
    { step: 2, title: 'Edit Graph or Matrix', description: 'Drag vertices or type values in the 2 × N table.' },
    { step: 3, title: 'Apply Full Affine Pipeline', description: 'Combine scaling, shearing H, reflection M, rotation R, and translation T.' }
  ],
  symbols: [
    { symbol: 'H', name: 'Shearing Matrix', meaning: 'Slants x or y coordinates proportionally.' },
    { symbol: 'A', name: 'Custom Matrix', meaning: '2 × N user-authored polygon exported to Module 9.' }
  ],
  keyTakeaways: [
    'Any 2D polygon can be edited both visually and algebraically as a 2 × N matrix.',
    'Shearing distorts angles while preserving parallel lines and area (det H = 1 − hₓhᵧ).'
  ]
};

export const CUSTOM_FRACTAL_DOCUMENTATION = {
  code: 'Art 09',
  title: 'Module 9: Create Your Own Fractal',
  category: 'ArtLens • Custom Fractal Builder',
  oneLiner:
    'Build personalized recursive fractals by combining user-chosen shapes, multi-copy matrix rules Aᵢ = R(θᵢ)HᵢMᵢSᵢA + Tᵢ, and Retain vs. Replace recursion.',
  formula:
    'A_i = R(\\theta_i)\\,H_i\\,M_i\\,S_i\\,A + T_i \\quad (i = 1, \\dots, k)',
  formulaDisplay: 'Aᵢ = R(θᵢ) Hᵢ Mᵢ Sᵢ A + Tᵢ',
  whatIsThis:
    'Choose a Line, Triangle, Square, Circle, or imported Custom Shape, configure 1 to 4 affine transformation rules, choose whether each iteration retains or replaces parent shapes, and step forward with Next Iteration while inspecting resultant coordinate matrices.',
  whyNeedIt:
    'Synthesizes every transformation from Modules 1–8 into a unified Iterated Function System (IFS) sandbox where identical rules yield radically different fractals under Retain vs. Replace.',
  howItWorks: [
    { step: 1, title: 'Pick Initiator Shape', description: 'Select Line, Triangle, Square, Circle, or Custom Shape.' },
    { step: 2, title: 'Define Copy Rules', description: 'Set scale, rotation, translation, reflection, and shear per copy.' },
    { step: 3, title: 'Choose Retain or Replace', description: 'Select tree-style retention or Koch/Sierpiński replacement.' },
    { step: 4, title: 'Step Next Iteration', description: 'Click Next Iteration and inspect color-coded depth layers and matrices.' }
  ],
  symbols: [
    { symbol: 'k', name: 'Copy Count', meaning: 'Number of affine rules applied per parent shape.' },
    { symbol: 'I', name: 'Identity Matrix', meaning: 'Replaces any unselected transformation in the pipeline.' }
  ],
  keyTakeaways: [
    'Retain vs. Replace parent shape fundamentally changes the fractal topology even for identical rules.',
    'Every classic fractal (Tree, Koch, Sierpiński, Pythagoras) is a special case of affine matrix recursion.'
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
  'custom-fractal': CUSTOM_FRACTAL_DOCUMENTATION
};
