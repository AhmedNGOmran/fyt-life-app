// On-device persistence with AsyncStorage. The shareable web page kept
// ticks only in memory; the app saves them so a session survives closing.
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DayState = {
  /** exId -> one boolean per set, in order. */
  done: Record<string, boolean[]>;
  /** exId -> raw weight text as typed, e.g. "20 kg". */
  loads: Record<string, string>;
  /** Name the user gave the Client Choice exercise for this day. */
  choice: string;
};

export type PersistedState = {
  bodyKg: number;
  days: Record<string, DayState>;
};

const STORAGE_KEY = 'fyt-life-state-v1';

export function emptyDayState(): DayState {
  return { done: {}, loads: {}, choice: '' };
}

export async function loadState(): Promise<PersistedState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedState;
    if (!parsed || typeof parsed.bodyKg !== 'number' || !parsed.days) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Persistence is best-effort; the session still works in memory.
  }
}
