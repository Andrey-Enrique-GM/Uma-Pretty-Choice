import React from 'react';
import { IonIcon } from '@ionic/react';
import { arrowBack, refresh, trash, trophy } from 'ionicons/icons';
import { Racer } from '../types/uma';
import { UmaSprite } from './UmaSprite';
import './Podium.css';



interface PodiumProps {
  winner: Racer;
  canEliminateAndRerun: boolean;
  onRerun: () => void;
  onEliminateAndRerun: () => void;
  onBackToPaddock: () => void;
}

// Colores para el confeti
const CONFETTI_COLORS = ['#ff5fa2', '#ffbe26', '#74cc18', '#3b9eff', '#9b59b6'];


export const Podium: React.FC<PodiumProps> = ({
  winner,
  canEliminateAndRerun,
  onRerun,
  onEliminateAndRerun,
  onBackToPaddock,
}) => {
  return (
    <div className="podium-wrapper">
      {/* Confeti ligero en CSS */}
      <div className="confetti-layer" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 19 + 5) % 100}%`,
              backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              animationDelay: `${(i % 6) * 0.45}s`,
              animationDuration: `${2.6 + (i % 4) * 0.4}s`,
            }}
          />
        ))}
      </div>

      {/* Tarjeta de victoria con rayos giratorios */}
      <div
        className="podium-card"
        style={{ '--winner-color': winner.uma.color } as React.CSSProperties}
      >
        <div className="podium-sunburst" />

        <div className="podium-content">
          <div className="podium-badge">
            <IonIcon icon={trophy} />
            1st PLACE
          </div>

          <div className="podium-sprite-box">
            <UmaSprite uma={winner.uma} state="win" size={146} fps={24} />
          </div>

          <h1 className="podium-winner-option">{winner.optionText}</h1>
          <p className="podium-winner-uma" style={{ color: winner.uma.color }}>
            Ganadora: {winner.uma.name}
          </p>
        </div>
      </div>

      {/* Botones glossy 3D */}
      <div className="podium-actions">
        <button className="uma-btn-3d uma-btn-green" onClick={onRerun}>
          <IonIcon icon={refresh} />
          REPETIR CARRERA
        </button>

        {canEliminateAndRerun && (
          <button className="uma-btn-3d uma-btn-gold" onClick={onEliminateAndRerun}>
            <IonIcon icon={trash} />
            ELIMINAR GANADORA Y REPETIR
          </button>
        )}

        <button className="uma-btn-3d uma-btn-white" onClick={onBackToPaddock}>
          <IonIcon icon={arrowBack} />
          VOLVER AL PADDOCK
        </button>
      </div>
    </div>
  );
};
