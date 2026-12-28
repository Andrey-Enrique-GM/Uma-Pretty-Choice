import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';



let isMuted = false;


export function setHapticsMuted(muted: boolean) {
  isMuted = muted;
}


export const haptics = {
    
  /** Toque ligero: cambiar Uma, agregar opción, guardar preset, botones del podio */
  light: async () => {
    if (isMuted) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // Ignora si el dispositivo/navegador no soporta vibración
    }
  },


  /** Toque firme: iniciar carrera */
  medium: async () => {
    if (isMuted) return;
    try {
      await Haptics.impact({ style: ImpactStyle.Medium });
    } catch {}
  },


  /** Celebración: la Uma ganadora cruza la meta */
  win: async () => {
    if (isMuted) return;
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {}
  },


  /** Advertencia leve: eliminar opción o preset */
  warning: async () => {
    if (isMuted) return;
    try {
      await Haptics.notification({ type: NotificationType.Warning });
    } catch {}
  },
};
