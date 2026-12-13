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
    slug: 'gps-trilateration',
    title: 'Multiple Satellites & Trilateration',
    shortTitle: 'Trilateration',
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
  }
];

export const GPS_VISIBLE_FEATURES = GPS_FEATURES.filter((f) => !f.hidden);
export const GPS_VISIBLE_CATEGORIES = GPS_CATEGORIES.filter(
  (cat) => !cat.hidden && GPS_VISIBLE_FEATURES.some((f) => f.category === cat.id)
);

export const GPS_COMING_SOON = [
  {
    id: 'gps-relativity-future',
    code: 'GPS 05',
    title: 'Relativistic Clock Effects (Planned)',
    formula: '\\Delta t_{\\text{rel}} \\text{ (Future Curriculum)}',
    category: 'GPSLens • Future Module',
    description:
      'Reserved architectural slot for future lessons connecting orbital velocity and gravitational potential to GPS clock drift.',
    iconName: 'Activity'
  }
];
