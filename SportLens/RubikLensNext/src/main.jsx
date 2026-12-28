import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../MathLens(MAIN)/src/index.css';
import '../../../MathLens(MAIN)/src/App.css';
import RubikLensNextApp from '../components/RubikLensNextApp.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RubikLensNextApp />
  </StrictMode>
);
