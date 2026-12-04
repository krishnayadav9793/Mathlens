import {
  Eye,
  Grid,
  Sun,
  Box,
  Layers,
  Sliders,
  Compass,
  Blend,
  Scissors,
  Scan,
  Activity,
  Maximize2,
  Undo2,
  ZoomIn,
  BookOpen,
  Info,
  Sparkles,
  Lock,
  FlaskConical,
  Binary,
  Cpu,
  Variable,
  FunctionSquare,
  Network,
  Zap,
  Split,
  QrCode,
  Palette,
  Trophy,
  Target
} from 'lucide-react';

export const ICON_MAP = {
  Eye,
  Grid,
  Sun,
  Box,
  Layers,
  Sliders,
  Compass,
  Blend,
  Scissors,
  Scan,
  Activity,
  Maximize2,
  Undo2,
  ZoomIn,
  BookOpen,
  Info,
  Sparkles,
  Lock,
  FlaskConical,
  Binary,
  Cpu,
  Variable,
  FunctionSquare,
  Network,
  Zap,
  Split,
  QrCode,
  Palette,
  Trophy,
  Target
};

export function resolveIcon(iconOrName, fallback = Sparkles) {
  if (typeof iconOrName === 'string') {
    return ICON_MAP[iconOrName] || fallback;
  }
  return iconOrName || fallback;
}
