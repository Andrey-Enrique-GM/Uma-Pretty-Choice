import { Racer, RunningStyle } from '../types/uma';



export interface RacePlan {
  winnerIndex: number;
  finishTimes: number[];   // En segundos
  curveOffsets: number[];  // Pequeña variación aleatoria por Uma para que no sean idénticas
}


/**
 * Elige un índice ganador de forma 100% justa y aleatoria.
 */
export function pickFairWinnerIndex(count: number): number {
  return Math.floor(Math.random() * count);
}


/**
 * Genera el plan de la carrera:
 * - La ganadora siempre termina primero (9.0s).
 * - Las demás cruzan la meta después (9.18s - 10.2s), sin frenar en seco.
 */
export function createRacePlan(count: number): RacePlan {
  const winnerIndex = pickFairWinnerIndex(count);
  const baseWinnerTime = 8.8 + Math.random() * 1.2; // Entre 8.8s y 10.0s

  const finishTimes = Array.from({ length: count }, (_, idx) => {
    if (idx === winnerIndex) return baseWinnerTime;
    // Perdedoras llegan un poco después
    return baseWinnerTime + 0.18 + Math.random() * 0.95;
  });

  // Pequeño ruido para que dos Umas del mismo estilo no corran pegadas
  const curveOffsets = Array.from({ length: count }, () => (Math.random() - 0.5) * 0.08);

  return { winnerIndex, finishTimes, curveOffsets };
}


/**
 * Curva de progreso (0 a 1) según el tiempo normalizado (t = 0 a 1)
 * y el estilo real de cada estilo de carrera.
 */
function styleCurve(style: RunningStyle, t: number): number {
  switch (style) {
    case 'front':
      // Arranca muy rápido, lidera casi todo, pero se aplana un poco al final
      return Math.pow(t, 0.72);
    case 'pace':
      // Ritmo constante y equilibrado con ligero empuje final
      return Math.pow(t, 0.96);
    case 'late':
      // Conserva energía al inicio y acelera fuerte al final
      return Math.pow(t, 1.32);
    case 'end':
      // Va atrás guardando energía y suelta un Last Spurt brutal al final
      return Math.pow(t, 1.68);
  }
}


/**
 * Indica en qué momento exacto (porcentaje de su tiempo) se enciende
 * visualmente el boost según el estilo.
 */
function isStyleSpurting(style: RunningStyle, t: number): boolean {
  switch (style) {
    case 'front':
      return false; // Front casi no tiene boost al final porque siempre va gastando energía adelante
    case 'pace':
      return t >= 0.78 && t < 1;
    case 'late':
      return t >= 0.68 && t < 1;
    case 'end':
      return t >= 0.60 && t < 1; // Remate largo y explosivo
  }
}


/**
 * Calcula la posición y estado exacto de cada corredora en el segundo `elapsedSeconds`.
 */
export function evaluateRaceAtTime(
  racers: Racer[],
  plan: RacePlan,
  elapsedSeconds: number
): Racer[] {
  return racers.map((racer, idx) => {
    const finishTime = plan.finishTimes[idx];
    const t = Math.min(1, Math.max(0, elapsedSeconds / finishTime));

    // Posición base según la curva del estilo
    let progress = styleCurve(racer.uma.style, t);

    // Onda suave de variación durante la carrera (sin afectar salida t=0 ni meta t=1)
    const envelope = Math.sin(Math.PI * t);
    progress += plan.curveOffsets[idx] * envelope;
    progress = Math.max(0, Math.min(1, progress));

    const finished = t >= 1;
    const isSpurting = isStyleSpurting(racer.uma.style, t);

    return {
      ...racer,
      position: progress * 100,
      isSpurting,
      finished,
      finishTime: finished ? Date.now() : undefined,
      state: finished ? (idx === plan.winnerIndex ? 'win' : 'lose') : 'run',
    };
  });
}
