/**
 * GPSLens Documentation
 * Structured educational documentation, mathematical formulas, function responsibilities,
 * units/assumptions, and test coverage notes for GPSLens Phase 1.
 */

export const GPS_DOCUMENTATION = {
  'gps-position-vectors': {
    code: 'GPS 01',
    title: 'Position Vectors & Euclidean Distance',
    category: 'GPSLens • Vector Geometry',
    oneLiner:
      'Represent satellite and receiver coordinates as 2D position vectors and compute displacement and Euclidean distance.',
    formula:
      '\\mathbf{d} = \\mathbf{s} - \\mathbf{r} = \\begin{bmatrix} x_s - x_r \\\\ y_s - y_r \\end{bmatrix}, \\quad \\|\\mathbf{d}\\|_2 = \\sqrt{(x_s - x_r)^2 + (y_s - y_r)^2}',
    whatIsThis:
      'In 2D coordinate space, both a satellite s = (x_s, y_s) and a receiver r = (x_r, y_r) are represented as 2D position vectors. Subtracting r from s produces the displacement vector d = s - r, and taking its L2 norm gives the straight-line Euclidean distance.',
    whyNeedIt:
      'Separating position vectors, displacement vectors, and scalar Euclidean distance establishes the linear-algebraic foundation for range equations and later multi-satellite trilateration.',
    howItWorks: [
      {
        step: 1,
        title: 'Create Position Vectors',
        description: 'Validate finite (x, y) coordinates for satellite s and receiver r using createPositionVector.'
      },
      {
        step: 2,
        title: 'Subtract to Find Displacement',
        description: 'Compute d = s - r component-wise via subtractVectors(satellite, receiver) or calculateDisplacementVector(receiver, satellite).'
      },
      {
        step: 3,
        title: 'Compute Euclidean Distance',
        description: 'Evaluate ||d||_2 = sqrt(dx^2 + dy^2) using l2Norm / calculateEuclideanDistance.'
      }
    ],
    symbols: [
      { symbol: '\\mathbf{s}', name: 'Satellite Position Vector', meaning: '2D coordinates (x_s, y_s) in abstract coordinate units.' },
      { symbol: '\\mathbf{r}', name: 'Receiver Position Vector', meaning: '2D coordinates (x_r, y_r) in abstract coordinate units.' },
      { symbol: '\\mathbf{d}', name: 'Displacement Vector', meaning: 'Vector difference s - r pointing from receiver to satellite.' },
      { symbol: '\\|\\mathbf{d}\\|_2', name: 'Euclidean Distance', meaning: 'Non-negative scalar length of the displacement vector.' }
    ]
  },

  'gps-signal-time': {
    code: 'GPS 02',
    title: 'Signal Travel Time & Timing Error',
    category: 'GPSLens • Signal Physics',
    oneLiner:
      'Relate electromagnetic signal travel time Δt to physical distance d = c · Δt and quantify how microsecond timing errors create hundreds of metres of range error.',
    formula:
      'd = c \\cdot \\Delta t, \\quad c = 299{,}792{,}458\\text{ m/s}, \\quad \\Delta d = c \\cdot |\\Delta t_{\\text{err}}|',
    whatIsThis:
      'Radio signals from GPS satellites travel at the speed of light c = 299,792,458 m/s. Measuring elapsed signal travel time Δt allows a receiver to estimate physical distance d in metres.',
    whyNeedIt:
      'Because c is nearly 3 × 10^8 m/s, even a tiny 1-microsecond (10^-6 s) clock offset produces 299.792458 m (~299.79 m) of distance error. This motivates why precise timing is central to GPS.',
    howItWorks: [
      {
        step: 1,
        title: 'Convert Time Units Consistently',
        description: 'Convert durations between s, ms (10^-3 s), us (10^-6 s), and ns (10^-9 s) using convertTime.'
      },
      {
        step: 2,
        title: 'Compute Physical Range',
        description: 'Multiply elapsed time in seconds by c = 299,792,458 m/s via distanceFromTravelTime.'
      },
      {
        step: 3,
        title: 'Evaluate Timing Error Impact',
        description: 'Compute Δd = c · |Δt_err| via distanceErrorFromTimingError or analyzeTimingError.'
      }
    ],
    symbols: [
      { symbol: 'c', name: 'Speed of Light', meaning: 'Exact SI constant 299,792,458 m/s.' },
      { symbol: '\\Delta t', name: 'Signal Travel Time', meaning: 'Elapsed propagation duration under synchronized clocks.' },
      { symbol: 'd', name: 'Physical Range', meaning: 'Signal travel distance in metres.' },
      { symbol: '\\Delta d', name: 'Distance Error', meaning: 'Range error in metres caused by timing error Δt_err.' }
    ]
  },

  'gps-single-satellite': {
    code: 'GPS 03',
    title: 'Single-Satellite Locus (Circle Equation)',
    category: 'GPSLens • Geometric Locus',
    oneLiner:
      'Show why a single measured distance r from one satellite S1 = (4, 4) determines a circle of candidate receiver positions rather than a unique point.',
    formula:
      '(x - x_S)^2 + (y - y_S)^2 = r^2, \\quad \\mathbf{p}(\\theta) = \\begin{bmatrix} x_S + r\\cos\\theta \\\\ y_S + r\\sin\\theta \\end{bmatrix}',
    whatIsThis:
      'Given one satellite at S1 = (4, 4) and a measured distance r = 3 (in abstract coordinate units), every point (x, y) satisfying (x - 4)^2 + (y - 4)^2 = 9 is an equally valid receiver location.',
    whyNeedIt:
      'A single distance measurement leaves infinitely many candidate positions (for example, A=(7,4), B=(4,7), C=(1,4), and D=(4,1) are all exactly 3 units from S1=(4,4)). Multiple satellites are required to narrow the locus to a unique point.',
    howItWorks: [
      {
        step: 1,
        title: 'Formulate the Circle Equation',
        description: 'Use getCircleEquation(satellite, distance) to compute center, radius, r^2, and formatted equations.'
      },
      {
        step: 2,
        title: 'Sample Points Around the Locus',
        description: 'Use pointOnCircleAtAngle or generateCirclePoints to evaluate (sx + r cos θ, sy + r sin θ).'
      },
      {
        step: 3,
        title: 'Verify Reference Positions',
        description: 'Use isPointOnLocus and verifyReferencePositions to confirm A, B, C, and D lie exactly 3 units from S1.'
      }
    ],
    symbols: [
      { symbol: 'S_1', name: 'Satellite Center', meaning: 'Reference satellite at (4, 4) in abstract coordinate units.' },
      { symbol: 'r', name: 'Measured Distance', meaning: 'Circle radius (default 3 abstract units).' },
      { symbol: '\\theta', name: 'Angle Parameter', meaning: 'Parametric angle in radians along the circle circumference.' }
    ]
  },

  'gps-trilateration': {
    code: 'GPS 04',
    title: 'Multiple Satellites, Trilateration & Linear Algebra',
    category: 'GPSLens • Circle Intersection',
    oneLiner:
      'Determine a unique 2D receiver position by intersecting distance circles from multiple satellites using simultaneous equations.',
    formula:
      '(x - x_1)^2 + (y - y_1)^2 = r_1^2, \\quad (x - x_2)^2 + (y - y_2)^2 = r_2^2, \\quad (x - x_3)^2 + (y - y_3)^2 = r_3^2',
    whatIsThis:
      'Trilateration determines a receiver position from known satellite coordinates and measured distances. Adding satellites one by one reduces the solution set from infinitely many points on one circle, to two intersection points for two satellites, and finally to one unique common point when a third non-collinear satellite is added.',
    whyNeedIt:
      'In the reference configuration S1 = (0, 0), S2 = (6, 0), S3 = (0, 8) with distance 5 units from each, two satellites leave two candidates (3, 4) and (3, -4). A third satellite eliminates the false candidate (3, -4) and isolates (3, 4).',
    howItWorks: [
      {
        step: 1,
        title: 'Start with Satellite S1',
        description: 'One distance r1 = 5 from S1 = (0, 0) forms a single circle of infinitely many valid positions.'
      },
      {
        step: 2,
        title: 'Add Satellite S2',
        description: 'Intersecting (x - 0)^2 + y^2 = 25 and (x - 6)^2 + y^2 = 25 yields two candidate points: (3, 4) and (3, -4).'
      },
      {
        step: 3,
        title: 'Add Satellite S3',
        description: 'Adding (x - 0)^2 + (y - 8)^2 = 25 selects the unique common intersection (3, 4).'
      }
    ],
    symbols: [
      { symbol: 'S_1, S_2, S_3', name: 'Satellite Positions', meaning: 'Known 2D satellite coordinates (0,0), (6,0), and (0,8) in the default example.' },
      { symbol: 'r_i', name: 'Measured Distances', meaning: 'Euclidean distance from satellite S_i to the receiver.' },
      { symbol: '(x, y)', name: 'Common Solution', meaning: 'Receiver coordinate satisfying all active circle equations simultaneously.' }
    ]
  },

  'gps-geometry-stability': {
    code: 'GPS 05',
    title: 'Poor Satellite Geometry & Numerical Stability',
    category: 'GPSLens • Matrix Conditioning',
    oneLiner:
      'Analyze how satellite arrangement affects det(A), rank(A), matrix invertibility, and sensitivity to measurement errors.',
    formula:
      '\\det(A) = a_{11}a_{22} - a_{12}a_{21}, \\quad \\operatorname{rank}(A) \\in \\{0, 1, 2\\}, \\quad X = A^{-1}b',
    whatIsThis:
      'Subtracting three range equations yields a 2x2 linear system AX = b. Whether X can be uniquely and reliably recovered depends on det(A), rank(A), and how close the satellites are to being collinear.',
    whyNeedIt:
      'Three collinear satellites produce det(A) = 0 and rank(A) = 1 (no inverse), while nearly collinear satellites produce large condition numbers that amplify tiny distance errors into large position errors.',
    howItWorks: [
      {
        step: 1,
        title: 'Measure Euclidean Ranges',
        description: 'Compute distances d_1, d_2, d_3 from fixed receiver P to satellites S_1, S_2, S_3.'
      },
      {
        step: 2,
        title: 'Form AX = b & Evaluate det(A), rank(A)',
        description: 'Derive the 2x2 matrix A and check linear independence via scale-aware determinant and rank.'
      },
      {
        step: 3,
        title: 'Test Error Amplification',
        description: 'Perturb d_3 by δd_3 and measure ||X_noisy - P||_2 to observe ill-conditioning near collinearity.'
      }
    ],
    symbols: [
      { symbol: '\\det(A)', name: 'Determinant', meaning: 'Zero when satellite rows are linearly dependent; 24h for S3=(3, h).' },
      { symbol: '\\operatorname{rank}(A)', name: 'Matrix Rank', meaning: 'Number of linearly independent subtracted equations (2 for unique linear solution).' },
      { symbol: '\\kappa(A)', name: 'Condition Number', meaning: 'Scale-invariant sensitivity measure; grows large as satellites approach collinearity.' }
    ]
  },

  'gps-3d-spheres': {
    code: 'GPS 06',
    title: 'Extend Positioning from 2D to 3D',
    category: 'GPSLens • 3D Spheres',
    oneLiner:
      'Extend 2D range circles to 3D spheres around Earth and trace intersections from 1 to 4 synchronized satellites.',
    formula:
      '\\mathbf{r} = \\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix}, \\quad d_i = \\sqrt{(x - x_i)^2 + (y - y_i)^2 + (z - z_i)^2}',
    whatIsThis:
      'In 3D space around Earth, each measured distance d_i defines a sphere centered at satellite S_i = (x_i, y_i, z_i).',
    whyNeedIt:
      'Under synchronized clocks, 1 satellite leaves a sphere surface, 2 spheres intersect in a circle, 3 spheres leave up to two points, and 4 suitably arranged satellites yield a unique 3D receiver position.',
    howItWorks: [
      {
        step: 1,
        title: 'Compute 3D Euclidean Ranges',
        description: 'Evaluate d_i = ||r - S_i||_2 in ℝ³ using calculateEuclideanDistance3D.'
      },
      {
        step: 2,
        title: 'Intersect Spheres Progressively',
        description: 'Use intersectTwoSpheres3D and intersectThreeSpheres3D to find the 3D circle and up to two candidate points.'
      },
      {
        step: 3,
        title: 'Resolve Ambiguity with a 4th Satellite',
        description: 'Check candidate points against the 4th non-coplanar sphere via solve3DPositioning.'
      }
    ],
    symbols: [
      { symbol: '\\mathbf{r}', name: '3D Receiver Vector', meaning: 'Receiver coordinates [x, y, z]ᵀ on or near Earth.' },
      { symbol: 'S_i', name: '3D Satellite Position', meaning: 'Orbital satellite coordinates (x_i, y_i, z_i).' },
      { symbol: 'd_i', name: '3D Range', meaning: 'Euclidean distance from S_i to r, defining a sphere.' }
    ]
  },

  'gps-clock-bias': {
    code: 'GPS 07',
    title: 'Why Does GPS Need at Least Four Satellites?',
    category: 'GPSLens • Clock Bias & Pseudorange',
    oneLiner:
      'Introduce receiver clock bias δt as a fourth unknown in X = [x, y, z, cδt]ᵀ and use a fourth satellite to estimate both 3D position and clock error.',
    formula: '\\rho_i = \\sqrt{(x - x_i)^2 + (y - y_i)^2 + (z - z_i)^2} + c\\delta t',
    whatIsThis:
      'Because ordinary GPS receivers lack atomic clocks, their clock error δt shifts every measured range by cδt, turning true distances into pseudoranges ρ_i.',
    whyNeedIt:
      'With four unknowns X = [x, y, z, cδt]ᵀ, three satellites are underdetermined. A fourth suitably positioned satellite provides the fourth equation needed to recover both position and clock bias.',
    howItWorks: [
      {
        step: 1,
        title: 'Model Pseudorange ρ_i = d_i + cδt',
        description: 'Convert receiver clock bias δt (μs) into a metre offset cδt and compare true ranges to pseudoranges.'
      },
      {
        step: 2,
        title: 'Compare 3 vs 4 Satellites',
        description: 'Observe that 3 measurements leave 4 unknowns underdetermined, while 4 independent satellites enable joint estimation.'
      },
      {
        step: 3,
        title: 'Solve X = [x, y, z, cδt]ᵀ',
        description: 'Use iterative Gauss-Newton with Jacobian conditioning and residual checks to recover (x, y, z) and δt.'
      }
    ],
    symbols: [
      { symbol: '\\delta t', name: 'Receiver Clock Bias', meaning: 'Timing offset between receiver clock and synchronized satellite clocks (μs).' },
      { symbol: '\\rho_i', name: 'Pseudorange', meaning: 'Measured range including clock-bias distance offset cδt.' },
      { symbol: 'X', name: '4-Unknown State', meaning: 'Vector [x, y, z, cδt]ᵀ containing 3D position and clock-bias offset.' }
    ]
  },

  'gps-least-squares': {
    code: 'GPS 08',
    title: 'Measurement Errors & Least-Squares Approximation',
    category: 'GPSLens • Overdetermined Least Squares',
    oneLiner:
      'When atmospheric delays, multipath reflections, and noise prevent exact intersection, solve the overdetermined system by minimizing the sum of squared residuals.',
    formula:
      '\\rho_i = \\|\\mathbf{r} - \\mathbf{s}_i\\|_2 + b + \\varepsilon_i, \\qquad \\min_{\\mathbf{r}, b} \\sum_{i=1}^{m} e_i^2, \\qquad \\Delta\\mathbf{u} = J^{+}(-\\mathbf{e})',
    whatIsThis:
      'Real GPS pseudoranges include unmodelled errors ε_i such as atmospheric delays, signal reflections (multipath), clock errors, and noise. With more than 4 satellites (overdetermined), the range spheres usually fail to intersect at one common point.',
    whyNeedIt:
      'Instead of requiring zero residual on every equation, least-squares approximation finds the receiver position r and clock bias b = c·δt (in metres, distinct from δt in seconds/μs) that minimize the total squared residual Σ e_i².',
    howItWorks: [
      {
        step: 1,
        title: 'Evaluate Residuals e_i = ||r − s_i||₂ + b − ρ_i',
        description: 'Measure how far each predicted pseudorange deviates from the noisy observation ρ_i.'
      },
      {
        step: 2,
        title: 'Linearize Around the Current Estimate',
        description: 'Form the analytical m × 4 Jacobian J and solve the linear least-squares step min ||J Δu + e||₂².'
      },
      {
        step: 3,
        title: 'Solve via Householder QR (Pseudoinverse J⁺)',
        description: 'Compute Δu = J⁺(−e) numerically using Householder QR rather than explicitly forming and inverting JᵀJ.'
      },
      {
        step: 4,
        title: 'Check Rank, Conditioning & Convergence',
        description: 'Reject estimates when rank < 4, Jacobian conditioning κ(J) is too large, or iterations fail to converge.'
      }
    ],
    symbols: [
      { symbol: '\\varepsilon_i', name: 'Measurement Error', meaning: 'Simulated range error (metres) from atmosphere, multipath, or noise.' },
      { symbol: 'e_i', name: 'Residual', meaning: 'Predicted minus measured pseudorange: ||r − s_i||₂ + b − ρ_i.' },
      { symbol: 'b = c\\delta t', name: 'Clock Bias (Metres)', meaning: 'Range equivalent of receiver clock error δt (seconds or μs).' },
      { symbol: 'J', name: 'Jacobian Matrix', meaning: 'm × 4 matrix of first derivatives of the pseudorange model.' },
      { symbol: 'J^{+}', name: 'Moore–Penrose Pseudoinverse', meaning: 'Generalizes matrix inverse for full-rank overdetermined least squares.' }
    ]
  },

  'gps-linear-least-squares': {
    code: 'GPS 09',
    title: 'Measurement Errors & Linear Least Squares',
    category: 'GPSLens • Overdetermined Linear Systems',
    oneLiner:
      'Trace noisy 2D trilateration from measurement errors to overdetermined AX = b, residuals r = AX − b, normal equations, the Moore–Penrose pseudoinverse A⁺, position comparison, and multi-satellite least squares via Householder QR.',
    formula:
      'A X \\approx b, \\quad A^T A X = A^T b, \\quad A^{+} = (A^T A)^{-1} A^T, \\quad X^{*} = A^{+} b',
    whatIsThis:
      'With satellites S1=(0,0), S2=(6,0), S3=(0,8), S4=(6,8) and actual receiver P=(3,4), subtracting Eq 1 from Eqs 2–4 produces 3 linear equations in 2 unknowns. When S3 has a +0.5 error (d3′ = 5.5), the system becomes inconsistent and no single (x, y) satisfies all three lines simultaneously.',
    whyNeedIt:
      'A 3-satellite subtraction solve matches Eqs 1–2 exactly at (3, 3.671875) while ignoring Eq 3. Least squares finds the best collective fit by minimizing ‖AX − b‖₂², mathematically derived via normal equations AᵀAX = Aᵀb and generalized with the Moore–Penrose pseudoinverse A⁺. Numerically, column-pivoted, equilibrated Householder QR computes both X* and A⁺ stably.',
    howItWorks: [
      {
        step: 1,
        title: 'Introduce Measurement Errors',
        description: 'Perturb satellite distances independently (dᵢ′ = dᵢ + εᵢ) while keeping actual receiver P=(3,4) fixed.'
      },
      {
        step: 2,
        title: 'Subtraction-Based Estimate',
        description: 'Subtract Eq 1 from Eqs 2–3 to get 12x = 36 and 16y = 58.75, yielding (3, 3.671875).'
      },
      {
        step: 3,
        title: 'Add 4th Satellite S4 = (6, 8)',
        description: 'Form the 3×2 overdetermined system AX = b and compare consistent (zero error) vs inconsistent (noisy) cases.'
      },
      {
        step: 4,
        title: 'Evaluate Residuals r = AX − b',
        description: 'Inspect how each equation deviates at different candidate estimates, keeping residuals distinct from raw distance errors εᵢ.'
      },
      {
        step: 5,
        title: 'Minimize ‖AX − b‖₂² via Householder QR',
        description: 'Solve for X* using computeHouseholderQR without explicit matrix inversion or normal equations, checking rank and conditioning.'
      },
      {
        step: 6,
        title: 'Normal Equations & Pseudoinverse',
        description: 'Derive AᵀAX = Aᵀb progressively, inspect AᵀA and Aᵀb, introduce A⁺ = (AᵀA)⁻¹Aᵀ (computed via QR), and verify A⁺b = X*.'
      },
      {
        step: 7,
        title: 'Comparison & Multi-Satellite Lab',
        description: 'Compare 3-satellite vs 4-satellite estimates and experiment with 2 to 12 satellites, noisy outliers, and rank-deficient geometries.'
      }
    ],
    symbols: [
      { symbol: '\\varepsilon_i', name: 'Measurement Error', meaning: 'Perturbation added to true distance dᵢ (in range units).' },
      { symbol: 'A, b', name: 'Subtracted Linear System', meaning: '(N−1)×2 coefficient matrix and right-hand-side vector.' },
      { symbol: '\\mathbf{r} = AX - b', name: 'Residual Vector', meaning: 'Algebraic mismatch of each subtracted linear equation (squared-range units).' },
      { symbol: 'A^{+}', name: 'Moore–Penrose Pseudoinverse', meaning: 'Generalized inverse (2×(N−1)) for full-column-rank systems.' },
      { symbol: 'X^{*}', name: 'Least-Squares Estimate', meaning: 'Minimizer of ‖AX − b‖₂² computed via Householder QR.' }
    ]
  }
};

export const GPS_PHASE1_SPEC = {
  unitsAndAssumptions: {
    abstractCoordinateUnits:
      'Used in positionVectors.js and singleSatellite.js (e.g., S1 = (4, 4), r = 3). Intentionally kept distinct from physical metres.',
    physicalSIUnits:
      'Used in signalTravelTime.js: metres (m), seconds (s), milliseconds (ms), microseconds (us), nanoseconds (ns), and c = 299,792,458 m/s.',
    assumptions:
      'Introductory educational model assumes synchronized satellite/receiver clocks and ideal straight-line signal propagation. Relativistic corrections are deferred to a future curriculum stage.'
  },
  functions: {
    positionVectors: [
      'createPositionVector(x, y, label?) -> { x, y, label? }',
      'updatePositionVector(vector, nextX, nextY) -> { x, y, label? }',
      'subtractVectors(target, origin) -> { x, y }',
      'calculateDisplacementVector(fromPosition, toPosition) -> { x, y }',
      'l2Norm(vector) -> number',
      'calculateEuclideanDistance(positionA, positionB) -> number'
    ],
    signalTravelTime: [
      'convertTime(value, fromUnit, toUnit) -> number',
      'distanceFromTravelTime(elapsedTime, unit?) -> number (metres)',
      'travelTimeFromDistance(distanceMeters, outputUnit?) -> number',
      'distanceErrorFromTimingError(timingError, unit?) -> number (metres)',
      'analyzeTimingError(timingError?, unit?) -> TimingErrorBreakdown'
    ],
    singleSatellite: [
      'getCircleEquation(satellite?, distance?) -> CircleEquation',
      'pointOnCircleAtAngle(satellite?, distance?, angleRadians?) -> CirclePoint',
      'generateCirclePoints(satellite?, distance?, numPoints?) -> CirclePoint[]',
      'isPointOnLocus(receiverPosition, satellite?, expectedDistance?, tolerance?) -> LocusCheck',
      'verifyReferencePositions(satellite?, expectedDistance?, positions?, tolerance?) -> ReferenceVerification'
    ]
  },
  testCoverage:
    'Covered by GPSLens/test/gpsMath.test.mjs: vector subtraction, L2 norm / Euclidean distance, zero distance, negative coordinates, immutable position updates, s/ms/us/ns conversions, d = c * Δt, 1 us timing error (~299.79 m), circle generation, all 4 reference positions A/B/C/D, zero/negative distances, and non-finite/invalid input rejection.'
};
