import React, { useEffect, useRef, useState } from 'react';
import { Racer } from '../types/uma';
import { pickFairWinnerIndex, stepRace } from '../utils/raceEngine';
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

  // El ganador se decide UNA sola vez al iniciar la carrera, 100% al azar
  const winnerIndexRef = useRef<number>(
    pickFairWinnerIndex(initialRacers.length)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      if (finishedRef.current) return;

      setRacers((prev) => {
        const next = stepRace(prev, winnerIndexRef.current, 0.05);
        const winner = next[winnerIndexRef.current];

        if (winner && winner.finished && !finishedRef.current) {
          finishedRef.current = true;
          clearInterval(interval);

          const finalState = next.map((r, idx) => ({
            ...r,
            finished: true,
            state: idx === winnerIndexRef.current ? 'win' : 'lose',
          })) as Racer[];

          // Pequeña pausa para ver la celebración antes de ir al podio
          setTimeout(() => onFinish(winner, finalState), 1200);
          return finalState;
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [onFinish]);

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
            overflow: 'hidden',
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

          {/* Etiqueta de la opción */}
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
            {racer.optionText}
            {racer.isSpurting && ' 🔥'}
          </div>

          {/* Corredora */}
          <div
            style={{
              position: 'absolute',
              bottom: 4,
              left: `calc(${racer.position}% - ${racer.position * 0.8}px)`,
              transition: 'left 0.08s linear',
            }}
          >
            <UmaSprite uma={racer.uma} state={racer.state} size={74} fps={24} />
          </div>
        </div>
      ))}
    </div>
  );
};
