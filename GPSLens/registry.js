/**
 * GPSLens Registry
 * Pure metadata for GPS positioning, signal travel time, and geometric locus labs.
 * Icon references use string names resolved via shared/ui/iconMap.js so Node tests stay dependency-free.
 */

export const GPS_CATEGORIES = [
  {
    id: 'gps-foundations',
    lens: 'gps',
    label: 'GPS Positioning & Signal Geometry',
    shortLabel: 'GPS Foundations',
    description:
      'Position vectors, Euclidean distance, speed-of-light signal travel time, single-satellite circle loci, and multi-satellite trilateration.',
    iconName: 'Compass',
    color: 'var(--accent-primary, #C59B67)'
  }
];

export const GPS_FEATURES = [
  {
    id: 'gps-position-vectors',
    lens: 'gps',
    labId: 'gps-position-vectors',
    code: 'GPS 01',
    slug: 'gps-position-vectors',
    title: 'Position Vectors & Euclidean Distance',
    shortTitle: 'Position Vectors',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Vector Geometry',
    iconName: 'Compass',
    formula: 'd = ‖s − r‖₂ = √((x_s − x_r)² + (y_s − y_r)²)',
    rawFormula: '\\mathbf{d} = \\mathbf{s} - \\mathbf{r}, \\quad \\|\\mathbf{d}\\|_2 = \\sqrt{(x_s - x_r)^2 + (y_s - y_r)^2}',
    summary:
      'Represent satellite and receiver positions as 2D vectors, compute displacement via vector subtraction, and measure Euclidean distance with the L2 norm.',
    concepts: [
      '2D Position Vectors (Satellite s and Receiver r)',
      'Displacement Vector via Vector Subtraction (s − r)',
      'Euclidean Distance via L2 Norm'
    ],
    keywords: [
      'gps',
      'gpslens',
      'position vector',
      'displacement',
      'euclidean distance',
      'l2 norm',
      'satellite'
    ]
  },
  {
    id: 'gps-signal-time',
    lens: 'gps',
    labId: 'gps-signal-time',
    code: 'GPS 02',
    slug: 'gps-signal-time',
    title: 'Signal Travel Time & Timing Error',
    shortTitle: 'Signal Travel Time',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Signal Physics',
    iconName: 'Zap',
    formula: 'd = c · Δt,   c = 299,792,458 m/s',
    rawFormula: 'd = c \\cdot \\Delta t, \\quad \\Delta d = c \\cdot |\\Delta t_{\\text{err}}|',
    summary:
      'Convert between seconds, milliseconds, microseconds, and nanoseconds to compute signal travel distance d = c × Δt and see why 1 μs of clock error causes ~299.79 m of range error.',
    concepts: [
      'Speed of Light Constant (299,792,458 m/s)',
      'Elapsed Travel Time & Unit Conversions (s, ms, μs, ns)',
      'Timing Error Sensitivity (~299.79 m per μs)'
    ],
    keywords: [
      'gps',
      'signal travel time',
      'speed of light',
      'microsecond',
      'nanosecond',
      'timing error',
      'clock error'
    ]
  },
  {
    id: 'gps-single-satellite',
    lens: 'gps',
    labId: 'gps-single-satellite',
    code: 'GPS 03',
    slug: 'gps-single-satellite',
    title: 'Single-Satellite Locus (Circle Equation)',
    shortTitle: 'Single-Satellite Locus',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Geometric Locus',
    iconName: 'Target',
    formula: '(x − x_S)² + (y − y_S)² = r²',
    rawFormula: '(x - x_S)^2 + (y - y_S)^2 = r^2',
    summary:
      'Explore why a single satellite at S1 = (4, 4) with measured distance r = 3 constrains the receiver to a circle passing through A=(7,4), B=(4,7), C=(1,4), and D=(4,1).',
    concepts: [
      'Geometric Locus of Constant Distance',
      'Circle Equation Centered at Satellite S1',
      'Parametric Circumference Points (cos θ, sin θ)'
    ],
    keywords: [
      'gps',
      'single satellite',
      'circle equation',
      'locus',
      'trilateration',
      'angle parameter'
    ]
  },
  {
    id: 'gps-trilateration',
    lens: 'gps',
    labId: 'gps-trilateration',
    code: 'GPS 04',
    stepLabel: 'Step 4',
    slug: 'gps-trilateration',
    title: 'Multiple Satellites, Trilateration & Linear Algebra',
    shortTitle: 'Trilateration & AX = b',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Circle Intersection',
    iconName: 'Target',
    formula: '(x − xᵢ)² + (y − yᵢ)² = rᵢ²  (i = 1, 2, 3)',
    rawFormula: '(x - x_i)^2 + (y - y_i)^2 = r_i^2 \\quad (i = 1, 2, 3)',
    summary:
      'Introduce satellites S1=(0,0), S2=(6,0), and S3=(0,8) one by one to see how infinitely many positions narrow to two intersections (3,4) and (3,−4), and finally to the unique solution (3,4).',
    concepts: [
      'Intersection of Two Circles & Simultaneous Equations',
      'Ambiguity Reduction from Infinite to Two Candidates',
      'Three-Satellite Trilateration to a Unique Position'
    ],
    keywords: [
      'gps',
      'gpslens',
      'trilateration',
      'multiple satellites',
      'circle intersection',
      'simultaneous equations'
    ]
  },
  {
    id: 'gps-geometry-stability',
    lens: 'gps',
    labId: 'gps-geometry-stability',
    code: 'GPS 05',
    stepLabel: 'Step 5',
    slug: 'gps-geometry-stability',
    title: 'Poor Satellite Geometry & Numerical Stability',
    shortTitle: 'Satellite Geometry',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Matrix Conditioning',
    iconName: 'Activity',
    formula: 'det(A) = 24h,   rank(A) ∈ {1, 2},   X = A⁻¹b',
    rawFormula: '\\det(A) \\neq 0 \\implies \\operatorname{rank}(A) = 2, \\quad X = A^{-1}b',
    summary:
      'Compare non-collinear, collinear, and nearly collinear satellite arrangements to see how det(A), rank(A), linear dependence, and numerical instability govern GPS accuracy.',
    concepts: [
      'Determinant, Rank, and Linear Dependence in AX = b',
      'Singular Matrices from Collinear Satellites',
      'Ill-Conditioning and Measurement-Error Amplification'
    ],
    keywords: [
      'gps',
      'gpslens',
      'determinant',
      'rank',
      'collinear',
      'ill-conditioned',
      'numerical stability',
      'poor geometry'
    ]
  },
  {
    id: 'gps-3d-spheres',
    lens: 'gps',
    labId: 'gps-3d-spheres',
    code: 'GPS 06',
    stepLabel: 'Step 6',
    slug: 'gps-3d-spheres',
    title: 'Extend Positioning from 2D to 3D',
    shortTitle: '3D Positioning',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • 3D Spheres',
    iconName: 'Compass',
    formula: 'dᵢ = √((x − xᵢ)² + (y − yᵢ)² + (z − zᵢ)²)',
    rawFormula: 'd_i = \\sqrt{(x - x_i)^2 + (y - y_i)^2 + (z - z_i)^2}',
    summary:
      'Extend 2D circles to 3D spheres around a rotatable Earth model and observe how 1, 2, 3, and 4 synchronized satellites narrow down possible receiver locations.',
    concepts: [
      '3D Position Vectors r = [x, y, z]ᵀ & Euclidean Distance',
      'Intersection of Spheres Around 3D Earth',
      'Sphere → Circle → Two Points → Unique 3D Point'
    ],
    keywords: [
      'gps',
      'gpslens',
      '3d',
      'sphere',
      'earth',
      'trilateration',
      'intersection of spheres'
    ]
  },
  {
    id: 'gps-clock-bias',
    lens: 'gps',
    labId: 'gps-clock-bias',
    code: 'GPS 07',
    stepLabel: 'Step 7',
    slug: 'gps-clock-bias',
    title: 'Why Does GPS Need at Least Four Satellites?',
    shortTitle: 'Four Satellites & Clock Bias',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Clock Bias & Pseudorange',
    iconName: 'Zap',
    formula: 'ρᵢ = √((x − xᵢ)² + (y − yᵢ)² + (z − zᵢ)²) + cδt',
    rawFormula: '\\rho_i = \\sqrt{(x - x_i)^2 + (y - y_i)^2 + (z - z_i)^2} + c\\delta t',
    summary:
      'Introduce receiver clock bias δt as a fourth unknown in X = [x, y, z, cδt]ᵀ, see why 1 μs adds ~299.79 m to pseudoranges, and use a 4th satellite to estimate both 3D position and clock bias.',
    concepts: [
      'Receiver Clock Bias δt & Pseudorange ρᵢ',
      'Four Unknowns X = [x, y, z, cδt]ᵀ',
      'Nonlinear 4-Satellite Pseudorange Solving'
    ],
    keywords: [
      'gps',
      'gpslens',
      'clock bias',
      'pseudorange',
      'four satellites',
      'four unknowns',
      'delta t'
    ]
  },
  {
    id: 'gps-least-squares',
    lens: 'gps',
    labId: 'gps-least-squares',
    code: 'GPS 08',
    stepLabel: 'Step 8',
    slug: 'gps-least-squares',
    title: 'Measurement Errors & Least-Squares Approximation',
    shortTitle: 'Least Squares & Errors',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Overdetermined Least Squares',
    iconName: 'Activity',
    formula: 'min Σ eᵢ²,   Δu = J⁺(−e),   JᵀJ Δu = −Jᵀe',
    rawFormula: '\\min_{\\mathbf{r}, b} \\sum_{i=1}^{m} e_i^2, \\quad \\Delta\\mathbf{u} = J^{+}(-\\mathbf{e})',
    summary:
      'Introduce simulated atmospheric delays, multipath reflections, and measurement noise to see why circles and spheres fail to intersect exactly, and solve the overdetermined system with nonlinear least squares via Householder QR.',
    concepts: [
      'Overdetermined Systems & Measurement Errors (εᵢ)',
      'Residuals & Sum of Squared Residuals (Σ eᵢ²)',
      'Linearization J Δu ≈ −e & Moore–Penrose Pseudoinverse J⁺'
    ],
    keywords: [
      'gps',
      'gpslens',
      'least squares',
      'overdetermined',
      'pseudoinverse',
      'residuals',
      'measurement error',
      'multipath',
      'atmospheric delay'
    ]
  },
  {
    id: 'gps-linear-least-squares',
    lens: 'gps',
    labId: 'gps-linear-least-squares',
    code: 'GPS 09',
    stepLabel: 'Step 9',
    slug: 'gps-linear-least-squares',
    title: 'Measurement Errors & Linear Least Squares',
    shortTitle: 'Linear Least Squares',
    category: 'gps-foundations',
    categoryLabel: 'GPSLens • Overdetermined Linear Systems',
    iconName: 'Activity',
    formula: 'r = AX − b,   X* = A⁺b = argmin ‖AX − b‖₂²',
    rawFormula: '\\mathbf{r} = A X - \\mathbf{b}, \\quad A^{+} = (A^T A)^{-1} A^T, \\quad X^{*} = A^{+} \\mathbf{b}',
    summary:
      'Trace measurement errors from 3-satellite subtraction through overdetermined AX = b, residuals r = AX − b, normal equations AᵀAX = Aᵀb, the Moore–Penrose pseudoinverse A⁺, position comparison, and an interactive multi-satellite explorer solved via Householder QR.',
    concepts: [
      'Measurement Errors vs Algebraic Residuals',
      'Normal Equations & Moore–Penrose Pseudoinverse A⁺',
      'Multi-Satellite Least Squares via Householder QR'
    ],
    keywords: [
      'gps',
      'gpslens',
      'step 9',
      'linear least squares',
      'normal equations',
      'pseudoinverse',
      'moore-penrose',
      'multi-satellite',
      'residuals',
      'overdetermined',
      'inconsistent',
      'householder qr',
      'measurement error'
    ]
  }
];

export const GPS_VISIBLE_FEATURES = GPS_FEATURES.filter((f) => !f.hidden);
export const GPS_VISIBLE_CATEGORIES = GPS_CATEGORIES.filter(
  (cat) => !cat.hidden && GPS_VISIBLE_FEATURES.some((f) => f.category === cat.id)
);

export const GPS_COMING_SOON = [];
