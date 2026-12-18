import React from 'react';
import { IonButton, IonCard, IonCardContent, IonIcon } from '@ionic/react';
import { arrowBack, refresh, trash, trophy } from 'ionicons/icons';
import { Racer } from '../types/uma';
import { UmaSprite } from './UmaSprite';



interface PodiumProps {
  winner: Racer;
  canEliminateAndRerun: boolean;
  onRerun: () => void;
  onEliminateAndRerun: () => void;
  onBackToPaddock: () => void;
}


export const Podium: React.FC<PodiumProps> = ({
  winner,
  canEliminateAndRerun,
  onRerun,
  onEliminateAndRerun,
  onBackToPaddock,
}) => {
  return (
    <div style={{ maxWidth: 460, margin: '0 auto', textAlign: 'center', paddingTop: 16 }}>
      <IonCard
        style={{
          borderRadius: 20,
          border: `2px solid ${winner.uma.color}`,
          background: 'rgba(255, 255, 255, 0.04)',
          padding: '16px 8px',
        }}
      >
        <IonCardContent>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#f1c40f',
              color: '#111',
              padding: '4px 14px',
              borderRadius: 999,
              fontWeight: 700,
              fontSize: 13,
              marginBottom: 12,
            }}
          >
            <IonIcon icon={trophy} />
            1st PLACE
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', margin: '8px 0' }}>
            <UmaSprite uma={winner.uma} state="win" size={140} fps={24} />
          </div>

          <h1 style={{ fontSize: 28, fontWeight: 800, margin: '8px 0 4px' }}>
            {winner.optionText}
          </h1>
          <p style={{ color: winner.uma.color, fontWeight: 600, margin: 0 }}>
            Ganadora: {winner.uma.name}
          </p>
        </IonCardContent>
      </IonCard>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
        <IonButton expand="block" size="large" color="success" onClick={onRerun}>
          <IonIcon icon={refresh} slot="start" />
          Repetir carrera
        </IonButton>

        {canEliminateAndRerun && (
          <IonButton
            expand="block"
            color="warning"
            onClick={onEliminateAndRerun}
          >
            <IonIcon icon={trash} slot="start" />
            Eliminar ganadora y correr otra vez
          </IonButton>
        )}

        <IonButton expand="block" fill="outline" onClick={onBackToPaddock}>
          <IonIcon icon={arrowBack} slot="start" />
          Volver al Paddock
        </IonButton>
      </div>
    </div>
  );
};
