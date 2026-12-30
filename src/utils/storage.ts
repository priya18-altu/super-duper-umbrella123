import AsyncStorage from '@react-native-async-storage/async-storage';
import { Festival, FestivalCategory, PlanivaState } from '../types';
import { createSeedFestivals } from '../data/seed';

const STORAGE_KEY = '@planiva_state_v1';

function inferFestivalCategory(festival: Partial<Festival>): FestivalCategory {
  if (festival.category) return festival.category;
  const name = (festival.name || '').toLowerCase();
  if (name.includes('cultural') || name.includes('palette')) return 'Cultural';
  if (name.includes('traditional') || name.includes('heritage') || name.includes('diya')) {
    return 'Traditional';
  }
  if (name.includes('native') || name.includes('roots') || name.includes('harvest')) {
    return 'Native';
  }
  if (name.includes('tech') || name.includes('byte')) return 'Tech';
  if (name.includes('music') || name.includes('beats') || name.includes('neon')) {
    return 'Music';
  }
  return 'Campus';
}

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
    const seedFestivals = createSeedFestivals();
    const seedByName = new Map(
      seedFestivals.map((sf) => [sf.name.trim().toLowerCase(), sf])
    );

    const migratedFestivals: Festival[] =
      Array.isArray(parsed.festivals) && parsed.festivals.length > 0
        ? parsed.festivals.map((f) => {
            const match = seedByName.get((f.name || '').trim().toLowerCase());
            return {
              ...f,
              category: inferFestivalCategory(f),
              description:
                f.description ||
                match?.description ||
                f.tagline ||
                'Join fellow students for an unforgettable campus festival experience.',
              imageKey: f.imageKey || match?.imageKey,
              history:
                f.history ||
                match?.history ||
                'A student-celebrated festival bringing the campus community together to share joy, talent, and stories.',
              importance:
                f.importance ||
                match?.importance ||
                'Strengthens community spirit, celebrates creativity, and preserves meaningful shared traditions.',
              traditions:
                Array.isArray(f.traditions) && f.traditions.length > 0
                  ? f.traditions
                  : match?.traditions ?? [
                      'Opening welcome gathering with friends and clubs',
                      'Sharing music, food, and group photos',
                    ],
              celebrations:
                Array.isArray(f.celebrations) && f.celebrations.length > 0
                  ? f.celebrations
                  : match?.celebrations ?? [
                      'Live performances, interactive booths, and workshops',
                      'Community dining and evening celebration highlights',
                    ],
              culturalTip:
                f.culturalTip ||
                match?.culturalTip ||
                'Arrive a bit early to explore booths and find a great spot with your crew.',
            };
          })
        : seedFestivals;

    return {
      profile: parsed.profile,
      user: parsed.user ?? null,
      isAuthenticated: Boolean(parsed.isAuthenticated && parsed.user),
      festivals: migratedFestivals,
      events: parsed.events,
      expenses: parsed.expenses,
      checklist: parsed.checklist.map((item) => ({
        ...item,
        description: typeof item.description === 'string' ? item.description : '',
      })),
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
