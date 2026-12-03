import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import GamesHub from '../components/navigation/GamesHub';
import { RubricsLab } from '../games/rubrics';

export default function AppRoutes({ level }) {
  return (
    <Routes>
      <Route path="/" element={<GamesHub />} />
      <Route path="/games/rubrics/*" element={<RubricsLab level={level} />} />
      <Route path="/rubrics/*" element={<Navigate to="/games/rubrics" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
