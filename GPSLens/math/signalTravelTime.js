/**
 * GPSLens — Signal Travel Time & Speed-of-Light Distance Math
 * Operates in physical SI units (metres, seconds) and sub-second units (ms, us, ns).
 *
 * Educational Model Scope:
 * Assumes synchronized satellite/receiver clocks and ideal vacuum/straight-line signal
 * propagation (d = c * Δt). Relativistic clock corrections are intentionally omitted
 * in this introductory stage.
 */

import { assertFiniteNumber } from './positionVectors.js';

/** Exact SI speed of light in vacuum (metres per second). */
export const SPEED_OF_LIGHT_MPS = 299792458;

/** Explicit assumptions for the introductory signal-travel-time model. */
export const IDEAL_SIGNAL_ASSUMPTIONS = Object.freeze({
  synchronizedClocks: true,
  idealPropagation: true,
  relativityIncluded: false,
  note: 'Simplified educational model assuming synchronized clocks and ideal signal propagation.'
});

const UNIT_SCALE_TO_SECONDS = Object.freeze({
  s: 1,
  sec: 1,
  second: 1,
  seconds: 1,
  ms: 1e-3,
  millisecond: 1e-3,
  milliseconds: 1e-3,
  us: 1e-6,
  'µs': 1e-6,
  microsecond: 1e-6,
  microseconds: 1e-6,
  ns: 1e-9,
  nanosecond: 1e-9,
  nanoseconds: 1e-9
});

/**
 * Resolves a time unit string to its multiplier in seconds.
 * @param {string} unit
 * @returns {number}
 */
export function getTimeUnitScale(unit) {
  if (typeof unit !== 'string') {
    throw new TypeError(`Time unit must be a string (received ${String(unit)})`);
  }
  const key = unit.trim().toLowerCase();
  const scale = UNIT_SCALE_TO_SECONDS[key];
  if (scale === undefined) {
    throw new RangeError(`Unsupported time unit "${unit}". Supported: s, ms, us, ns`);
  }
  return scale;
}

/**
 * Converts a duration between seconds (s), milliseconds (ms), microseconds (us), and nanoseconds (ns).
 * @param {number} value
 * @param {string} fromUnit
 * @param {string} toUnit
 * @returns {number}
 */
export function convertTime(value, fromUnit = 's', toUnit = 's') {
  const numericValue = assertFiniteNumber(value, 'time value');
  const fromScale = getTimeUnitScale(fromUnit);
  const toScale = getTimeUnitScale(toUnit);
  if (fromScale === toScale) return numericValue;
  return (numericValue * fromScale) / toScale;
}

/**
 * Calculates physical signal travel distance in metres from elapsed travel time: d = c * Δt.
 * @param {number} elapsedTime
 * @param {string} [unit='s']
 * @returns {number} Distance in metres
 */
export function distanceFromTravelTime(elapsedTime, unit = 's') {
  const validTime = assertFiniteNumber(elapsedTime, 'elapsedTime');
  if (validTime < 0) {
    throw new RangeError(`elapsedTime must be non-negative (received ${validTime})`);
  }
  const seconds = convertTime(validTime, unit, 's');
  return SPEED_OF_LIGHT_MPS * seconds;
}

/**
 * Calculates elapsed signal travel time from physical distance in metres: Δt = d / c.
 * @param {number} distanceMeters
 * @param {string} [outputUnit='s']
 * @returns {number} Elapsed time in `outputUnit`
 */
export function travelTimeFromDistance(distanceMeters, outputUnit = 's') {
  const validDistance = assertFiniteNumber(distanceMeters, 'distanceMeters');
  if (validDistance < 0) {
    throw new RangeError(`distanceMeters must be non-negative (received ${validDistance})`);
  }
  const seconds = validDistance / SPEED_OF_LIGHT_MPS;
  return convertTime(seconds, 's', outputUnit);
}

/**
 * Calculates the physical distance error (in metres) caused by a clock timing error: Δd = c * |Δt_err|.
 * Example: a 1-microsecond timing error produces 299.792458 m (~299.79 m) of distance error.
 * @param {number} timingError
 * @param {string} [unit='us']
 * @returns {number} Distance error in metres
 */
export function distanceErrorFromTimingError(timingError, unit = 'us') {
  const validError = assertFiniteNumber(timingError, 'timingError');
  const seconds = Math.abs(convertTime(validError, unit, 's'));
  return SPEED_OF_LIGHT_MPS * seconds;
}

/**
 * Returns a structured breakdown of timing error vs. resulting distance error.
 * @param {number} [timingError=1]
 * @param {string} [unit='us']
 * @returns {{
 *   timingError: number,
 *   unit: string,
 *   timingErrorSeconds: number,
 *   distanceErrorMeters: number,
 *   distanceErrorRounded2: number,
 *   speedOfLightMps: number
 * }}
 */
export function analyzeTimingError(timingError = 1, unit = 'us') {
  const validError = assertFiniteNumber(timingError, 'timingError');
  const timingErrorSeconds = Math.abs(convertTime(validError, unit, 's'));
  const distanceErrorMeters = SPEED_OF_LIGHT_MPS * timingErrorSeconds;
  return {
    timingError: validError,
    unit,
    timingErrorSeconds,
    distanceErrorMeters,
    distanceErrorRounded2: Number(distanceErrorMeters.toFixed(2)),
    speedOfLightMps: SPEED_OF_LIGHT_MPS
  };
}
