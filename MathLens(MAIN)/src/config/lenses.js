import { Grid, Trophy, Palette, Sparkles, Compass } from 'lucide-react';

export const LENSES = [
  {
    id: 'matrix',
    name: 'MatrixLens',
    shortName: 'MatrixLens',
    tagline: 'Pixels, Transforms & Ray Optics',
    description:
      'Explore 8-bit grayscale grids, RGB tensors, 2D coordinate transforms, matrix inverses, determinants, and ray optics.',
    icon: Grid,
    accent: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'sports',
    name: 'SportLens',
    shortName: 'SportLens',
    tagline: 'Games & Sports Linear Algebra',
    description:
      'Analyze Rubik’s Cube rotation groups, Carrom board displacement vectors, and Tic-Tac-Toe game matrices through interactive game labs.',
    icon: Trophy,
    accent: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'art',
    name: 'ArtLens',
    shortName: 'ArtLens',
    tagline: 'Symmetry, Color & Patterns',
    description:
      'Explore 2 × N coordinate geometry matrices for shapes, spirals, and floral patterns, alongside upcoming tessellations and Fourier labs.',
    icon: Palette,
    accent: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'gps',
    name: 'GPSLens',
    shortName: 'GPSLens',
    tagline: 'Vectors, Signal Time & Trilateration',
    description:
      'Explore 2D position vectors, speed-of-light signal travel time, single-satellite circle loci, and multi-satellite trilateration.',
    icon: Compass,
    accent: 'var(--accent-primary, #C59B67)'
  }
];

export const VISIBLE_LENSES = LENSES.filter((l) => !l.hidden);

export function isLensVisible(lensId) {
  return VISIBLE_LENSES.some((l) => l.id === lensId);
}

export const ALL_LENS_TAB = {
  id: 'all',
  name: 'All Lenses',
  shortName: 'All',
  icon: Sparkles
};

export function getLensMeta(lensId) {
  return LENSES.find((l) => l.id === lensId) || LENSES[0];
}
