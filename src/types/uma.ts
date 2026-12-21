export type RunningStyle = 'front' | 'pace' | 'late' | 'end';

export type UmaAnimationState = 'idle' | 'run' | 'runIdle' | 'win' | 'lose';



export interface SpriteSheetConfig {
  folder: string;       // Ej: 'GoldShip' o 'Mambo'
  frameWidth: number;   // Ej: 350 o 300
  frameHeight: number;  // Ej: 350 o 300
  columns: number;      // 10
  frames: Record<UmaAnimationState, number>;
}


export interface UmaCharacter {
  id: string;
  name: string;
  color: string;
  secondaryColor: string;
  style: RunningStyle;
  folder: string; // Nombre exacto de la carpeta en public/assets/SpriteSheet/
}


export interface Racer {
  optionText: string;
  uma: UmaCharacter;
  position: number;     // 0 a 100
  finished: boolean;
  finishTime?: number;
  isSpurting?: boolean;
  state: UmaAnimationState;
}
