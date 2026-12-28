/**
 * LogoLens Module Documentation
 * Placeholder stubs populated progressively in Phases 3–7.
 */

const createStubDoc = (code, title, category, oneLiner, formula) => ({
  code,
  title,
  category,
  oneLiner,
  formula,
  formulaDisplay: oneLiner,
  whatIsThis: `${title} is part of the LogoLens interactive curriculum exploring typography, linear transformations, negative space, and topology.`,
  whyNeedIt:
    'Understanding letters, numbers, and logos through matrices turns visual design choices into exact, reversible mathematical operations.',
  subsections: [],
  howItWorks: []
});

export const GLYPH_MATRICES_DOCUMENTATION = createStubDoc(
  'Logo 01',
  'Module 1: Represent Every Letter Using a Matrix',
  'LogoLens • Typography & Coordinates',
  'Encode letters A–Z as 2 × N coordinate matrices paired with explicit edge connectivity lists.',
  'A = \\begin{bmatrix} x_1 & \\cdots & x_n \\\\ y_1 & \\cdots & y_n \\end{bmatrix}'
);

export const GLYPH_TRANSFORMS_DOCUMENTATION = createStubDoc(
  'Logo 02',
  'Module 2: Transforming Letters into Artistic Designs',
  'LogoLens • Linear Transformations',
  'Apply scaling, rotation, reflection, and shearing matrices and inspect commutativity and area preservation.',
  "A' = R(\\theta)\\,H\\,M\\,S\\,A"
);

export const LETTER_LOGOS_DOCUMENTATION = createStubDoc(
  'Logo 03',
  'Module 3: From Letters to Letter-Based Logos',
  'LogoLens • Monograms & Shadows',
  'Combine reflected, rotated, shadowed, and concatenated letter matrices to build letter-based logos.',
  "A_2 = M_y A + t\\mathbf{1}^T, \\quad L = [A_1 \\mid A_2]"
);

export const SPLIT_WORDS_DOCUMENTATION = createStubDoc(
  'Logo A',
  'Activity: SPLIT — Matrix Partitioning & Recovery',
  'LogoLens • Binary Matrices',
  'Partition binary word matrices horizontally, diagonally, or into bands and reconstruct via inverse translations.',
  "B_i' = B_i + T_i\\mathbf{1}^T"
);

export const WAVE_WORDS_DOCUMENTATION = createStubDoc(
  'Logo B',
  'Activity: WAVE — Sinusoidal Translation & Rotation',
  'LogoLens • Parametric Curves',
  'Position and orient letters along a sinusoidal curve using the local derivative slope.',
  'y = a\\sin(kx+\\phi), \\quad \\theta_i = \\tan^{-1}[ak\\cos(kx_i+\\phi)]'
);

export const NUMBER_LOGOS_DOCUMENTATION = createStubDoc(
  'Logo 04',
  'Module 4: From Numbers to Creative Logos',
  'LogoLens • Numerals & Brand Marks',
  'Represent digits 0–9 as matrices, relate them through transforms, and combine letters and numbers.',
  "N' = S_x R(90^\\circ)N_8, \\quad F' = H_x F"
);

export const SHAPE_LOGOS_DOCUMENTATION = createStubDoc(
  'Logo 05',
  'Module 5: From Geometrical Shapes to Symbol Logos',
  'LogoLens • Shape Primitives',
  'Generate minimal symbol logos from geometric shape matrices using scaling, translation, and rotational symmetry.',
  'A_k = S_k A + t\\mathbf{1}^T'
);

export const NEGATIVE_SPACE_DOCUMENTATION = createStubDoc(
  'Logo 06',
  'Module 6: The Art of Negative Space in Logo Design',
  'LogoLens • Binary Masking',
  'Craft negative-space emblems with matrix subtraction, addition, union, and the Hadamard product.',
  'L = A - A \\odot H'
);

export const TOPOLOGY_BASICS_DOCUMENTATION = createStubDoc(
  'Logo 07',
  'Module 7: Discovering Topology via Letters & Numbers',
  'LogoLens • Betti Numbers',
  'Classify letters, digits, and shapes by connected components (β₀), holes (β₁), and Euler characteristic χ.',
  't = (\\beta_0, \\beta_1), \\quad \\chi = \\beta_0 - \\beta_1'
);

export const TOPOLOGY_LOGOS_DOCUMENTATION = createStubDoc(
  'Logo 08',
  'Module 8: Understanding & Designing Logos via Topology',
  'LogoLens • Transitions & Persistence',
  'Study topological transitions, persistent homology barcodes, and inverse topology logo challenges.',
  'd > 2r \\implies \\beta_0: 1 \\to 2'
);

export const FAMOUS_LOGOS_DOCUMENTATION = createStubDoc(
  'Logo 09',
  'Module 9: Mathematics Behind Famous Logos & Upload Lab',
  'LogoLens • Case Studies',
  'Deconstruct iconic logos mathematically or upload your own logo to measure β₀, β₁, χ, and symmetry.',
  'C = O - P, \\quad C\' = CJ'
);

export const LOGO_STUDIO_DOCUMENTATION = createStubDoc(
  'Logo 10',
  'Module 10: Design Your Own Logo Studio',
  'LogoLens • Capstone Studio',
  'Compose multi-layer logos under symmetry and Betti-number constraints with PNG/SVG export.',
  '(\\beta_0, \\beta_1) = (\\beta_0^*, \\beta_1^*)'
);

export const LOGO_DOCUMENTATION = {
  'glyph-matrices': GLYPH_MATRICES_DOCUMENTATION,
  'glyph-transforms': GLYPH_TRANSFORMS_DOCUMENTATION,
  'letter-logos': LETTER_LOGOS_DOCUMENTATION,
  'split-words': SPLIT_WORDS_DOCUMENTATION,
  'wave-words': WAVE_WORDS_DOCUMENTATION,
  'number-logos': NUMBER_LOGOS_DOCUMENTATION,
  'shape-logos': SHAPE_LOGOS_DOCUMENTATION,
  'negative-space': NEGATIVE_SPACE_DOCUMENTATION,
  'topology-basics': TOPOLOGY_BASICS_DOCUMENTATION,
  'topology-logos': TOPOLOGY_LOGOS_DOCUMENTATION,
  'famous-logos': FAMOUS_LOGOS_DOCUMENTATION,
  'logo-studio': LOGO_STUDIO_DOCUMENTATION
};
