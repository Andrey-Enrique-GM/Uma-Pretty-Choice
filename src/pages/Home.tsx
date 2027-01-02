import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { volumeHigh, volumeMute } from 'ionicons/icons';
import { Racer } from '../types/uma';
import { UMA_ROSTER } from '../data/umas';
import { Paddock } from '../components/Paddock';
import { RaceTrack } from '../components/RaceTrack';
import { Podium } from '../components/Podium';
import { playUmaSound, setSoundMuted } from '../utils/soundPlayer';
import { haptics, setHapticsMuted } from '../utils/haptics';
import {
  deserializeRacers,
  loadCurrentList,
  loadPresets,
  RacePreset,
  saveCurrentList,
  savePresets,
  serializeRacers,
} from '../utils/storage';
import './Home.css';



type ScreenMode = 'paddock' | 'race' | 'podium';


const DEFAULT_RACERS: Racer[] = [
  {
    optionText: 'Tacos',
    uma: UMA_ROSTER[0],
    position: 0,
    finished: false,
    state: 'idle',
  },
  {
    optionText: 'Pizza',
    uma: UMA_ROSTER[1],
    position: 0,
    finished: false,
    state: 'idle',
  },
];


const Home: React.FC = () => {
  const [mode, setMode] = useState<ScreenMode>('paddock');
  const [racers, setRacers] = useState<Racer[]>(
    () => loadCurrentList() || DEFAULT_RACERS
  );
  const [presets, setPresets] = useState<RacePreset[]>(() => loadPresets());
  const [winner, setWinner] = useState<Racer | null>(null);
  const [raceKey, setRaceKey] = useState(0);
  const [isMuted, setIsMuted] = useState<boolean>(
    () => localStorage.getItem('uma_choice_muted') === 'true'
  );


  // Sincronizar audio, vibración y localStorage cada vez que cambie isMuted
  useEffect(() => {
    setSoundMuted(isMuted);
    setHapticsMuted(isMuted);
    localStorage.setItem('uma_choice_muted', String(isMuted));
  }, [isMuted]);


  // Auto-guardar la lista actual cada vez que cambie
  useEffect(() => {
    saveCurrentList(racers);
  }, [racers]);


  // Guardar presets cada vez que cambien
  useEffect(() => {
    savePresets(presets);
  }, [presets]);


  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    // Si acabamos de reactivar el sonido, damos una vibración ligera de confirmación
    if (!next) {
      setHapticsMuted(false);
      haptics.light();
    }
  };


  const resetPositions = (list: Racer[]): Racer[] =>
    list.map((r) => ({
      ...r,
      position: 0,
      finished: false,
      finishTime: undefined,
      isSpurting: false,
      state: 'run',
    }));


  const handleAddOption = (text: string) => {
    haptics.light();
    const nextUma = UMA_ROSTER[racers.length % UMA_ROSTER.length];
    setRacers((prev) => [
      ...prev,
      {
        optionText: text,
        uma: nextUma,
        position: 0,
        finished: false,
        state: 'idle',
      },
    ]);
  };


  const handleRemoveOption = (index: number) => {
    haptics.warning();
    setRacers((prev) => prev.filter((_, i) => i !== index));
  };


  const handleCycleUma = (index: number) => {
    setRacers((prev) =>
      prev.map((racer, i) => {
        if (i !== index) return racer;
        const currentIndex = UMA_ROSTER.findIndex((u) => u.id === racer.uma.id);
        const nextIndex = (currentIndex + 1) % UMA_ROSTER.length;
        const nextUma = UMA_ROSTER[nextIndex];

        // Reproducir sonido y vibración ligera al cambiar de Uma
        playUmaSound(nextUma.folder, 'select');
        haptics.light();

        return {
          ...racer,
          uma: nextUma,
        };
      })
    );
  };


  const handleUpdateOption = (index: number, newText: string) => {
    const trimmed = newText.trim();
    if (!trimmed) return;
    haptics.light();
    setRacers((prev) =>
      prev.map((racer, i) =>
        i === index ? { ...racer, optionText: trimmed } : racer
      )
    );
  };


  const handleSavePreset = (name: string) => {
    haptics.light();
    const newPreset: RacePreset = {
      id: Date.now().toString(),
      name,
      items: serializeRacers(racers),
    };
    setPresets((prev) => [...prev, newPreset]);
  };


  const handleLoadPreset = (preset: RacePreset) => {
    haptics.light();
    setRacers(deserializeRacers(preset.items));
  };


  const handleDeletePreset = (id: string) => {
    haptics.warning();
    setPresets((prev) => prev.filter((p) => p.id !== id));
  };


  const handleStartRace = () => {
    haptics.medium();
    setWinner(null);
    setRacers((prev) => resetPositions(prev));
    setRaceKey((k) => k + 1);
    setMode('race');
  };


  const handleFinishRace = (raceWinner: Racer, finalRacers: Racer[]) => {
    setWinner(raceWinner);
    setRacers(finalRacers);
    setMode('podium');
  };


  const handleEliminateAndRerun = () => {
    if (!winner) return;
    haptics.warning();
    const remaining = racers.filter(
      (r) => !(r.optionText === winner.optionText && r.uma.id === winner.uma.id)
    );
    if (remaining.length < 2) {
      setRacers(remaining.map((r) => ({ ...r, position: 0, state: 'idle' })));
      setMode('paddock');
      return;
    }
    setWinner(null);
    setRacers(resetPositions(remaining));
    setRaceKey((k) => k + 1);
    setMode('race');
  };


  const handleBackToPaddock = () => {
    haptics.light();
    setRacers((prev) =>
      prev.map((r) => ({
        ...r,
        position: 0,
        finished: false,
        isSpurting: false,
        state: 'idle',
      }))
    );
    setMode('paddock');
  };



  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="uma-header-toolbar">
          <IonTitle className="uma-header-title">Uma: Pretty Choice</IonTitle>
          <IonButtons slot="end">
            <button
              className={`uma-mute-btn ${isMuted ? 'is-muted' : ''}`}
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Activar sonido y vibración' : 'Silenciar todo'}
              title={isMuted ? 'Activar sonido y vibración' : 'Silenciar todo'}
            >
              <IonIcon icon={isMuted ? volumeMute : volumeHigh} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="ion-padding uma-content-bg">
        {mode === 'paddock' && (
          <Paddock
            racers={racers}
            presets={presets}
            onAddOption={handleAddOption}
            onRemoveOption={handleRemoveOption}
            onUpdateOption={handleUpdateOption}
            onCycleUma={handleCycleUma}
            onSavePreset={handleSavePreset}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
            onStartRace={handleStartRace}
          />
        )}

        {mode === 'race' && (
          <RaceTrack
            key={raceKey}
            initialRacers={racers}
            onFinish={handleFinishRace}
          />
        )}

        {mode === 'podium' && winner && (
          <Podium
            winner={winner}
            canEliminateAndRerun={racers.length > 2}
            onRerun={handleStartRace}
            onEliminateAndRerun={handleEliminateAndRerun}
            onBackToPaddock={handleBackToPaddock}
          />
        )}
      </IonContent>
    </IonPage>
  );
};

export default Home;
