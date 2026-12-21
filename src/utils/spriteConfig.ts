import { SpriteSheetConfig } from '../types/uma';



// Caché en memoria para no hacer fetch repetidos del mismo config.txt
const configCache = new Map<string, Promise<SpriteSheetConfig>>();


export function parseConfigTxt(folder: string, rawText: string): SpriteSheetConfig {
  const map: Record<string, number> = {};

  rawText.split(/\r?\n/).forEach((line) => {
    const clean = line.trim();
    if (!clean || clean.startsWith('#')) return;

    const [key, value] = clean.split('=');
    if (key && value) {
      map[key.trim().toUpperCase()] = Number(value.trim());
    }
  });

  return {
    folder,
    frameWidth: map['WIDTH'] || 300,
    frameHeight: map['HEIGHT'] || 300,
    columns: map['COLUMN'] || 10,
    frames: {
      idle: map['IDLE'] || 1,
      run: map['RUN'] || 1,
      runIdle: map['RUNIDLE'] || 1,
      win: map['WIN'] || 1,
      lose: map['LOSE'] || 1,
    },
  };
}


export function loadSpriteConfig(folder: string): Promise<SpriteSheetConfig> {
  if (!configCache.has(folder)) {
    const promise = fetch(`/assets/SpriteSheet/${folder}/config.txt`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`No se pudo cargar config.txt de ${folder}`);
        }
        return res.text();
      })
      .then((text) => parseConfigTxt(folder, text));

    configCache.set(folder, promise);
  }

  return configCache.get(folder)!;
}
