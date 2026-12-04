import React from 'react';
import Step1Grayscale from './labs/Step1Grayscale';
import Step2CellEditing from './labs/Step2CellEditing';
import Step3ScalarBrightness from './labs/Step3ScalarBrightness';
import Step4SingleRGBPixel from './labs/Step4SingleRGBPixel';
import Step5RGBMatrices from './labs/Step5RGBMatrices';
import Step6RGBScalarMult from './labs/Step6RGBScalarMult';
import Step7ImageTransforms from './labs/Step7ImageTransforms';
import Step8MatrixAddition from './labs/Step8MatrixAddition';
import Step9MatrixSubtraction from './labs/Step9MatrixSubtraction';
import Step10FindWhatChanged from './labs/Step10FindWhatChanged';
import Step11ImageInversionXRay from './labs/Step11ImageInversionXRay';
import Step12DeterminantVisualizer from './labs/Step12DeterminantVisualizer';
import Step13MatrixInverse from './labs/Step13MatrixInverse';
import Step14MatrixInverseZoom from './labs/Step14MatrixInverseZoom';
import Step15MatrixMultiplicationShadows from './labs/Step15MatrixMultiplicationShadows';
import Step16MyImageMyMatrix from './labs/Step16MyImageMyMatrix';
import Step17RayOptics from './labs/Step17RayOptics';
import Step18Eigenvalues from './labs/Step18Eigenvalues';
import Step19MatrixRank from './labs/Step19MatrixRank';
import Step20LinearSystems from './labs/Step20LinearSystems';
import Step21VectorNorms from './labs/Step21VectorNorms';
import Step22QRDecomposition from './labs/Step22QRDecomposition';
import Step23QRMatrixNorms from './labs/Step23QRMatrixNorms';
import Step24PCA from './labs/Step24PCA';

const STEP_COMPONENTS = {
  1: Step1Grayscale,
  2: Step2CellEditing,
  3: Step3ScalarBrightness,
  4: Step4SingleRGBPixel,
  5: Step5RGBMatrices,
  6: Step6RGBScalarMult,
  7: Step7ImageTransforms,
  8: Step8MatrixAddition,
  9: Step9MatrixSubtraction,
  10: Step10FindWhatChanged,
  11: Step11ImageInversionXRay,
  12: Step12DeterminantVisualizer,
  13: Step13MatrixInverse,
  14: Step14MatrixInverseZoom,
  15: Step15MatrixMultiplicationShadows,
  16: Step16MyImageMyMatrix,
  17: Step17RayOptics,
  18: Step18Eigenvalues,
  19: Step19MatrixRank,
  20: Step20LinearSystems,
  21: Step21VectorNorms,
  22: Step22QRDecomposition,
  23: Step23QRMatrixNorms,
  24: Step24PCA
};

export function MatrixLabView({ stepNumber = 1, onSelectStep }) {
  const StepComponent = STEP_COMPONENTS[Number(stepNumber)] || Step1Grayscale;
  return <StepComponent onSelectStep={onSelectStep} />;
}
