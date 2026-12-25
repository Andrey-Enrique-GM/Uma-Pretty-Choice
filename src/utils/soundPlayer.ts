let currentAudio: HTMLAudioElement | null = null;



export function playUmaSound(folder: string, type: 'select' | 'win') {
  // Detener el audio anterior si todavía está sonando
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  const audio = new Audio(`/assets/Sounds/${folder}/${type}.wav`);
  audio.volume = 0.85;
  currentAudio = audio;

  // .catch() evita errores en consola si alguna Uma todavía no tiene su .wav
  audio.play().catch((err) => {
    console.warn(`No se pudo reproducir ${type}.wav de ${folder}:`, err);
  });
}
