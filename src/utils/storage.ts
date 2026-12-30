import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlanivaState } from '../types';
import { createSeedFestivals } from '../data/seed';

const STORAGE_KEY = '@planiva_state_v1';

export async function loadPlanivaState(): Promise<PlanivaState | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlanivaState>;
    if (
      !parsed ||
      !parsed.profile ||
      !Array.isArray(parsed.events) ||
      !Array.isArray(parsed.expenses) ||
      !Array.isArray(parsed.checklist)
    ) {
      return null;
    }
    return {
      profile: parsed.profile,
      user: parsed.user ?? null,
      isAuthenticated: Boolean(parsed.isAuthenticated && parsed.user),
      festivals:
        Array.isArray(parsed.festivals) && parsed.festivals.length > 0
          ? parsed.festivals
          : createSeedFestivals(),
      events: parsed.events,
      expenses: parsed.expenses,
      checklist: parsed.checklist,
    };
  } catch {
    return null;
  }
}

export async function savePlanivaState(state: PlanivaState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors in restricted environments
  }
}
