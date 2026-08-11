import AsyncStorage from '@react-native-async-storage/async-storage';
import { CrmData } from './types';

// Single source of truth for persistence. Swapping to a cloud backend later
// means reimplementing just load() and save() (e.g. against Supabase) — the
// rest of the app talks only to these two functions via the store.

const KEY = 'zacs-crm:data:v1';

export const load = async (): Promise<CrmData | null> => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CrmData;
  } catch {
    return null;
  }
};

export const save = async (data: CrmData): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Swallow write errors for now; a cloud layer would surface/retry these.
  }
};

export const clear = async (): Promise<void> => {
  await AsyncStorage.removeItem(KEY);
};
