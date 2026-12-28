let currentAudio: HTMLAudioElement | null = null;
let isMuted = false;



export function setSoundMuted(muted: boolean) {
  isMuted = muted;
  if (muted && currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
}


export function playUmaSound(folder: string, type: 'select' | 'win') {
  if (isMuted) return;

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
