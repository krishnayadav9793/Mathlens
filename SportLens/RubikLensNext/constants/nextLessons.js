import {
  Target,
  Search,
  Sparkles,
  Grid,
  ScanEye,
  Contrast,
  Palette,
  Scale
} from 'lucide-react';

export const NEXT_MODULES = [
  {
    id: 'module-1',
    label: 'Module 1: Foundations (Existing)',
    shortLabel: 'Module 1 (1–8)',
    description: 'Original Steps 1–8 from SportLens/RubikLens (preserved read-only).'
  },
  {
    id: 'module-2',
    label: 'Module 2: From Transformations to Prediction',
    shortLabel: 'Module 2 (2 Steps)',
    description: 'Predict resulting configurations and solve inverse problems (S′ = TS).'
  },
  {
    id: 'module-3',
    label: 'Module 3: Pattern Recognition & Symmetry',
    shortLabel: 'Module 3 (6 Steps)',
    description: 'Generate patterns, binary masks, Hadamard products, difference matrices, and multicolor matching.'
  }
];

export const MODULE_2_STEPS = [
  {
    id: 1,
    moduleId: 'module-2',
    shortTitle: '1. Predict Result',
    title: 'Module 2 • Step 1: Predict the Resulting Configuration',
    icon: Target,
    basicSummary:
      'Before revealing the answer, predict where every sticker moves after a known rotation — first on a single 3×3 face, then on a full Rubik’s Cube.',
    advancedSummary:
      'Apply the rotation operator T to the initial state S mentally to predict S′ = TS on both a 3×3 face and coupled 6-face matrices before verification.'
  },
  {
    id: 2,
    moduleId: 'module-2',
    shortTitle: '2. Identify Unknown Move',
    title: 'Module 2 • Step 2: Can We Identify the Unknown Transformation?',
    icon: Search,
    basicSummary:
      'Given a starting state and a final state, figure out which turn (or short sequence of turns) connects them.',
    advancedSummary:
      'Solve the inverse problem: given S and S′ with S′ = TS, find a valid operator T in the move group. Multiple equivalent sequences may be valid.'
  }
];

export const MODULE_3_STEPS = [
  {
    id: 1,
    moduleId: 'module-3',
    shortTitle: '1. Generate Patterns',
    title: 'Module 3 • Step 1: Generate Different Patterns on the Rubik’s Cube',
    icon: Sparkles,
    basicSummary:
      'Replay valid move sequences from a solved cube to generate classic patterns like Checkerboard, Six Spots, Stripes, Cube-in-a-Cube, and Superflip.',
    advancedSummary:
      'Observe how deterministic sequences of elementary quarter-turns produce globally symmetric configurations across all six 3×3 face matrices.'
  },
  {
    id: 2,
    moduleId: 'module-3',
    shortTitle: '2. Binary Masks',
    title: 'Module 3 • Step 2: Represent and Identify Patterns Mathematically',
    icon: Grid,
    basicSummary:
      'Turn a target color into a 1/0 grid (B), multiply element-by-element with a pattern mask (P), and measure how many required positions are covered.',
    advancedSummary:
      'Compute the Hadamard product H = B ⊙ P, Frobenius inner product s = Σᵢⱼ BᵢⱼPᵢⱼ, and coverage score S = 100 · s / Σᵢⱼ Pᵢⱼ.'
  },
  {
    id: 3,
    moduleId: 'module-3',
    shortTitle: '3. Single-Color Match',
    title: 'Module 3 • Step 3: Single Color Pattern Recognition',
    icon: ScanEye,
    basicSummary:
      'Discover why 100% coverage isn’t enough! Subtract D = B − P to catch extra (+1) and missing (−1) target-color stickers.',
    advancedSummary:
      'Contrast three 100%-coverage cases using the difference matrix D = B − P, establishing exact single-color mask equality iff D = 0₃ₓ₃.'
  },
  {
    id: 4,
    moduleId: 'module-3',
    shortTitle: '4. Two-Color Pattern',
    title: 'Module 3 • Step 4: Detect a Complete Two-Color Pattern',
    icon: Contrast,
    basicSummary:
      'Check both colors in a two-color pattern using complementary masks so background colors can’t sneak in undetected.',
    advancedSummary:
      'Construct P₂ = J − P₁, extract B₁ and B₂, and verify simultaneous zero difference matrices D₁ = B₁ − P₁ = 0 and D₂ = B₂ − P₂ = 0.'
  },
  {
    id: 5,
    moduleId: 'module-3',
    shortTitle: '5. Multicolor Pattern',
    title: 'Module 3 • Step 5: From Single-Color to Multicolor Pattern Recognition',
    icon: Palette,
    basicSummary:
      'Match patterns with 3 or more colors using one mask per color — or by subtracting the full reference matrix D = A − P directly.',
    advancedSummary:
      'Compare per-color binary mask residuals against direct label subtraction D = A − P, emphasizing that color IDs are categorical labels, not distances.'
  },
  {
    id: 6,
    moduleId: 'module-3',
    shortTitle: '6. Compare Methods',
    title: 'Module 3 • Step 6: Compare Pattern Recognition Methods',
    icon: Scale,
    basicSummary:
      'Toggle between binary masks and direct subtraction, see why systematic math helps on larger grids, and test rotated/flipped pattern matching.',
    advancedSummary:
      'Contrast mask decomposition with direct matrix comparison, discuss large-grid scaling, and test D₄ rotation/reflection invariance with mismatch counts.'
  }
];
