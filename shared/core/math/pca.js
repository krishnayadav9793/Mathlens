/**
 * Principal Component Analysis (PCA) Foundations Engine
 * Pure functions covering all 6 Geometric Intuition steps:
 *  1. 1D Mean & Sample Variance
 *  2. 2D Sample Covariance
 *  3. 2x2 Covariance Matrix C
 *  4. Mean Centring (Ac) & C = (1 / (n - 1)) * Ac^T * Ac
 *  5. Directional Variance & Orthogonal Projection onto unit vector u(theta)
 *  6. Eigenvalues & Orthogonal Eigenvectors (C v = lambda v)
 */

export const DEFAULT_PCA_1D = [1, 2, 3, 4, 5];

/**
 * Exact 2D dataset from PCA Geometric Intuition specification:
 * X = [1, 2, 3, 4, 5], Y = [2, 3, 3, 5, 7]
 * Mean = (3, 4), Var(X) = 2.5, Var(Y) = 4, Cov(X,Y) = 3
 * Eigenvalues: lambda1 ≈ 6.342 (theta ≈ 52.0°), lambda2 ≈ 0.158 (theta ≈ 142.0°)
 */
export const DEFAULT_PCA_2D = [
  [1, 2],
  [2, 3],
  [3, 3],
  [4, 5],
  [5, 7]
];

export const PCA_2D_PRESETS = {
  pdfDataset: {
    id: 'pdfDataset',
    label: 'PDF Dataset (X=[1..5], Y=[2,3,3,5,7])',
    points: DEFAULT_PCA_2D
  },
  positive: {
    id: 'positive',
    label: 'Positive Covariance',
    points: [
      [1, 1],
      [2, 2],
      [3, 3],
      [4, 4],
      [5, 5]
    ]
  },
  negative: {
    id: 'negative',
    label: 'Negative Covariance',
    points: [
      [1, 5],
      [2, 4],
      [3, 3],
      [4, 2],
      [5, 1]
    ]
  },
  zeroSymmetric: {
    id: 'zeroSymmetric',
    label: 'Zero Cov (Diagonal C)',
    points: [
      [1, 3],
      [3, 5],
      [3, 3],
      [3, 1],
      [5, 3]
    ]
  },
  zeroNonlinear: {
    id: 'zeroNonlinear',
    label: 'Zero Cov (Nonlinear U-Curve)',
    points: [
      [1, 4],
      [2, 1],
      [3, 0],
      [4, 1],
      [5, 4]
    ]
  }
};

export function roundStat(val, decimals = 3) {
  const factor = 10 ** decimals;
  const r = Math.round(val * factor) / factor;
  return Object.is(r, -0) ? 0 : r;
}

export function formatStat(val, decimals = 2) {
  const r = roundStat(val, decimals);
  return Number.isInteger(r) ? String(r) : r.toFixed(decimals).replace(/\.?0+$/, '');
}

export function computeMean(values = []) {
  if (!values.length) return 0;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return sum / values.length;
}

/**
 * Sample variance: (1 / (n - 1)) * sum((x_i - mean)^2)
 */
export function computeSampleVariance(values = []) {
  const n = values.length;
  if (n < 2) return 0;
  const mean = computeMean(values);
  const sumSq = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  return sumSq / (n - 1);
}

/**
 * Sample covariance: (1 / (n - 1)) * sum((x_i - meanX)(y_i - meanY))
 */
export function computeSampleCovariance(xs = [], ys = []) {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  const meanX = computeMean(xs.slice(0, n));
  const meanY = computeMean(ys.slice(0, n));
  let sumProd = 0;
  for (let i = 0; i < n; i++) {
    sumProd += (xs[i] - meanX) * (ys[i] - meanY);
  }
  return sumProd / (n - 1);
}

export function analyze1D(values = []) {
  const mean = computeMean(values);
  const variance = computeSampleVariance(values);
  const stdDev = Math.sqrt(variance);
  const rows = values.map((x, idx) => {
    const dev = x - mean;
    return {
      index: idx,
      x,
      deviation: dev,
      squaredDeviation: dev * dev
    };
  });

  return {
    n: values.length,
    mean,
    variance,
    stdDev,
    rows
  };
}

/**
 * Centers 2D points around (meanX, meanY).
 */
export function centerPoints(points = []) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const meanX = computeMean(xs);
  const meanY = computeMean(ys);
  const centeredPoints = points.map((p) => [p[0] - meanX, p[1] - meanY]);
  return {
    meanX,
    meanY,
    centeredPoints
  };
}

/**
 * Computes C = (1 / (n - 1)) * Ac^T * Ac directly from centred n x 2 matrix Ac.
 */
export function computeCovarianceFromCentered(centeredPoints = []) {
  const n = centeredPoints.length;
  if (n < 2) {
    return [
      [0, 0],
      [0, 0]
    ];
  }
  let sXX = 0;
  let sXY = 0;
  let sYY = 0;
  for (const [xc, yc] of centeredPoints) {
    sXX += xc * xc;
    sXY += xc * yc;
    sYY += yc * yc;
  }
  const denom = n - 1;
  return [
    [sXX / denom, sXY / denom],
    [sXY / denom, sYY / denom]
  ];
}

/**
 * Analytical eigendecomposition of a 2x2 symmetric covariance matrix C:
 * C = [[a, b], [b, d]], returning lambda1 >= lambda2 and unit eigenvectors v1, v2
 * with angles normalized into [0, 180) degrees.
 */
export function computeEigenDecomposition2x2(matrix) {
  const a = matrix[0][0];
  const b = matrix[0][1];
  const d = matrix[1][1];

  const trace = a + d;
  const det = a * d - b * b;
  const halfDiff = (a - d) / 2;
  const disc = Math.sqrt(Math.max(0, halfDiff * halfDiff + b * b));

  const lambda1 = trace / 2 + disc;
  const lambda2 = Math.max(0, trace / 2 - disc);

  let v1 = [1, 0];
  if (Math.abs(b) > 1e-10) {
    const vx = lambda1 - d;
    const vy = b;
    const len = Math.hypot(vx, vy) || 1;
    v1 = [vx / len, vy / len];
  } else if (d > a) {
    v1 = [0, 1];
  }

  // Canonicalize v1 into [0, 180) degrees (upper half-plane, or +x if horizontal)
  if (v1[1] < -1e-10 || (Math.abs(v1[1]) <= 1e-10 && v1[0] < 0)) {
    v1 = [-v1[0], -v1[1]];
  }

  // Orthogonal complement rotated +90 deg, also canonicalized into [0, 180)
  let v2 = [-v1[1], v1[0]];
  if (v2[1] < -1e-10 || (Math.abs(v2[1]) <= 1e-10 && v2[0] < 0)) {
    v2 = [-v2[0], -v2[1]];
  }

  const toDegUpper = ([vx, vy]) => {
    let deg = (Math.atan2(vy, vx) * 180) / Math.PI;
    if (deg < 0) deg += 180;
    if (deg >= 180) deg -= 180;
    return deg;
  };

  const angle1Deg = toDegUpper(v1);
  const angle2Deg = toDegUpper(v2);
  const dotProduct = v1[0] * v2[0] + v1[1] * v2[1];

  return {
    lambda1,
    lambda2,
    v1,
    v2,
    angle1Deg,
    angle2Deg,
    dotProduct,
    varianceExplained1: trace > 1e-10 ? lambda1 / trace : 1,
    varianceExplained2: trace > 1e-10 ? lambda2 / trace : 0
  };
}

/**
 * Projects centered points onto unit vector u = [cos(theta), sin(theta)].
 * Computes both sample variance of projected scalars p_i and u^T C u.
 */
export function projectPointsOntoAngle(centeredPoints = [], covarianceMatrix, angleDeg = 0) {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  const projections = centeredPoints.map(([xc, yc]) => xc * ux + yc * uy);
  const projectedCoords = projections.map((p) => [p * ux, p * uy]);
  const projectedVariance = computeSampleVariance(projections);

  // Quadratic form: u^T C u
  const c00 = covarianceMatrix[0][0];
  const c01 = covarianceMatrix[0][1];
  const c10 = covarianceMatrix[1][0];
  const c11 = covarianceMatrix[1][1];
  const quadraticFormVariance =
    ux * (c00 * ux + c01 * uy) + uy * (c10 * ux + c11 * uy);

  return {
    angleDeg,
    unitVector: [ux, uy],
    projections,
    projectedCoords,
    projectedVariance,
    quadraticFormVariance
  };
}

/**
 * Sweeps angle theta from 0 to 180 degrees to chart u^T C u.
 */
export function computeVarianceSweep(covarianceMatrix, stepDeg = 2) {
  const samples = [];
  const c00 = covarianceMatrix[0][0];
  const c01 = covarianceMatrix[0][1];
  const c11 = covarianceMatrix[1][1];

  let maxSample = { angleDeg: 0, variance: -Infinity };
  let minSample = { angleDeg: 0, variance: Infinity };

  for (let deg = 0; deg <= 180; deg += stepDeg) {
    const rad = (deg * Math.PI) / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const variance = ux * ux * c00 + 2 * ux * uy * c01 + uy * uy * c11;
    const sample = { angleDeg: deg, variance };
    samples.push(sample);
    if (variance > maxSample.variance) maxSample = sample;
    if (variance < minSample.variance) minSample = sample;
  }

  return {
    samples,
    maxSample,
    minSample
  };
}

export function analyze2D(points = []) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const { meanX, meanY, centeredPoints } = centerPoints(points);
  const varX = computeSampleCovariance(xs, xs);
  const varY = computeSampleCovariance(ys, ys);
  const covXY = computeSampleCovariance(xs, ys);
  const covarianceMatrix = [
    [varX, covXY],
    [covXY, varY]
  ];
  const centeredCovarianceMatrix = computeCovarianceFromCentered(centeredPoints);
  const eigen = computeEigenDecomposition2x2(covarianceMatrix);

  const rows = points.map((p, idx) => {
    const dx = p[0] - meanX;
    const dy = p[1] - meanY;
    const product = dx * dy;
    let signX = 'Zero';
    if (dx > 1e-9) signX = 'Positive';
    else if (dx < -1e-9) signX = 'Negative';

    let signY = 'Zero';
    if (dy > 1e-9) signY = 'Positive';
    else if (dy < -1e-9) signY = 'Negative';

    let meaning = 'At Mean';
    if (signX === 'Positive' && signY === 'Positive') meaning = 'Both above their means';
    else if (signX === 'Negative' && signY === 'Negative') meaning = 'Both below their means';
    else if (signX !== 'Zero' && signY !== 'Zero') meaning = 'Opposite directions';

    return {
      index: idx,
      x: p[0],
      y: p[1],
      dx,
      dy,
      product,
      signX,
      signY,
      meaning
    };
  });

  return {
    n: points.length,
    meanX,
    meanY,
    varX,
    varY,
    covXY,
    centeredPoints,
    covarianceMatrix,
    centeredCovarianceMatrix,
    ...eigen,
    pc1: eigen.v1,
    varianceExplained: eigen.varianceExplained1,
    rows
  };
}
