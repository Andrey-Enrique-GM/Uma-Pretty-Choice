import { Racer } from '../types/uma';
import { UMA_ROSTER } from '../data/umas';



const CURRENT_LIST_KEY = 'uma_choice_current_list';
const PRESETS_KEY = 'uma_choice_presets';


export interface SavedItem {
  optionText: string;
  umaId: string;
}


export interface RacePreset {
  id: string;
  name: string;
  items: SavedItem[];
}


// Convierte los Racers actuales en un formato ligero para guardar
export function serializeRacers(racers: Racer[]): SavedItem[] {
  return racers.map((r) => ({
    optionText: r.optionText,
    umaId: r.uma.id,
  }));
}


// Convierte lo guardado de vuelta a Racers listos para correr
export function deserializeRacers(items: SavedItem[]): Racer[] {
  return items.map((item, idx) => {
    const uma =
      UMA_ROSTER.find((u) => u.id === item.umaId) ||
      UMA_ROSTER[idx % UMA_ROSTER.length];
    return {
      optionText: item.optionText,
      uma,
      position: 0,
      finished: false,
      state: 'idle',
    };
  });
}


// Auto-guardado de la lista actual
export function saveCurrentList(racers: Racer[]) {
  try {
    localStorage.setItem(CURRENT_LIST_KEY, JSON.stringify(serializeRacers(racers)));
  } catch (err) {
    console.warn('No se pudo guardar la lista actual:', err);
  }
}


export function loadCurrentList(): Racer[] | null {
  try {
    const raw = localStorage.getItem(CURRENT_LIST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return deserializeRacers(parsed);
  } catch {
    return null;
  }
}


// Presets
export function loadPresets(): RacePreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RacePreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}


export function savePresets(presets: RacePreset[]) {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  } catch (err) {
    console.warn('No se pudieron guardar los presets:', err);
  }
}
