/**
 * CarromLens Core Mathematical Engine
 * Pure vector operations for the 10x10 Cartesian Carrom Board.
 * Reuses vector arithmetic and norms from shared/core/math.
 */

import { add, subtract, scale, normalize, dot, vectorAngle } from '../../../shared/core/math/qrDecomposition.js';
import { l2Norm } from '../../../shared/core/math/vectorNorms.js';
import { transformPoint } from '../../../shared/core/math/transforms.js';
import { get2DRotationMatrix } from '../../RubikLens/utils/rubikCube.js';

export const BOARD_MIN = 0;
export const BOARD_MAX = 10;
export const BOARD_SIZE = 10;

export const CARROM_POCKETS = [
  { id: 'P1', label: 'P1', position: [0, 10], corner: 'Top-Left' },
  { id: 'P2', label: 'P2', position: [10, 10], corner: 'Top-Right' },
  { id: 'P3', label: 'P3', position: [0, 0], corner: 'Bottom-Left' },
  { id: 'P4', label: 'P4', position: [10, 0], corner: 'Bottom-Right' }
];

export const INITIAL_COIN_POS = [4, 4];
export const INITIAL_STRIKER_POS = [7, 1];
export const INITIAL_DISPLACEMENT = [2, 1];
export const INITIAL_ROTATION_VECTOR = [1, 0];
export const Y_AXIS_VECTOR = [0, 1];

export const ZERO_DISTANCE_EPSILON = 1e-9;

/**
 * Clamps a single coordinate scalar within [BOARD_MIN, BOARD_MAX] without forcing integer rounding.
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clampBoardCoord(value, min = BOARD_MIN, max = BOARD_MAX) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Rounds a coordinate to the specified decimal precision (avoiding -0).
 * @param {number} value
 * @param {number} decimals
 * @returns {number}
 */
export function roundCoord(value, decimals = 1) {
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Clamps a 2D vector [x, y] to stay inside the 10x10 carrom board [0, 10] x [0, 10].
 * @param {[number, number]} vec
 * @param {number|null} snapDecimals
 * @returns {[number, number]}
 */
export function clampVectorToBoard(vec, snapDecimals = null) {
  const x = clampBoardCoord(vec[0]);
  const y = clampBoardCoord(vec[1]);
  if (snapDecimals !== null) {
    return [roundCoord(x, snapDecimals), roundCoord(y, snapDecimals)];
  }
  return [x, y];
}

/**
 * Formats a coordinate number cleanly (e.g. 4 instead of 4.0, or up to maxDecimals).
 * @param {number} value
 * @param {number} maxDecimals
 * @returns {string}
 */
export function formatBoardNumber(value, maxDecimals = 2) {
  if (!Number.isFinite(value)) return '0';
  const rounded = roundCoord(value, maxDecimals);
  return Number.isInteger(rounded) ? String(rounded) : String(Number(rounded.toFixed(maxDecimals)));
}

/**
 * Computes Step 2 striker-to-coin direction analysis:
 * - d = C - S
 * - ||d||_2 = sqrt(dx^2 + dy^2)
 * - d_hat = d / ||d||_2 (safely null when ||d||_2 < epsilon)
 * @param {[number, number]} coin
 * @param {[number, number]} striker
 * @returns {{
 *   displacement: [number, number],
 *   distance: number,
 *   unitVector: [number, number] | null,
 *   isZeroDistance: boolean
 * }}
 */
export function computeDirectionAnalysis(coin, striker) {
  const displacement = subtract(coin, striker);
  const distance = l2Norm(displacement);
  const isZeroDistance = distance < ZERO_DISTANCE_EPSILON;
  const unitVector = isZeroDistance ? null : normalize(displacement, ZERO_DISTANCE_EPSILON);

  return {
    displacement,
    distance,
    unitVector,
    isZeroDistance
  };
}

/**
 * Computes the closed-form position C_n = C_0 + n * deltaR.
 * @param {[number, number]} initialCoin
 * @param {[number, number]} deltaR
 * @param {number} stepCount
 * @returns {[number, number]}
 */
export function computeNthPosition(initialCoin, deltaR, stepCount) {
  const totalDisplacement = scale(deltaR, stepCount);
  return add(initialCoin, totalDisplacement);
}

/**
 * Advances the coin by one displacement step: C_{n+1} = C_n + deltaR,
 * clamped to the 10x10 board boundaries.
 * @param {[number, number]} currentCoin
 * @param {[number, number]} deltaR
 * @returns {{
 *   rawNext: [number, number],
 *   nextPosition: [number, number],
 *   wasClamped: boolean,
 *   canAdvance: boolean
 * }}
 */
export function stepCoinPosition(currentCoin, deltaR) {
  const rawNext = add(currentCoin, deltaR);
  const nextPosition = clampVectorToBoard(rawNext, 2);
  const wasClamped =
    Math.abs(rawNext[0] - nextPosition[0]) > 1e-6 ||
    Math.abs(rawNext[1] - nextPosition[1]) > 1e-6;
  const canAdvance =
    Math.abs(nextPosition[0] - currentCoin[0]) > 1e-6 ||
    Math.abs(nextPosition[1] - currentCoin[1]) > 1e-6;

  return {
    rawNext,
    nextPosition,
    wasClamped,
    canAdvance
  };
}

/**
 * Checks whether a 2D point lies within the 10x10 carrom board [0, 10] x [0, 10]
 * within a small floating-point tolerance.
 * @param {[number, number]} vec
 * @param {number} tol
 * @returns {boolean}
 */
export function isWithinBoard(vec, tol = ZERO_DISTANCE_EPSILON) {
  return (
    Number.isFinite(vec[0]) &&
    Number.isFinite(vec[1]) &&
    vec[0] >= BOARD_MIN - tol &&
    vec[0] <= BOARD_MAX + tol &&
    vec[1] >= BOARD_MIN - tol &&
    vec[1] <= BOARD_MAX + tol
  );
}

/**
 * Snaps tiny floating-point noise near 0 or 10 back onto the exact boundary value.
 * @param {[number, number]} vec
 * @param {number} tol
 * @returns {[number, number]}
 */
function snapNearBoundary(vec, tol = ZERO_DISTANCE_EPSILON) {
  const snapScalar = (v) => {
    if (Math.abs(v) < tol) return 0;
    if (Math.abs(v - BOARD_MIN) < tol) return BOARD_MIN;
    if (Math.abs(v - BOARD_MAX) < tol) return BOARD_MAX;
    return v;
  };
  return [snapScalar(vec[0]), snapScalar(vec[1])];
}

/**
 * Finds the exact point on the [0, 10] x [0, 10] boundary where ray `origin + t * delta`
 * (for t in (0, 1]) exits the board. Returns null if `origin + delta` is inside the board.
 * @param {[number, number]} origin
 * @param {[number, number]} delta
 * @returns {[number, number] | null}
 */
export function getBoardExitPoint(origin, delta) {
  const target = add(origin, delta);
  if (isWithinBoard(target)) return null;

  let tMin = 1;
  const checkAxis = (p, d) => {
    if (Math.abs(d) < ZERO_DISTANCE_EPSILON) return;
    if (d < 0) {
      const t = (BOARD_MIN - p) / d;
      if (t >= 0 && t < tMin) tMin = t;
    } else if (d > 0) {
      const t = (BOARD_MAX - p) / d;
      if (t >= 0 && t < tMin) tMin = t;
    }
  };

  checkAxis(origin[0], delta[0]);
  checkAxis(origin[1], delta[1]);

  const exit = add(origin, scale(delta, Math.max(0, Math.min(1, tMin))));
  return clampVectorToBoard(snapNearBoundary(exit));
}

/**
 * Computes the rotated displacement vector d_theta = R(theta) * d0
 * reusing get2DRotationMatrix (rubikCube.js) and transformPoint (transforms.js).
 * @param {[number, number]} baseVector
 * @param {number} angleDeg
 * @returns {{
 *   rotationMatrix: number[][],
 *   rotatedVector: [number, number]
 * }}
 */
export function computeRotatedDisplacement(baseVector, angleDeg) {
  const rotationMatrix = get2DRotationMatrix(angleDeg);
  const rawRotated = transformPoint(rotationMatrix, baseVector);
  const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
  const rotatedVector = [clean(rawRotated[0]), clean(rawRotated[1])];
  return {
    rotationMatrix,
    rotatedVector
  };
}

/**
 * Computes successive positions C_n = C_0 + n * d_theta without clamping out-of-bounds
 * positions onto invalid board coordinates; stops visual placement at the board boundary.
 * @param {[number, number]} initialCoin
 * @param {[number, number]} rotatedVector
 * @param {number} stepCount
 * @returns {{
 *   steps: Array<{ step: number, position: [number, number], inBounds: boolean }>,
 *   validPositions: Array<[number, number]>,
 *   firstOutOfBoundsStep: { step: number, position: [number, number], inBounds: boolean } | null,
 *   boundaryExitPoint: [number, number] | null,
 *   hasOutOfBounds: boolean
 * }}
 */
export function computeRotatedTrajectory(initialCoin, rotatedVector, stepCount) {
  const safeCount = Math.max(0, Math.floor(stepCount));
  const steps = [];
  const validPositions = [];
  let firstOutOfBoundsStep = null;
  let stopped = false;

  for (let n = 0; n <= safeCount; n++) {
    const rawPos = n === 0 ? [...initialCoin] : computeNthPosition(initialCoin, rotatedVector, n);
    const pos = snapNearBoundary(rawPos);
    const inBounds = isWithinBoard(pos);
    const entry = { step: n, position: pos, inBounds };
    steps.push(entry);

    if (!stopped && inBounds) {
      validPositions.push(pos);
    } else if (!stopped && !inBounds) {
      stopped = true;
      firstOutOfBoundsStep = entry;
    }
  }

  let boundaryExitPoint = null;
  if (firstOutOfBoundsStep && validPositions.length > 0) {
    const lastValid = validPositions[validPositions.length - 1];
    boundaryExitPoint = getBoardExitPoint(lastValid, rotatedVector);
  }

  return {
    steps,
    validPositions,
    firstOutOfBoundsStep,
    boundaryExitPoint,
    hasOutOfBounds: firstOutOfBoundsStep !== null
  };
}

/**
 * Returns a human-readable quadrant or axis description for a 2D direction vector.
 * @param {number} dx
 * @param {number} dy
 * @param {number} tol
 * @returns {string}
 */
export function getDirectionQuadrant(dx, dy, tol = ZERO_DISTANCE_EPSILON) {
  const zeroX = Math.abs(dx) < tol;
  const zeroY = Math.abs(dy) < tol;
  if (zeroX && zeroY) return 'At Pocket (0 distance)';
  if (zeroY) return dx > 0 ? 'Positive x-axis (+x)' : 'Negative x-axis (−x)';
  if (zeroX) return dy > 0 ? 'Positive y-axis (+y)' : 'Negative y-axis (−y)';
  if (dx > 0 && dy > 0) return 'Quadrant I (+x, +y)';
  if (dx < 0 && dy > 0) return 'Quadrant II (−x, +y)';
  if (dx < 0 && dy < 0) return 'Quadrant III (−x, −y)';
  return 'Quadrant IV (+x, −y)';
}

/**
 * Step 5: Computes direction vectors d_i = P_i - C, L2 distances ||d_i||_2,
 * unit direction vectors d_hat_i = d_i / ||d_i||_2, and atan2 angles for all 4 pockets.
 * Reuses computeDirectionAnalysis (subtract, l2Norm, normalize).
 * @param {[number, number]} coinPos
 */
export function computeAllPocketDirections(coinPos) {
  const rawList = CARROM_POCKETS.map((pocket) => {
    const analysis = computeDirectionAnalysis(pocket.position, coinPos);
    const { displacement, distance, unitVector, isZeroDistance } = analysis;

    let angleRad = null;
    let angleDeg = null;
    let angleCCWDeg = null;
    if (!isZeroDistance) {
      angleRad = Math.atan2(displacement[1], displacement[0]);
      const deg = (angleRad * 180) / Math.PI;
      angleDeg = Math.abs(deg) < 1e-10 ? 0 : deg;
      const ccw = ((angleDeg % 360) + 360) % 360;
      angleCCWDeg = Math.abs(ccw - 360) < 1e-10 || Math.abs(ccw) < 1e-10 ? 0 : ccw;
    }

    return {
      ...pocket,
      displacement,
      distance,
      unitVector,
      isZeroDistance,
      angleRad,
      angleDeg,
      angleCCWDeg,
      quadrant: getDirectionQuadrant(displacement[0], displacement[1])
    };
  });

  const minDistance = Math.min(...rawList.map((p) => p.distance));
  const maxDistance = Math.max(...rawList.map((p) => p.distance));

  const pockets = rawList.map((p) => ({
    ...p,
    isNearest: Math.abs(p.distance - minDistance) <= 1e-6,
    isLongest: Math.abs(p.distance - maxDistance) <= 1e-6
  }));

  return {
    pockets,
    nearestIds: pockets.filter((p) => p.isNearest).map((p) => p.id),
    longestIds: pockets.filter((p) => p.isLongest).map((p) => p.id),
    minDistance,
    maxDistance
  };
}

/**
 * Step 6: Identifies the best-aligned pocket(s) for movement angle theta using
 * d_theta = [cos theta, sin theta] (via Step 4 computeRotatedDisplacement),
 * pocket unit vectors d_hat_i (via Step 5 computeAllPocketDirections),
 * and dot product / acos alignment (via shared dot and vectorAngle).
 * @param {[number, number]} coinPos
 * @param {number} angleDeg
 */
export function computePocketAlignments(coinPos, angleDeg) {
  const { rotatedVector: dTheta } = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, angleDeg);
  const { pockets: pocketDirs } = computeAllPocketDirections(coinPos);

  const enriched = pocketDirs.map((pocket) => {
    if (pocket.isZeroDistance || !pocket.unitVector) {
      return {
        ...pocket,
        dotProduct: null,
        phiRad: null,
        phiDeg: null
      };
    }

    const dotVal = dot(pocket.unitVector, dTheta);
    const { rad, deg, cos } = vectorAngle(pocket.unitVector, dTheta);
    return {
      ...pocket,
      dotProduct: Math.abs(dotVal) < 1e-10 ? 0 : cos,
      phiRad: rad,
      phiDeg: Math.abs(deg) < 1e-10 ? 0 : deg
    };
  });

  const valid = enriched.filter((p) => !p.isZeroDistance && p.dotProduct !== null);
  const maxDot = valid.length > 0 ? Math.max(...valid.map((p) => p.dotProduct)) : null;
  const minPhiDeg = valid.length > 0 ? Math.min(...valid.map((p) => p.phiDeg)) : null;

  const pockets = enriched.map((p) => ({
    ...p,
    isBestAligned:
      !p.isZeroDistance &&
      p.dotProduct !== null &&
      maxDot !== null &&
      Math.abs(p.dotProduct - maxDot) <= 1e-6
  }));

  const atPocket = pockets.find((p) => p.isZeroDistance);

  return {
    dTheta,
    pockets,
    bestPocketIds: pockets.filter((p) => p.isBestAligned).map((p) => p.id),
    maxDot,
    minPhiDeg,
    coinAtPocketId: atPocket ? atPocket.id : null
  };
}

/**
 * Step 7: Evaluates whether a coin at `coinPos` moving along `d_theta`
 * will enter each pocket given effective capture radius `captureRadius`.
 * Computes:
 * - d_i = P_i - C
 * - d_parallel_i = (d_i . d_theta) d_theta
 * - d_perp_i = d_i - d_parallel_i
 * - h_i = ||d_perp_i||_2
 * - Entry requires h_i <= r AND d_i . d_theta > 0 (ahead of coin), or C = P_i.
 * @param {[number, number]} coinPos
 * @param {number} angleDeg
 * @param {number} captureRadius
 */
export function computePocketEntryAnalysis(coinPos, angleDeg, captureRadius = 0.6) {
  const { rotatedVector: dTheta } = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, angleDeg);
  const { pockets: pocketDirs } = computeAllPocketDirections(coinPos);
  const safeRadius = Math.max(0, Number.isFinite(captureRadius) ? captureRadius : 0);

  const pockets = pocketDirs.map((pocket) => {
    const d = pocket.displacement;
    const projScalar = dot(d, dTheta);
    const dParallel = scale(dTheta, projScalar);
    const dPerp = subtract(d, dParallel);
    const perpDistance = l2Norm(dPerp);
    const closestPointOnRay = add(coinPos, dParallel);
    const isAhead = projScalar > ZERO_DISTANCE_EPSILON;
    const withinRadius = perpDistance <= safeRadius + 1e-9;

    let status = 'misses';
    if (pocket.isZeroDistance) {
      status = 'at-pocket';
    } else if (isAhead && withinRadius) {
      status = 'enters';
    } else if (!isAhead && withinRadius) {
      status = 'misses-behind';
    }

    return {
      ...pocket,
      projScalar,
      dParallel,
      dPerp,
      perpDistance,
      closestPointOnRay,
      isAhead,
      withinRadius,
      canEnter: pocket.isZeroDistance || (isAhead && withinRadius),
      status
    };
  });

  return {
    dTheta,
    captureRadius: safeRadius,
    pockets,
    enteringPocketIds: pockets.filter((p) => p.canEnter).map((p) => p.id)
  };
}

export const REFLECTION_MATRICES = {
  vertical: [
    [-1, 0],
    [0, 1]
  ],
  horizontal: [
    [1, 0],
    [0, -1]
  ],
  corner: [
    [-1, 0],
    [0, -1]
  ]
};

/**
 * Multiplies two 2x2 matrices: C = A * B.
 * @param {number[][]} A
 * @param {number[][]} B
 * @returns {number[][]}
 */
export function multiplyMatrices2x2(A, B) {
  const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
  return [
    [clean(A[0][0] * B[0][0] + A[0][1] * B[1][0]), clean(A[0][0] * B[0][1] + A[0][1] * B[1][1])],
    [clean(A[1][0] * B[0][0] + A[1][1] * B[1][0]), clean(A[1][0] * B[0][1] + A[1][1] * B[1][1])]
  ];
}

/**
 * Module 2, Step 1: Reflects unit direction d_theta across a vertical or horizontal boundary.
 * @param {number} angleDeg
 * @param {'vertical'|'horizontal'|'corner'} boundaryType
 */
export function computeBoundaryReflection(angleDeg, boundaryType = 'vertical') {
  const { rotatedVector: dTheta } = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, angleDeg);
  const matrix = REFLECTION_MATRICES[boundaryType] || REFLECTION_MATRICES.vertical;
  const rawReflected = transformPoint(matrix, dTheta);
  const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
  const reflectedVector = [clean(rawReflected[0]), clean(rawReflected[1])];

  return {
    dTheta,
    matrix,
    boundaryType,
    reflectedVector
  };
}

/**
 * Module 2, Step 2 helper: Finds the first forward (t > 0) intersection of
 * ray C(t) = origin + t * dir with the [0, 10] x [0, 10] board boundaries.
 * Handles corner collisions when x and y boundaries are reached simultaneously.
 * @param {[number, number]} origin
 * @param {[number, number]} dir
 */
export function findFirstBoundaryIntersection(origin, dir) {
  const [x0, y0] = origin;
  const [dx, dy] = dir;
  const candidates = [];

  if (dx < -ZERO_DISTANCE_EPSILON) {
    candidates.push({ t: (BOARD_MIN - x0) / dx, axis: 'vertical', side: 'Left (x = 0)' });
  } else if (dx > ZERO_DISTANCE_EPSILON) {
    candidates.push({ t: (BOARD_MAX - x0) / dx, axis: 'vertical', side: 'Right (x = 10)' });
  }

  if (dy < -ZERO_DISTANCE_EPSILON) {
    candidates.push({ t: (BOARD_MIN - y0) / dy, axis: 'horizontal', side: 'Bottom (y = 0)' });
  } else if (dy > ZERO_DISTANCE_EPSILON) {
    candidates.push({ t: (BOARD_MAX - y0) / dy, axis: 'horizontal', side: 'Top (y = 10)' });
  }

  const forward = candidates.filter((c) => c.t > 1e-7);
  if (forward.length === 0) return null;

  const tMin = Math.min(...forward.map((c) => c.t));
  const simultaneous = forward.filter((c) => Math.abs(c.t - tMin) <= 1e-6);
  const hitVertical = simultaneous.some((c) => c.axis === 'vertical');
  const hitHorizontal = simultaneous.some((c) => c.axis === 'horizontal');

  let boundaryType = 'vertical';
  let reflectionMatrix = REFLECTION_MATRICES.vertical;
  let boundaryLabel = simultaneous[0].side;

  if (hitVertical && hitHorizontal) {
    boundaryType = 'corner';
    reflectionMatrix = REFLECTION_MATRICES.corner;
    boundaryLabel = `Corner (${simultaneous.map((s) => s.side).join(' & ')})`;
  } else if (hitHorizontal) {
    boundaryType = 'horizontal';
    reflectionMatrix = REFLECTION_MATRICES.horizontal;
    boundaryLabel = simultaneous.find((s) => s.axis === 'horizontal').side;
  }

  const rawStrike = add(origin, scale(dir, tMin));
  const strikePoint = clampVectorToBoard(snapNearBoundary(rawStrike));
  const rawAfter = transformPoint(reflectionMatrix, dir);
  const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
  const reflectedDir = [clean(rawAfter[0]), clean(rawAfter[1])];

  return {
    t: tMin,
    strikePoint,
    boundaryType,
    boundaryLabel,
    reflectionMatrix,
    reflectedDir
  };
}

/**
 * Module 2, Step 2: Computes the first boundary strike B and post-reflection trajectory.
 * @param {[number, number]} origin
 * @param {number} angleDeg
 */
export function computeSingleReboundTrajectory(origin, angleDeg) {
  const { rotatedVector: dTheta } = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, angleDeg);
  const hit = findFirstBoundaryIntersection(origin, dTheta);
  if (!hit) {
    return {
      origin,
      dTheta,
      hit: null,
      afterPoint: null
    };
  }
  const nextHit = findFirstBoundaryIntersection(hit.strikePoint, hit.reflectedDir);
  return {
    origin,
    dTheta,
    hit,
    afterPoint: nextHit ? nextHit.strikePoint : null
  };
}

/**
 * Module 2, Step 3: Computes up to `maxReflections` successive boundary intersections,
 * tracking each strike point, direction vector, reflection matrix, and cumulative matrix.
 * @param {[number, number]} origin
 * @param {number} angleDeg
 * @param {number} maxReflections
 */
export function computeMultiReboundTrajectory(origin, angleDeg, maxReflections = 4) {
  const { rotatedVector: dTheta } = computeRotatedDisplacement(INITIAL_ROTATION_VECTOR, angleDeg);
  const count = Math.max(1, Math.min(12, Math.floor(maxReflections)));

  let currentPos = [...origin];
  let currentDir = [...dTheta];
  let cumulativeMatrix = [
    [1, 0],
    [0, 1]
  ];
  const segments = [];

  for (let i = 1; i <= count; i++) {
    const hit = findFirstBoundaryIntersection(currentPos, currentDir);
    if (!hit) break;

    cumulativeMatrix = multiplyMatrices2x2(hit.reflectionMatrix, cumulativeMatrix);
    segments.push({
      index: i,
      from: currentPos,
      to: hit.strikePoint,
      t: hit.t,
      boundaryType: hit.boundaryType,
      boundaryLabel: hit.boundaryLabel,
      reflectionMatrix: hit.reflectionMatrix,
      dirBefore: currentDir,
      dirAfter: hit.reflectedDir,
      cumulativeMatrix
    });

    currentPos = hit.strikePoint;
    currentDir = hit.reflectedDir;
  }

  return {
    origin,
    dTheta,
    segments,
    finalDirection: currentDir,
    finalCumulativeMatrix: cumulativeMatrix
  };
}

/**
 * Module 3, Step 1: Evaluates a sequence of 'V' (vertical) and 'H' (horizontal)
 * reflection matrices applied to `baseVec = [a, b]`.
 * Reuses REFLECTION_MATRICES, multiplyMatrices2x2, and transformPoint.
 * @param {[number, number]} baseVec
 * @param {Array<'V'|'H'>} sequence
 */
export function evaluateReflectionSequence(baseVec, sequence = []) {
  let cumulativeMatrix = [
    [1, 0],
    [0, 1]
  ];
  let currentVec = [...baseVec];
  let vCount = 0;
  let hCount = 0;
  const stages = [];

  sequence.forEach((op, idx) => {
    const type = op === 'H' ? 'horizontal' : 'vertical';
    if (type === 'vertical') vCount += 1;
    else hCount += 1;

    const matrix = REFLECTION_MATRICES[type];
    cumulativeMatrix = multiplyMatrices2x2(matrix, cumulativeMatrix);
    const rawNext = transformPoint(matrix, currentVec);
    const clean = (v) => (Math.abs(v) < 1e-10 ? 0 : v);
    currentVec = [clean(rawNext[0]), clean(rawNext[1])];

    stages.push({
      step: idx + 1,
      op,
      type,
      matrix,
      cumulativeMatrix,
      vector: currentVec
    });
  });

  const isIdentity = vCount % 2 === 0 && hCount % 2 === 0;
  const isNegativeIdentity = vCount % 2 === 1 && hCount % 2 === 1;

  return {
    baseVec,
    sequence,
    vCount,
    hCount,
    vParity: vCount % 2 === 0 ? 'even' : 'odd',
    hParity: hCount % 2 === 0 ? 'even' : 'odd',
    cumulativeMatrix,
    finalVector: currentVec,
    isIdentity,
    isNegativeIdentity,
    stages
  };
}

/**
 * Module 3, Step 2: Computes multi-rebound trajectory and checks whether
 * the coin returns to C0 with the same direction d0 (complete state periodicity).
 * @param {[number, number]} origin
 * @param {number} angleDeg
 * @param {number} maxReflections
 */
export function analyzeTrajectoryPeriodicity(origin, angleDeg, maxReflections = 12) {
  const trajectory = computeMultiReboundTrajectory(origin, angleDeg, maxReflections);
  const { dTheta, segments } = trajectory;

  let periodicAtStep = null;
  for (const seg of segments) {
    // Check if segment passes through `origin` with `dirBefore === dTheta` (after step 1)
    if (seg.index > 1) {
      const toOrigin = subtract(origin, seg.from);
      const tProj = dot(toOrigin, seg.dirBefore);
      if (tProj > 1e-4 && tProj < seg.t - 1e-4) {
        const closest = add(seg.from, scale(seg.dirBefore, tProj));
        const distToOrigin = l2Norm(subtract(closest, origin));
        const dirDiff = l2Norm(subtract(seg.dirBefore, dTheta));
        if (distToOrigin < 1e-3 && dirDiff < 1e-3) {
          periodicAtStep = seg.index - 1;
          break;
        }
      }
    }
    const atOrigin = l2Norm(subtract(seg.to, origin)) < 1e-3;
    const sameDir = l2Norm(subtract(seg.dirAfter, dTheta)) < 1e-3;
    if (atOrigin && sameDir) {
      periodicAtStep = seg.index;
      break;
    }
  }

  return {
    ...trajectory,
    isPeriodicWithinWindow: periodicAtStep !== null,
    periodicAtStep
  };
}

function gcdInt(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

/**
 * Module 3, Step 3: Computes unfolded-board periodicity prediction using
 * equivalent initial-state lattice points C_{p,q} = [x0 + 20p, y0 + 20q].
 * @param {[number, number]} origin
 * @param {{ kind: 'rational'|'irrational'|'numeric', p?: number, q?: number, value?: number, label?: string }} slopeSpec
 */
export function predictUnfoldedPeriodicity(origin, slopeSpec) {
  const [x0, y0] = origin;

  if (slopeSpec.kind === 'irrational') {
    const val = slopeSpec.value;
    const angleDeg = (Math.atan(val) * 180) / Math.PI;
    return {
      classification: 'non-periodic',
      slopeValue: val,
      slopeLabel: slopeSpec.label || String(val),
      angleDeg,
      p: null,
      q: null,
      verticalReflections: null,
      horizontalReflections: null,
      totalReflections: null,
      targetLatticePoint: null
    };
  }

  if (slopeSpec.kind === 'numeric') {
    const val = Number(slopeSpec.value);
    const angleDeg = Number.isFinite(val) ? (Math.atan(val) * 180) / Math.PI : 90;
    return {
      classification: 'inconclusive',
      slopeValue: val,
      slopeLabel: Number.isFinite(val) ? String(val) : 'Undefined (Vertical)',
      angleDeg,
      p: null,
      q: null,
      verticalReflections: null,
      horizontalReflections: null,
      totalReflections: null,
      targetLatticePoint: null
    };
  }

  // Exact rational slope m = q / p
  const rawP = Math.round(slopeSpec.p ?? 1);
  const rawQ = Math.round(slopeSpec.q ?? 0);

  if (rawP === 0 && rawQ === 0) {
    return {
      classification: 'inconclusive',
      slopeValue: 0,
      slopeLabel: '0/0 (Undefined)',
      angleDeg: 0,
      p: 0,
      q: 0,
      verticalReflections: 0,
      horizontalReflections: 0,
      totalReflections: 0,
      targetLatticePoint: null
    };
  }

  if (rawP === 0) {
    const q = rawQ > 0 ? 1 : -1;
    return {
      classification: 'periodic',
      slopeValue: Infinity,
      slopeLabel: 'Undefined (Vertical)',
      angleDeg: q > 0 ? 90 : 270,
      p: 0,
      q,
      verticalReflections: 0,
      horizontalReflections: 2,
      totalReflections: 2,
      targetLatticePoint: [x0, y0 + 20 * q]
    };
  }

  const g = gcdInt(rawP, rawQ);
  const p = rawP / g;
  const q = rawQ / g;
  const slopeValue = q / p;
  const angleDeg = ((Math.atan2(q, p) * 180) / Math.PI + 360) % 360;
  const verticalReflections = 2 * Math.abs(p);
  const horizontalReflections = 2 * Math.abs(q);

  return {
    classification: 'periodic',
    slopeValue,
    slopeLabel: q === 0 ? '0' : p === 1 ? `${q}` : `${q}/${p}`,
    angleDeg,
    p,
    q,
    verticalReflections,
    horizontalReflections,
    totalReflections: verticalReflections + horizontalReflections,
    targetLatticePoint: [x0 + 20 * p, y0 + 20 * q]
  };
}

export {
  add as addVectors,
  subtract as subtractVectors,
  scale as scaleVector,
  l2Norm,
  transformPoint,
  get2DRotationMatrix,
  dot,
  vectorAngle
};
