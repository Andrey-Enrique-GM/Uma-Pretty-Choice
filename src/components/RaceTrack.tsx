import React, { useEffect, useRef, useState } from 'react';
import { Racer } from '../types/uma';
import { createRacePlan, evaluateRaceAtTime, RacePlan } from '../utils/raceEngine';
import { UmaSprite } from './UmaSprite';



interface RaceTrackProps {
  initialRacers: Racer[];
  onFinish: (winner: Racer, finalRacers: Racer[]) => void;
}


export const RaceTrack: React.FC<RaceTrackProps> = ({
  initialRacers,
  onFinish,
}) => {
  const [racers, setRacers] = useState<Racer[]>(initialRacers);
  const finishedRef = useRef(false);
  const planRef = useRef<RacePlan>(createRacePlan(initialRacers.length));

  useEffect(() => {
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsedSeconds = (now - startTime) / 1000;
      const next = evaluateRaceAtTime(initialRacers, planRef.current, elapsedSeconds);
      setRacers(next);

      const winner = next[planRef.current.winnerIndex];

      if (winner.finished && !finishedRef.current) {
        finishedRef.current = true;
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
  }, [initialRacers, onFinish]);

  return (
    <div style={{ padding: '12px 0' }}>
      {racers.map((racer, idx) => (
        <div
          key={`${racer.optionText}-${idx}`}
          style={{
            position: 'relative',
            height: 92,
            marginBottom: 10,
            borderRadius: 12,
            background:
              'linear-gradient(90deg, rgba(46,204,113,0.18) 0%, rgba(39,174,96,0.28) 100%)',
            border: `2px solid ${
              racer.isSpurting ? '#f1c40f' : 'rgba(255,255,255,0.12)'
            }`,
            boxShadow: racer.isSpurting
              ? '0 0 12px rgba(241, 196, 15, 0.35)'
              : 'none',
            overflow: 'hidden',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          }}
        >
          {/* Línea de meta */}
          <div
            style={{
              position: 'absolute',
              right: 28,
              top: 0,
              bottom: 0,
              width: 6,
              backgroundImage:
                'repeating-linear-gradient(0deg, #fff 0 10px, #111 10px 20px)',
              opacity: 0.85,
            }}
          />

          {/* Etiqueta de la opción y estilo */}
          <div
            style={{
              position: 'absolute',
              left: 10,
              top: 6,
              fontSize: 12,
              fontWeight: 600,
              opacity: 0.9,
              zIndex: 2,
            }}
          >
            {racer.optionText}{' '}
            <span style={{ opacity: 0.65, fontSize: 10 }}>
              ({racer.uma.style.toUpperCase()})
            </span>
            {racer.isSpurting && ' 🔥'}
          </div>

          {/* Corredora */}
          <div
            style={{
              position: 'absolute',
              bottom: 4,
              left: `calc(${racer.position}% - ${racer.position * 0.8}px)`,
            }}
          >
            <UmaSprite uma={racer.uma} state={racer.state} size={74} fps={24} />
          </div>
        </div>
      ))}
    </div>
  );
};
