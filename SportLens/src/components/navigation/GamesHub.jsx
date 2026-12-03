import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { GAMES_REGISTRY } from '../../constants/gamesRegistry';

export default function GamesHub() {
  return (
    <div className="sportlens-hub-root">
      <section className="sportlens-hub-hero glass-level-2">
        <div className="sportlens-hub-eyebrow">
          <Sparkles size={14} aria-hidden="true" />
          <span>SportLens Interactive Games &amp; Physics Suite</span>
        </div>
        <h1 className="sportlens-hub-title">Choose a Game Laboratory</h1>
        <p className="sportlens-hub-subtitle">
          Play interactive strategy, symmetry, and physics games — each built as an independent modular package with live mathematical telemetry.
        </p>
      </section>

      <section className="sportlens-hub-grid" aria-label="Available games">
        {GAMES_REGISTRY.map((game) => {
          const Icon = game.icon;
          return (
            <Link key={game.id} to={game.path} className="sportlens-game-card">
              <div className="sportlens-game-card-top">
                <div className="sportlens-game-icon">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <span className="sportlens-game-cat">{game.category}</span>
              </div>

              <div>
                <h2 className="sportlens-game-title">{game.title}</h2>
                <p className="sportlens-game-sub">{game.subtitle}</p>
              </div>

              <p className="sportlens-game-desc">{game.description}</p>

              <div className="sportlens-game-footer">
                <code className="sportlens-game-formula">{game.formula}</code>
                <span className="sportlens-game-cta">
                  Launch <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
