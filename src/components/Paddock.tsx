import React, { useState } from 'react';
import { IonIcon, IonInput } from '@ionic/react';
import { add, play, swapHorizontal, trash } from 'ionicons/icons';
import { Racer } from '../types/uma';
import { UMA_ROSTER } from '../data/umas';
import { UmaSprite } from './UmaSprite';
import './Paddock.css';



interface PaddockProps {
  racers: Racer[];
  onAddOption: (text: string) => void;
  onRemoveOption: (index: number) => void;
  onCycleUma: (index: number) => void;
  onStartRace: () => void;
}


export const Paddock: React.FC<PaddockProps> = ({
  racers,
  onAddOption,
  onRemoveOption,
  onCycleUma,
  onStartRace,
}) => {
  const [text, setText] = useState('');

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddOption(trimmed);
    setText('');
  };

  return (
    <div className="paddock-container">
      {/* Sección: Nueva opción */}
      <div className="uma-section-bar">
        <span>Agregar Opción</span>
        <span className="uma-section-slashes">//</span>
      </div>

      <div className="uma-input-card">
        <IonInput
          className="uma-input-field"
          value={text}
          placeholder="Escribe una opción"
          onIonInput={(e) => setText(e.detail.value ?? '')}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <button
          className="uma-add-btn"
          onClick={handleAdd}
          disabled={!text.trim()}
          aria-label="Agregar opción"
        >
          <IonIcon icon={add} />
        </button>
      </div>

      {/* Sección: Corredoras */}
      <div className="uma-section-bar">
        <span>Paddock • {racers.length} corredoras</span>
        <span className="uma-section-slashes">//</span>
      </div>

      <div className="uma-roster-list">
        {racers.map((racer, idx) => (
          <div
            key={`${racer.optionText}-${idx}`}
            className="uma-racer-card"
            style={{ '--card-accent': racer.uma.color } as React.CSSProperties}
          >
            <button
              className="uma-avatar-btn"
              onClick={() => onCycleUma(idx)}
              title="Toca para cambiar de Uma"
            >
              <UmaSprite uma={racer.uma} state="idle" size={52} fps={24} />
              <span className="uma-swap-badge">
                <IonIcon icon={swapHorizontal} />
              </span>
            </button>

            <div className="uma-racer-info">
              <h2 className="uma-option-title">{racer.optionText}</h2>
              <div className="uma-meta-row">
                <span className="uma-name-text">{racer.uma.name}</span>
                <span className={`uma-style-badge uma-style-${racer.uma.style}`}>
                  {racer.uma.style}
                </span>
              </div>
            </div>

            <button
              className="uma-delete-btn"
              onClick={() => onRemoveOption(idx)}
              aria-label="Eliminar opción"
            >
              <IonIcon icon={trash} />
            </button>
          </div>
        ))}

        {racers.length === 0 && (
          <div className="uma-empty-card">
            Agrega al menos 2 opciones para abrir las puertas
          </div>
        )}
      </div>

      {/* Botón principal */}
      <button
        className="uma-btn-3d uma-btn-green"
        disabled={racers.length < 2}
        onClick={onStartRace}
      >
        <IonIcon icon={play} />
        ¡INICIAR CARRERA! ({racers.length})
      </button>

      <p className="uma-hint-text">
        Toca a una Uma para cambiarla • {UMA_ROSTER.length} disponibles
      </p>
    </div>
  );
};
