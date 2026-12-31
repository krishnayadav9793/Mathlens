import { Grid, PlusCircle, CheckSquare, Layers, Sigma, ScanSearch, RotateCw, Shapes} from "lucide-react";

export const BOARD_SIZES = [3, 5, 10];

export const PLACEMENT_MODES = [
  { id: "cycle", label: "Cycle (X / O / 0)" },
  { id: "X", label: "Place X (+1)" },
  { id: "O", label: "Place O (−1)" },
  { id: "clear", label: "Erase (0)" },
];

export const TICTAC_STEPS = [
  {
    id: 1,
    shortTitle: "1. Symbols → Matrix",
    title: "Module I — Step 1: From Symbols to Matrices",
    objective: "Represent discrete board symbols (X, O, Empty) as signed entries inside an n × n numerical matrix.",
    formula: "A \\in \\{-1, 0, +1\\}^{n \\times n}, \\quad X = +1, \\; O = -1, \\; \\text{Empty} = 0",
    icon: Grid,
    basicSummary:
      "Place X (+1), O (−1), or Empty (0) on an editable 3×3, 5×5, or 10×10 board and watch every cell update its exact row–column entry in matrix A.",
    advancedSummary:
      "Encode an n × n game board as a signed integer matrix A ∈ {−1, 0, +1}ⁿˣⁿ where every visual coordinate (r, c) maps one-to-one onto matrix entry Aᵣ,c.",
  },
  {
    id: 2,
    shortTitle: "2. Matrix Addition",
    title: "Module I — Step 2: Represent Game Moves Through Matrix Addition",
    objective: "Decompose sequential board turns into sparse move matrices added onto the zero matrix A₀.",
    formula: "A_n = A_0 + \\sum_{i=1}^{n} M_i",
    icon: PlusCircle,
    basicSummary:
      "Begin from the empty zero matrix A₀ and watch each move create a sparse matrix Mᵢ that adds element-by-element onto the running board state.",
    advancedSummary:
      "Model board transitions as Aₖ = Aₖ₋₁ + Mₖ where each sparse delta matrix Mₖ modifies one coordinate (r, c), building the sequential transition A₀ → A₁ → A₂.",
  },
  {
    id: 3,
    shortTitle: "3. Construct Pattern Masks",
    title: "Module II — Step 1: Identify & Construct All Eight Winning Pattern Masks",
    objective: "Encode horizontal, vertical, and diagonal winning lines mathematically as binary indicator matrices.",
    formula: "P_1, \\dots, P_8 \\in \\{0, 1\\}^{3 \\times 3}",
    icon: CheckSquare,
    basicSummary:
      "Construct each binary winning mask (P₁–P₈ for 3 rows, 3 columns, and 2 diagonals) by selecting target cells on an empty grid and verifying the binary matrix.",
    advancedSummary:
      "Build binary pattern masks P₁–P₈ spanning all eight 3×3 winning lines with cell-level feedback comparing candidate selections against the exact indicator mask.",
  },
  {
    id: 4,
    shortTitle: "4. Three Detection Methods",
    title: "Module II — Step 2: Detect a Pattern Using Three Mathematical Methods",
    objective: "Relate direct cell matching, Hadamard products (A ∘ P), and vector dot products (pᵀx).",
    formula: "s = p^T x = \\sum_{i,j} A_{ij} P_{ij} = \\sum_{i,j} (A \\circ P)_{ij}",
    icon: Layers,
    basicSummary:
      "Evaluate an editable 3×3 board using Direct Matching, Hadamard Product (B = A ∘ P), and Vector Dot Product (s = pᵀx), and distinguish open vs. blocked scores.",
    advancedSummary:
      "Verify the Frobenius inner product equivalence between element-wise Hadamard summation and row-wise vector dot product while separating equal-score blocked lines from open lines.",
  },
  {
    id: 5,
    shortTitle: "5. Matrix–Vector (Wx)",
    title: "Module III — Step 3: Detect All Patterns Simultaneously via s = Wx",
    objective: "Stack all vectorized pattern masks into a fixed matrix W so one product evaluates every line.",
    formula: "x = \\operatorname{vec}_r(A), \\quad s = Wx \\quad (W_{3\\times 3} \\in \\mathbb{R}^{8 \\times 9}, \\; W_{5\\times 5} \\in \\mathbb{R}^{12 \\times 25})",
    icon: Sigma,
    basicSummary:
      "Flatten board A row-by-row into column vector x = vecᵣ(A), keep all winning masks fixed inside W, and compute all pattern scores at once via s = Wx across 3×3 and 5×5.",
    advancedSummary:
      "Combine all winning line inner products into s = Wx where predefined template matrix W stays invariant under board edits while x = vecᵣ(A) and score vector s update live.",
  },
  {
    id: 6,
    shortTitle: "6. Sliding Masks",
    title: "Step 4: Detect Smaller Patterns in Larger Matrices Using Sliding Masks",
    objective: "Sweep a compact pattern kernel across all valid sub-windows of a larger matrix to localize matches.",
    formula: "s(r, c) = \\sum_{i,j} (S_{r,c} \\circ K)_{ij}",
    icon: ScanSearch,
    basicSummary:
      "Move a small pattern mask step-by-step across a larger editable grid to inspect each extracted submatrix, compute its inner-product score, and locate matching motifs.",
    advancedSummary:
      "Perform a 2D sliding-window Frobenius inner-product scan across valid anchors (r, c) in a larger grid to build a spatial score map and highlight matched subregions.",
  }, 

  {
    id: 7,
    shortTitle: "7. Custom Patterns",
    title: "Step 4.6: Construct Your Own Pattern Masks",
    objective:
      "Create arbitrary binary masks and detect their occurrences in a larger input matrix using sliding cross-correlation.",
    formula:
      "s(r,c)=Σ A(r+i,c+j)P(i,j)",
    icon: ScanSearch,
    basicSummary:
      "Build an L-shape or your own mask, edit the input matrix, and inspect every location where the pattern occurs.",
    advancedSummary:
      "Use a custom binary kernel and valid 2D cross-correlation to produce a response matrix. A score of ± the mask's nonzero-cell count indicates a complete match.",
  },

  {
  id: 8,
  shortTitle: "8. Rotations & Reflections",
  title: "Step 8: Detect Patterns Under Rotation and Reflection",
  objective:
    "Generate rotated and reflected pattern masks using matrix transformations and use them to detect patterns in different orientations.",
  formula:
    "P_{90}=P^TJ,\\quad P_{180}=JPJ,\\quad P_{270}=JP^T",
  icon: RotateCw,
  basicSummary:
    "Rotate and reflect your custom pattern, inspect how its cells rearrange, and scan a larger matrix for every orientation.",
  advancedSummary:
    "Apply transpose and reversal-matrix operations to generate the dihedral transformations of a pattern and compare their cross-correlation response matrices.",
},
{
  id: 9,
  shortTitle: "9. Symmetry & Invariance",
  title: "Step 9: Explore Symmetry and Invariance in Pattern Recognition",
  objective:
    "Understand why rotations and reflections do not always produce eight distinct patterns and identify redundant transformations.",
  formula:
    "|Orb(P)|=\\frac{8}{|Stab(P)|}",
  icon: Shapes,
  basicSummary:
    "Explore how symmetric patterns can look identical after transformations and count how many unique versions remain.",
  advancedSummary:
    "Determine the stabilizer and orbit of a binary pattern under the eight transformations of the square's dihedral group D4.",
},
];

