import React, { useEffect, useState } from 'react';
import { UmaAnimationState, UmaCharacter } from '../types/uma';



interface UmaSpriteProps {
  uma: UmaCharacter;
  state: UmaAnimationState;
  size?: number;   // Tamaño visual en px
  fps?: number;    // Velocidad de la animación
}


export const UmaSprite: React.FC<UmaSpriteProps> = ({
  uma,
  state,
  size = 96,
  fps = 24,
}) => {
  const [frame, setFrame] = useState(0);

  const { folder, frameWidth, frameHeight, columns, frames } = uma.sprite;
  const totalFrames = frames[state];
  const rows = Math.ceil(totalFrames / columns);

  // Reiniciar al fotograma 0 si cambia el estado
  useEffect(() => {
    setFrame(0);
  }, [state, uma.id]);

  // Bucle de animación según los FPS
  useEffect(() => {
    const interval = setInterval(() => {
      setFrame((prev) => (prev + 1) % totalFrames);
    }, 1000 / fps);

    return () => clearInterval(interval);
  }, [totalFrames, fps]);

  // Calcular posición en la cuadrícula
  const col = frame % columns;
  const row = Math.floor(frame / columns);

  const posX = -col * frameWidth;
  const posY = -row * frameHeight;

  // Factor de escala para que se vean del mismo tamaño
  const scale = size / Math.max(frameWidth, frameHeight);

  const imageUrl = `/assets/SpriteSheet/${folder}/${state}.png`;

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: `${frameWidth}px`,
          height: `${frameHeight}px`,
          backgroundImage: `url(${imageUrl})`,
          backgroundRepeat: 'no-repeat',
          backgroundPosition: `${posX}px ${posY}px`,
          backgroundSize: `${columns * frameWidth}px ${rows * frameHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          imageRendering: 'auto',
        }}
      />
    </div>
  );
};
