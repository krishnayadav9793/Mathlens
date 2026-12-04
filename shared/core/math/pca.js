/**
 * Principal Component Analysis (PCA) Foundations Engine
 * Pure functions for 1D mean/variance and 2D covariance & principal direction.
 */

export const DEFAULT_PCA_1D = [1, 2, 3, 4, 5];

export const PCA_2D_PRESETS = {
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
    label: 'Zero Cov (Balanced)',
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

export function analyze2D(points = []) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const meanX = computeMean(xs);
  const meanY = computeMean(ys);
  const varX = computeSampleCovariance(xs, xs);
  const varY = computeSampleCovariance(ys, ys);
  const covXY = computeSampleCovariance(xs, ys);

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

  // Dominant eigenvector (PC1) of 2x2 symmetric covariance matrix [[varX, covXY], [covXY, varY]]
  const trace = varX + varY;
  const det = varX * varY - covXY * covXY;
  const disc = Math.sqrt(Math.max(0, (trace * trace) / 4 - det));
  const lambda1 = trace / 2 + disc;
  const lambda2 = Math.max(0, trace / 2 - disc);

  let pc1 = [1, 0];
  if (Math.abs(covXY) > 1e-9) {
    const vx = lambda1 - varY;
    const vy = covXY;
    const len = Math.hypot(vx, vy) || 1;
    pc1 = [vx / len, vy / len];
  } else if (varY > varX) {
    pc1 = [0, 1];
  }

  const varianceExplained = trace > 1e-9 ? lambda1 / trace : 1;

  return {
    n: points.length,
    meanX,
    meanY,
    varX,
    varY,
    covXY,
    covarianceMatrix: [
      [varX, covXY],
      [covXY, varY]
    ],
    lambda1,
    lambda2,
    pc1,
    varianceExplained,
    rows
  };
}
