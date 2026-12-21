import React, { useEffect, useState } from 'react';
import { SpriteSheetConfig, UmaAnimationState, UmaCharacter } from '../types/uma';
import { loadSpriteConfig } from '../utils/spriteConfig';


interface UmaSpriteProps {
  uma: UmaCharacter;
  state: UmaAnimationState;
  size?: number;
  fps?: number;
}


export const UmaSprite: React.FC<UmaSpriteProps> = ({
  uma,
  state,
  size = 96,
  fps = 24,
}) => {
  const [config, setConfig] = useState<SpriteSheetConfig | null>(null);
  const [frame, setFrame] = useState(0);

  // Cargar config.txt desde la carpeta de la Uma (usa caché automáticamente)
  useEffect(() => {
    let active = true;
    loadSpriteConfig(uma.folder)
      .then((loaded) => {
        if (active) setConfig(loaded);
      })
      .catch((err) => console.error(err));

    return () => {
      active = false;
    };
  }, [uma.folder]);

  // Reiniciar al fotograma 0 si cambia el estado o el personaje
  useEffect(() => {
    setFrame(0);
  }, [state, uma.id]);

  // Bucle de animación
  useEffect(() => {
    if (!config) return;
    const totalFrames = config.frames[state];
    const interval = setInterval(() => {
      setFrame((prev) => (prev + 1) % totalFrames);
    }, 1000 / fps);

    return () => clearInterval(interval);
  }, [config, state, fps]);

  // Mientras carga config.txt, reservamos el espacio exacto para que no salte el diseño
  if (!config) {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          flexShrink: 0,
        }}
      />
    );
  }

  
  const { folder, frameWidth, frameHeight, columns, frames } = config;
  const totalFrames = frames[state];
  const rows = Math.ceil(totalFrames / columns);

  const safeFrame = frame % totalFrames;
  const col = safeFrame % columns;
  const row = Math.floor(safeFrame / columns);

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
