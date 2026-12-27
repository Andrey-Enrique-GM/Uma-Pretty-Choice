import React, { useEffect, useRef, useState } from 'react';
import { Racer } from '../types/uma';
import { createRacePlan, evaluateRaceAtTime, RacePlan } from '../utils/raceEngine';
import { UmaSprite } from './UmaSprite';
import { playUmaSound } from '../utils/soundPlayer';
import { haptics } from '../utils/haptics';
import './RaceTrack.css';



interface RaceTrackProps {
  initialRacers: Racer[];
  onFinish: (winner: Racer, finalRacers: Racer[]) => void;
}


export const RaceTrack: React.FC<RaceTrackProps> = ({
  initialRacers,
  onFinish,
}) => {
  // Las Umas inician en la línea de salida esperando el conteo
  const [racers, setRacers] = useState<Racer[]>(() =>
    initialRacers.map((r) => ({ ...r, position: 0, state: 'idle' }))
  );
  // 3 -> 2 -> 1 -> 0 (¡GO!) -> null (oculto, carrera en curso)
  const [countdown, setCountdown] = useState<number | null>(3);
  const [raceStarted, setRaceStarted] = useState(false);

  const finishedRef = useRef(false);
  const spurtedRef = useRef<Set<number>>(new Set());
  const planRef = useRef<RacePlan>(createRacePlan(initialRacers.length));

  // Efecto de cuenta regresiva
  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      haptics.light();
      const timer = setTimeout(() => setCountdown(countdown - 1), 850);
      return () => clearTimeout(timer);
    }

    // countdown === 0 -> "¡GO!"
    haptics.medium();
    setRaceStarted(true);
    const hideTimer = setTimeout(() => setCountdown(null), 600);
    return () => clearTimeout(hideTimer);
  }, [countdown]);

  // Motor de la carrera, solo arranca cuando dice ¡GO!
  useEffect(() => {
    if (!raceStarted) return;

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsedSeconds = (now - startTime) / 1000;
      const next = evaluateRaceAtTime(initialRacers, planRef.current, elapsedSeconds);
      setRacers(next);

      // Vibración única cuando una Uma activa su Last Spurt
      next.forEach((r, idx) => {
        if (r.isSpurting && !spurtedRef.current.has(idx)) {
          spurtedRef.current.add(idx);
          haptics.light();
        }
      });

      const winner = next[planRef.current.winnerIndex];

      if (winner.finished && !finishedRef.current) {
        finishedRef.current = true;
        playUmaSound(winner.uma.folder, 'win'); // Suena al cruzar la meta
        haptics.win(); // Vibración de celebración al cruzar la meta
        // Pequeña pausa para que las demás también sigan cruzando la meta
        setTimeout(() => {
          const finalState = next.map((r, idx) => ({
            ...r,
            state: idx === planRef.current.winnerIndex ? 'win' : 'lose',
          })) as Racer[];
          onFinish(winner, finalState);
        }, 1100);
      }

      // Seguir animando un poco después de que cruce la ganadora para que las demás no se congelen
      const allFinished = next.every((r) => r.finished);
      if (!allFinished) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [raceStarted, initialRacers, onFinish]);

  return (
    <div className="race-wrapper">
      <div className="uma-section-bar">
        <span>
          {raceStarted ? '🏁 ¡Carrera en curso!' : '🚦 En sus marcas...'}
        </span>
        <span className="uma-section-slashes">//</span>
      </div>

      <div className="race-board">
        {/* Overlay del conteo 3, 2, 1, ¡GO! */}
        {countdown !== null && (
          <div className="countdown-overlay">
            <span
              key={countdown}
              className={`countdown-badge ${countdown === 0 ? 'countdown-go' : ''}`}
            >
              {countdown > 0 ? countdown : '¡GO!'}
            </span>
          </div>
        )}

        {racers.map((racer, idx) => (
          <div
            key={`${racer.optionText}-${idx}`}
            className={`race-lane ${racer.isSpurting ? 'race-lane-spurting' : ''}`}
          >
            {racer.isSpurting && <div className="speed-lines" />}

            <div className="finish-line" />

            <div className="lane-hud">
              <span>{racer.optionText}</span>
              <span className={`uma-style-badge uma-style-${racer.uma.style}`}>
                {racer.uma.style}
              </span>
              {racer.isSpurting && <span className="spurt-pill">🔥</span>}
            </div>

            <div
              className="racer-sprite-wrap"
              style={{
                left: `calc(${racer.position}% - ${racer.position * 0.85}px)`,
              }}
            >
              <UmaSprite uma={racer.uma} state={racer.state} size={74} fps={24} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
