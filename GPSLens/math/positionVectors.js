/**
 * GPSLens — Pure 2D Position Vector & Euclidean Distance Math
 * Framework-independent utilities operating on abstract 2D coordinate units.
 */

/**
 * Validates that a value is a finite number.
 * @param {unknown} value
 * @param {string} name
 * @returns {number}
 */
export function assertFiniteNumber(value, name = 'value') {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number (received ${String(value)})`);
  }
  return value;
}

/**
 * Normalizes a 2D vector from either `{ x, y }` or `[x, y]` into `{ x, y }`.
 * @param {{ x: number, y: number } | [number, number]} vec
 * @param {string} name
 * @returns {{ x: number, y: number, label?: string }}
 */
export function normalizeVector2D(vec, name = 'vector') {
  if (Array.isArray(vec)) {
    if (vec.length !== 2) {
      throw new TypeError(`${name} tuple must have length 2`);
    }
    return {
      x: assertFiniteNumber(vec[0], `${name}[0]`),
      y: assertFiniteNumber(vec[1], `${name}[1]`)
    };
  }

  if (vec && typeof vec === 'object') {
    const normalized = {
      x: assertFiniteNumber(vec.x, `${name}.x`),
      y: assertFiniteNumber(vec.y, `${name}.y`)
    };
    if (typeof vec.label === 'string' && vec.label.length > 0) {
      normalized.label = vec.label;
    }
    return normalized;
  }

  throw new TypeError(`${name} must be an { x, y } object or [x, y] array`);
}

/**
 * Creates a validated 2D position vector.
 * @param {number} x
 * @param {number} y
 * @param {string} [label]
 * @returns {{ x: number, y: number, label?: string }}
 */
export function createPositionVector(x, y, label) {
  const vec = {
    x: assertFiniteNumber(x, 'x'),
    y: assertFiniteNumber(y, 'y')
  };
  if (typeof label === 'string' && label.length > 0) {
    vec.label = label;
  }
  return vec;
}

/**
 * Returns a new position vector with updated coordinates (immutable for React state).
 * @param {{ x: number, y: number, label?: string }} vector
 * @param {number} nextX
 * @param {number} nextY
 * @returns {{ x: number, y: number, label?: string }}
 */
export function updatePositionVector(vector, nextX, nextY) {
  const current = normalizeVector2D(vector, 'vector');
  return createPositionVector(nextX, nextY, current.label);
}

/**
 * Vector subtraction: computes `target - origin` = (target.x - origin.x, target.y - origin.y).
 * @param {{ x: number, y: number } | [number, number]} target
 * @param {{ x: number, y: number } | [number, number]} origin
 * @returns {{ x: number, y: number }}
 */
export function subtractVectors(target, origin) {
  const t = normalizeVector2D(target, 'target');
  const o = normalizeVector2D(origin, 'origin');
  return {
    x: t.x - o.x,
    y: t.y - o.y
  };
}

/**
 * Calculates the displacement vector from `fromPosition` to `toPosition`: d = to - from.
 * @param {{ x: number, y: number } | [number, number]} fromPosition
 * @param {{ x: number, y: number } | [number, number]} toPosition
 * @returns {{ x: number, y: number }}
 */
export function calculateDisplacementVector(fromPosition, toPosition) {
  return subtractVectors(toPosition, fromPosition);
}

/**
 * Calculates the L2 (Euclidean) norm of a 2D vector: ||v||_2 = sqrt(vx^2 + vy^2).
 * Uses Math.hypot to avoid intermediate overflow/underflow.
 * @param {{ x: number, y: number } | [number, number]} vector
 * @returns {number}
 */
export function l2Norm(vector) {
  const v = normalizeVector2D(vector, 'vector');
  return Math.hypot(v.x, v.y);
}

/**
 * Calculates the Euclidean distance between two 2D positions: ||B - A||_2.
 * @param {{ x: number, y: number } | [number, number]} positionA
 * @param {{ x: number, y: number } | [number, number]} positionB
 * @returns {number}
 */
export function calculateEuclideanDistance(positionA, positionB) {
  const displacement = subtractVectors(positionB, positionA);
  return l2Norm(displacement);
}
