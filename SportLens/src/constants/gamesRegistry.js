import { Box } from 'lucide-react';

export const GAMES_REGISTRY = [
  {
    id: 'rubrics',
    path: '/games/rubrics',
    title: 'RubikLens',
    subtitle: '3×3 Cube Transformations & Rotation Matrices',
    category: 'Linear Algebra & Symmetry',
    icon: Box,
    formula: "C' = R(−90°)C,  R⁴ = I",
    description:
      'Explore six coupled 3×3 numerical cube matrices, 2×2 coordinate rotation, disjoint sticker cycles, and order-4 periodicity.'
  }
];
