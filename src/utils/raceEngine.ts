import { Racer } from '../types/uma';



export function stepRace(racers: Racer[], deltaSeconds: number): Racer[] {
  return racers.map((racer) => {
    if (racer.finished) return racer;

    // Velocidad base, de 8 a 12 segundos para llegar a 100%
    let speed = 8.5 + Math.random() * 4.5;
    const progress = racer.position;
    let isSpurting = false;

    // Modificadores según el estilo de carrera
    switch (racer.uma.style) {
      case 'front':
        speed += progress < 40 ? 3.5 : progress > 75 ? -1.5 : 0;
        break;
      case 'pace':
        speed += progress >= 30 && progress <= 75 ? 1.5 : 0;
        break;
      case 'late':
        if (progress > 65) {
          speed += 4.0;
          isSpurting = true;
        }
        break;
      case 'end':
        if (progress > 75) {
          speed += 6.2;
          isSpurting = true;
        } else if (progress < 40) {
          speed -= 2.0;
        }
        break;
    }

    // Factor extra para Gold Ship, a veces se frena o acelera de la nada
    if (racer.uma.id === 'gold-ship' && Math.random() < 0.08) {
      speed += Math.random() < 0.5 ? -4 : 6;
    }

    const nextPos = Math.min(100, racer.position + Math.max(2, speed) * deltaSeconds);
    const finished = nextPos >= 100;

    return {
      ...racer,
      position: nextPos,
      isSpurting,
      finished,
      finishTime: finished ? Date.now() : undefined,
      state: finished ? racer.state : 'run',
    };
  });
}
