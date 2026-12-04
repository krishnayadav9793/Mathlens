import React from 'react';
import { NavLink } from 'react-router-dom';
import { Box, Sun, Moon, GraduationCap, Binary } from 'lucide-react';
import { GAMES_REGISTRY } from '../../constants/gamesRegistry';

export default function TopNavbar({ theme, onToggleTheme, level, onToggleLevel }) {
  const isAdvanced = level === 'advanced';

  return (
    <header className="sportlens-topbar">
      <div className="sportlens-topbar-inner">
        <div className="sportlens-nav-left">
          <NavLink to="/" className="sportlens-brand">
            <Box size={18} aria-hidden="true" />
            <span>SportLens</span>
          </NavLink>

          <nav className="sportlens-nav-links" aria-label="SportLens games">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `sportlens-nav-link ${isActive ? 'active' : ''}`}
            >
              All Games
            </NavLink>
            {GAMES_REGISTRY.map((game) => (
              <NavLink
                key={game.id}
                to={game.path}
                className={({ isActive }) => `sportlens-nav-link ${isActive ? 'active' : ''}`}
              >
                {game.title}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sportlens-controls">
          <button
            type="button"
            onClick={onToggleLevel}
            className="sportlens-ctrl-btn"
            title="Toggle between Basic and Advanced explanations"
          >
            {isAdvanced ? <Binary size={14} aria-hidden="true" /> : <GraduationCap size={14} aria-hidden="true" />}
            <span>{isAdvanced ? 'Advanced Mode' : 'Basic Mode'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="sportlens-ctrl-btn"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
