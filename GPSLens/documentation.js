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
    title: 'Multiple Satellites & Trilateration',
    category: 'GPSLens • Circle Intersection',
    oneLiner:
      'Determine a unique 2D receiver position by intersecting distance circles from multiple satellites using simultaneous equations.',
    formula:
      '(x - x_1)^2 + (y - y_1)^2 = r_1^2, \\quad (x - x_2)^2 + (y - y_2)^2 = r_2^2, \\quad (x - x_3)^2 + (y - y_3)^2 = r_3^2',
    whatIsThis:
      'Trilateration determines a receiver position from known satellite coordinates and measured distances. Adding satellites one by one reduces the solution set from infinitely many points on one circle, to two intersection points for two satellites, and finally to one unique common point when a third non-collinear satellite is added.',
    whyNeedIt:
      'In the PDF reference configuration S1 = (0, 0), S2 = (6, 0), S3 = (0, 8) with distance 5 units from each, two satellites leave two candidates (3, 4) and (3, -4). A third satellite eliminates the false candidate (3, -4) and isolates (3, 4).',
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
