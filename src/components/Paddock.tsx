import React, { useState } from 'react';
import { IonIcon, IonInput } from '@ionic/react';
import { add, bookmark, close, play, swapHorizontal, trash } from 'ionicons/icons';
import { Racer } from '../types/uma';
import { UMA_ROSTER } from '../data/umas';
import { RacePreset } from '../utils/storage';
import { UmaSprite } from './UmaSprite';
import './Paddock.css';



interface PaddockProps {
  racers: Racer[];
  presets: RacePreset[];
  onAddOption: (text: string) => void;
  onRemoveOption: (index: number) => void;
  onUpdateOption: (index: number, newText: string) => void;
  onCycleUma: (index: number) => void;
  onSavePreset: (name: string) => void;
  onLoadPreset: (preset: RacePreset) => void;
  onDeletePreset: (id: string) => void;
  onStartRace: () => void;
}


export const Paddock: React.FC<PaddockProps> = ({
  racers,
  presets,
  onAddOption,
  onRemoveOption,
  onUpdateOption,
  onCycleUma,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  onStartRace,
}) => {
  const [text, setText] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const handleAdd = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddOption(trimmed);
    setText('');
  };

  const handleConfirmSavePreset = () => {
    const trimmed = presetName.trim();
    if (!trimmed || racers.length < 2) return;
    onSavePreset(trimmed);
    setPresetName('');
    setShowSaveInput(false);
  };

  const startEditing = (idx: number, currentText: string) => {
    setEditingIndex(idx);
    setEditingValue(currentText);
  };

  const commitEdit = (idx: number) => {
    if (editingValue.trim()) {
      onUpdateOption(idx, editingValue);
    }
    setEditingIndex(null);
    setEditingValue('');
  };

  return (
    <div className="paddock-container">
      {/* Sección: Presets / Listas guardadas */}
      {presets.length > 0 && (
        <>
          <div className="uma-section-bar">
            <span>Listas Guardadas</span>
            <span className="uma-section-slashes">//</span>
          </div>
          <div className="presets-row">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="preset-chip"
                onClick={() => onLoadPreset(preset)}
              >
                <span>{preset.name} ({preset.items.length})</span>
                <button
                  className="preset-chip-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePreset(preset.id);
                  }}
                  aria-label={`Eliminar ${preset.name}`}
                >
                  <IonIcon icon={close} />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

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
            key={`${idx}-${racer.uma.id}`}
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
              {editingIndex === idx ? (
                <input
                  className="uma-option-edit-input"
                  value={editingValue}
                  autoFocus
                  onChange={(e) => setEditingValue(e.target.value)}
                  onBlur={() => commitEdit(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEdit(idx);
                    if (e.key === 'Escape') {
                      setEditingIndex(null);
                      setEditingValue('');
                    }
                  }}
                />
              ) : (
                <h2
                  className="uma-option-title"
                  onClick={() => startEditing(idx, racer.optionText)}
                >
                  {racer.optionText}
                </h2>
              )}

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

      {/* Guardar como preset */}
      {!showSaveInput ? (
        <button
          className="preset-save-btn"
          disabled={racers.length < 2}
          onClick={() => setShowSaveInput(true)}
        >
          <IonIcon icon={bookmark} />
          Guardar esta lista como favorita
        </button>
      ) : (
        <div className="uma-input-card" style={{ marginBottom: 12 }}>
          <IonInput
            className="uma-input-field"
            value={presetName}
            placeholder="Nombre (ej. ¿Qué cenar?)"
            onIonInput={(e) => setPresetName(e.detail.value ?? '')}
            onKeyDown={(e) => e.key === 'Enter' && handleConfirmSavePreset()}
          />
          <button
            className="uma-add-btn"
            onClick={handleConfirmSavePreset}
            disabled={!presetName.trim()}
            aria-label="Confirmar guardado"
          >
            <IonIcon icon={bookmark} />
          </button>
          <button
            className="uma-delete-btn"
            onClick={() => setShowSaveInput(false)}
            aria-label="Cancelar"
          >
            <IonIcon icon={close} />
          </button>
        </div>
      )}

      {/* Botón principal glossy 3D */}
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
