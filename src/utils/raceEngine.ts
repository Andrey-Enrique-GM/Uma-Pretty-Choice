import { Racer } from '../types/uma';



/**
 * Elige un índice ganador de forma 100% justa y aleatoria
 */
export function pickFairWinnerIndex(count: number): number {
  return Math.floor(Math.random() * count);
}


/**
 * Avanza la carrera de forma estética y emocionante,
 * garantizando que `winnerIndex` cruce la meta en 1er lugar
 */
export function stepRace(
  racers: Racer[],
  winnerIndex: number,
  deltaSeconds: number
): Racer[] {
  return racers.map((racer, idx) => {
    if (racer.finished) return racer;

    const isWinner = idx === winnerIndex;
    const progress = racer.position;

    // Velocidad base aleatoria para dar sensación de carrera real
    let speed = 8.5 + Math.random() * 5.0;
    let isSpurting = false;

    if (progress > 68) {
      isSpurting = true;
      speed += isWinner ? 4.5 : 1.5;
    }

    // Ajuste dramático en los últimos metros:
    // - La ganadora mantiene el empuje para cruzar 1ra
    // - Las demás se mantienen cerca pero no llegan a 100% antes que la ganadora
    if (!isWinner && progress > 88) {
      speed = Math.min(speed, 2.2);
    }

    // Pequeños altibajos aleatorios para que no avancen en línea recta
    if (Math.random() < 0.15) {
      speed += (Math.random() - 0.45) * 4;
    }

    const maxAllowed = isWinner ? 100 : 96.5;
    const nextPos = Math.min(
      maxAllowed,
      racer.position + Math.max(1.5, speed) * deltaSeconds
    );
    const finished = isWinner && nextPos >= 100;

    return {
      ...racer,
      position: nextPos,
      isSpurting,
      finished,
      finishTime: finished ? Date.now() : undefined,
      state: finished ? 'win' : 'run',
    };
  });
}
