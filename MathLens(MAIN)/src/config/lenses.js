import { Grid, Trophy, Palette, Sparkles } from 'lucide-react';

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
    hidden: true,
    tagline: 'Games & Sports Linear Algebra',
    description:
      'Analyze Rubik’s Cube rotation groups and Carrom board displacement vectors through interactive game labs.',
    icon: Trophy,
    accent: 'var(--accent-primary, #C59B67)'
  },
  {
    id: 'art',
    name: 'ArtLens',
    shortName: 'ArtLens',
    hidden: true,
    tagline: 'Symmetry, Color & Patterns',
    description:
      'Upcoming creative linear algebra modules covering tessellations, color mixing spaces, and Fourier line art.',
    icon: Palette,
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
