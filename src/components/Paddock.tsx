import React, { useState } from 'react';
import {
  IonButton,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
} from '@ionic/react';
import { add, play, trash } from 'ionicons/icons';
import { Racer } from '../types/uma';
import { UMA_ROSTER } from '../data/umas';
import { UmaSprite } from './UmaSprite';



interface PaddockProps {
  racers: Racer[];
  onAddOption: (text: string) => void;
  onRemoveOption: (index: number) => void;
  onStartRace: () => void;
}


export const Paddock: React.FC<PaddockProps> = ({
  racers,
  onAddOption,
  onRemoveOption,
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
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      <IonItem lines="full" style={{ borderRadius: 12, marginBottom: 16 }}>
        <IonInput
          value={text}
          placeholder="Escribe una opción (ej. Tacos, Pizza...)"
          onIonInput={(e) => setText(e.detail.value ?? '')}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <IonButton slot="end" onClick={handleAdd} disabled={!text.trim()}>
          <IonIcon icon={add} slot="icon-only" />
        </IonButton>
      </IonItem>

      <IonList style={{ borderRadius: 12, marginBottom: 20 }}>
        {racers.map((racer, idx) => (
          <IonItem key={`${racer.optionText}-${idx}`}>
            <div slot="start" style={{ marginRight: 8 }}>
              <UmaSprite uma={racer.uma} state="idle" size={56} fps={24} />
            </div>
            <IonLabel>
              <h2>{racer.optionText}</h2>
              <p style={{ color: racer.uma.color }}>
                {racer.uma.name} • {racer.uma.style.toUpperCase()}
              </p>
            </IonLabel>
            <IonButton
              fill="clear"
              color="danger"
              slot="end"
              onClick={() => onRemoveOption(idx)}
            >
              <IonIcon icon={trash} slot="icon-only" />
            </IonButton>
          </IonItem>
        ))}
        {racers.length === 0 && (
          <IonItem>
            <IonLabel className="ion-text-center" color="medium">
              Agrega al menos 2 opciones para correr
            </IonLabel>
          </IonItem>
        )}
      </IonList>

      <IonButton
        expand="block"
        size="large"
        color="success"
        disabled={racers.length < 2}
        onClick={onStartRace}
      >
        <IonIcon icon={play} slot="start" />
        ¡Iniciar Carrera! ({racers.length})
      </IonButton>

      <p style={{ textAlign: 'center', fontSize: 12, opacity: 0.6, marginTop: 12 }}>
        Umas disponibles: {UMA_ROSTER.length} (se repiten automáticamente si agregas más opciones)
      </p>
    </div>
  );
};
