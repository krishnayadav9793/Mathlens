import React from 'react';
import TopNavbar from './components/layout/TopNavbar';
import AppRoutes from './routes';
import { useTheme } from './hooks/useTheme';
import { useLearnerLevel } from './hooks/useLearnerLevel';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { level, toggleLevel } = useLearnerLevel();

  return (
    <div className="min-h-screen flex flex-col">
      <TopNavbar
        theme={theme}
        onToggleTheme={toggleTheme}
        level={level}
        onToggleLevel={toggleLevel}
      />

      <main className="flex-1 w-full pb-12">
        <AppRoutes level={level} />
      </main>
    </div>
  );
}
