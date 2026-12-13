
import {
  vectorizeRowWise,
  getThreeByThreePatterns,
  getSlidingPatterns,
  buildPatternMatrix,
  multiplyMatrixVector,
  detectAllPatterns,
  dotProduct,
} from "../math/module3Math";

describe("Module 3 Mathematics", () => {
  test("vectorizes a matrix row-wise", () => {
    const A = [
      [1, 1, 0],
      [-1, 0, -1],
      [0, 0, 0],
    ];

    expect(vectorizeRowWise(A)).toEqual([
      1, 1, 0, -1, 0, -1, 0, 0, 0,
    ]);
  });

  test("generates exactly eight 3x3 patterns", () => {
    const patterns = getThreeByThreePatterns();

    expect(patterns).toHaveLength(8);

    patterns.forEach((pattern) => {
      expect(pattern.vector).toHaveLength(9);
      expect(pattern.vector.reduce((a, b) => a + b, 0)).toBe(3);
    });
  });

  test("constructs an 8x9 pattern matrix", () => {
    const patterns = getThreeByThreePatterns();
    const W = buildPatternMatrix(patterns);

    expect(W).toHaveLength(8);
    expect(W[0]).toHaveLength(9);
  });

  test("performs matrix-vector multiplication", () => {
    const W = [
      [1, 1, 1],
      [0, 1, 0],
    ];

    const x = [1, 1, 1];

    expect(multiplyMatrixVector(W, x)).toEqual([3, 1]);
  });

  test("matches the PDF example score vector", () => {
    const A = [
      [1, 1, 1],
      [-1, 0, -1],
      [0, 0, 0],
    ];

    const result = detectAllPatterns(A);

    expect(result.scores).toEqual([
      3, -2, 0, 0, 1, 0, 1, 1,
    ]);
  });

  test("calculates a vector dot product", () => {
    expect(dotProduct(
      [1, 1, 1],
      [1, 1, 0]
    )).toBe(2);
  });

  test("generates 48 distinct sliding patterns for 5x5", () => {
    const patterns = getSlidingPatterns(5, 3);

    expect(patterns).toHaveLength(48);

    patterns.forEach((pattern) => {
      expect(pattern.vector).toHaveLength(25);
      expect(pattern.cells).toHaveLength(3);
    });
  });

  test("constructs a 48x25 matrix for 5x5", () => {
    const patterns = getSlidingPatterns(5, 3);
    const W = buildPatternMatrix(patterns);

    expect(W).toHaveLength(48);
    expect(W[0]).toHaveLength(25);
  });
});
