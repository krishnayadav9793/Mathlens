import { BookOpen, Info, Sparkles } from 'lucide-react';
import {
  MATRIX_CATEGORIES,
  MATRIX_FEATURES,
  MATRIX_MAX_VISIBLE_STEP,
  MATRIX_VISIBLE_FEATURES,
  MATRIX_VISIBLE_CATEGORIES,
  MATRIX_COMING_SOON
} from '../../../MatrixLens/registry.js';
import {
  SPORT_CATEGORIES,
  SPORT_FEATURES,
  SPORT_VISIBLE_FEATURES,
  SPORT_VISIBLE_CATEGORIES,
  SPORT_COMING_SOON
} from '../../../SportLens/registry.js';
import {
  ART_CATEGORIES,
  ART_FEATURES,
  ART_VISIBLE_FEATURES,
  ART_VISIBLE_CATEGORIES,
  ART_COMING_SOON
} from '../../../ArtLens/registry.js';
import {
  GPS_CATEGORIES,
  GPS_FEATURES,
  GPS_VISIBLE_FEATURES,
  GPS_VISIBLE_CATEGORIES,
  GPS_COMING_SOON
} from '../../../GPSLens/registry.js';
import {
  LOGO_CATEGORIES,
  LOGO_FEATURES,
  LOGO_VISIBLE_FEATURES,
  LOGO_VISIBLE_CATEGORIES,
  LOGO_COMING_SOON
} from '../../../LogoLens/registry.js';
import { resolveIcon } from '../../../shared/ui/iconMap.js';
import { isLensVisible } from './lenses.js';

const hydrateCategory = (cat) => ({
  ...cat,
  lens: cat.lens || 'matrix',
  icon: resolveIcon(cat.iconName, Sparkles)
});

const hydrateFeature = (feat) => ({
  ...feat,
  lens: feat.lens || 'matrix',
  icon: resolveIcon(feat.iconName, Sparkles)
});

export const CATEGORIES = [
  ...MATRIX_CATEGORIES.map(hydrateCategory),
  ...SPORT_CATEGORIES.map(hydrateCategory),
  ...ART_CATEGORIES.map(hydrateCategory),
  ...GPS_CATEGORIES.map(hydrateCategory),
  ...LOGO_CATEGORIES.map(hydrateCategory)
];

export const FEATURES = [
  ...MATRIX_FEATURES.map(hydrateFeature),
  ...SPORT_FEATURES.map(hydrateFeature),
  ...ART_FEATURES.map(hydrateFeature),
  ...GPS_FEATURES.map(hydrateFeature),
  ...LOGO_FEATURES.map(hydrateFeature)
];

export const MAX_VISIBLE_STEP = MATRIX_MAX_VISIBLE_STEP;

export const VISIBLE_FEATURES = [
  ...(isLensVisible('matrix') ? MATRIX_VISIBLE_FEATURES.map(hydrateFeature) : []),
  ...(isLensVisible('sports') ? SPORT_VISIBLE_FEATURES.map(hydrateFeature) : []),
  ...(isLensVisible('art') ? ART_VISIBLE_FEATURES.map(hydrateFeature) : []),
  ...(isLensVisible('gps') ? GPS_VISIBLE_FEATURES.map(hydrateFeature) : []),
  ...(isLensVisible('logo') ? LOGO_VISIBLE_FEATURES.map(hydrateFeature) : [])
];

export const VISIBLE_CATEGORIES = [
  ...(isLensVisible('matrix') ? MATRIX_VISIBLE_CATEGORIES.map(hydrateCategory) : []),
  ...(isLensVisible('sports') ? SPORT_VISIBLE_CATEGORIES.map(hydrateCategory) : []),
  ...(isLensVisible('art') ? ART_VISIBLE_CATEGORIES.map(hydrateCategory) : []),
  ...(isLensVisible('gps') ? GPS_VISIBLE_CATEGORIES.map(hydrateCategory) : []),
  ...(isLensVisible('logo') ? LOGO_VISIBLE_CATEGORIES.map(hydrateCategory) : [])
];

export const TOTAL_VISIBLE_LABS = VISIBLE_FEATURES.length;
export const TOTAL_ACTIVE_LABS = TOTAL_VISIBLE_LABS;

export const COMING_SOON_TOPICS = [
  ...MATRIX_COMING_SOON,
  ...SPORT_COMING_SOON,
  ...ART_COMING_SOON,
  ...GPS_COMING_SOON,
  ...LOGO_COMING_SOON
].map((item) => ({
  ...item,
  icon: resolveIcon(item.iconName, Sparkles)
}));

export const STATIC_PAGES = [
  { id: 'home', label: 'Home', icon: Sparkles, path: '/' },
  { id: 'learn', label: 'Learn', icon: BookOpen, path: '/learn' },
  { id: 'about', label: 'About', icon: Info, path: '/about' }
];

export function getVisibleFeaturesByLens(lensId) {
  if (!lensId || lensId === 'all') return VISIBLE_FEATURES;
  return VISIBLE_FEATURES.filter((f) => f.lens === lensId);
}

export function getVisibleCategoriesByLens(lensId) {
  if (!lensId || lensId === 'all') return VISIBLE_CATEGORIES;
  return VISIBLE_CATEGORIES.filter((c) => c.lens === lensId);
}

export function getFeatureById(id) {
  return FEATURES.find((f) => f.id === id || f.slug === id || f.labId === id) || FEATURES[0];
}

export function getFeatureByStep(stepNum) {
  const num = Number(stepNum);
  return (
    FEATURES.find((f) => f.stepNumber === num || f.legacyStepNumber === num) || FEATURES[0]
  );
}

export function getFeatureBySelection({ lens = 'matrix', step = 1, lab = null } = {}) {
  if (lens === 'sports' && isLensVisible('sports')) {
    const sportFeatures = FEATURES.filter((f) => f.lens === 'sports');
    return (
      sportFeatures.find((f) => f.id === lab || f.labId === lab || f.slug === lab) ||
      sportFeatures[0]
    );
  }
  if (lens === 'art' && isLensVisible('art')) {
    const artFeatures = FEATURES.filter((f) => f.lens === 'art');
    if (artFeatures.length === 0) {
      return {
        id: 'art-hub',
        lens: 'art',
        labId: 'art-hub',
        code: 'ArtLens',
        title: 'ArtLens — Visual Art & Geometry',
        shortTitle: 'ArtLens',
        categoryLabel: 'ArtLens'
      };
    }
    return artFeatures.find((f) => f.id === lab || f.labId === lab || f.slug === lab) || artFeatures[0];
  }
  if (lens === 'gps' && isLensVisible('gps')) {
    const gpsFeatures = FEATURES.filter((f) => f.lens === 'gps');
    return (
      gpsFeatures.find((f) => f.id === lab || f.labId === lab || f.slug === lab) ||
      gpsFeatures[0]
    );
  }
  if (lens === 'logo' && isLensVisible('logo')) {
    const logoFeatures = FEATURES.filter((f) => f.lens === 'logo');
    return (
      logoFeatures.find((f) => f.id === lab || f.labId === lab || f.slug === lab) ||
      logoFeatures[0]
    );
  }
  const clampedStep = Math.min(MAX_VISIBLE_STEP, Math.max(1, Number(step) || 1));
  return getFeatureByStep(clampedStep);
}

export function getAdjacentVisibleFeature(currentFeature, delta) {
  if (!currentFeature) return null;
  const idx = VISIBLE_FEATURES.findIndex((f) => f.id === currentFeature.id);
  if (idx === -1) return null;
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= VISIBLE_FEATURES.length) return null;
  return VISIBLE_FEATURES[nextIdx];
}

export function getAdjacentVisibleStep(stepNum, delta) {
  const matrixVisible = VISIBLE_FEATURES.filter((f) => f.lens === 'matrix');
  const idx = matrixVisible.findIndex((f) => f.stepNumber === stepNum);
  if (idx === -1) return null;
  const nextIdx = idx + delta;
  if (nextIdx < 0 || nextIdx >= matrixVisible.length) return null;
  return matrixVisible[nextIdx].stepNumber;
}
