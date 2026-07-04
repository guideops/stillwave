import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useSyncExternalStore } from 'react';

/**
 * Minimal persistent store: module-level state + subscribers, hydrated from
 * AsyncStorage once, persisted on every set. Keeps favorites/stats in sync
 * across screens without a state library.
 */
function createPersistentStore<T>(key: string, initial: T) {
  let state = initial;
  let hydrated = false;
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((l) => l());

  const hydrate = async () => {
    if (hydrated) return;
    hydrated = true;
    try {
      const raw = await AsyncStorage.getItem(key);
      if (raw != null) {
        state = { ...initial, ...JSON.parse(raw) };
        emit();
      }
    } catch {
      // Fresh start beats a crash — keep defaults.
    }
  };

  const set = (update: Partial<T> | ((prev: T) => T)) => {
    state = typeof update === 'function' ? (update as (prev: T) => T)(state) : { ...state, ...update };
    emit();
    AsyncStorage.setItem(key, JSON.stringify(state)).catch(() => {});
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    void hydrate();
    return () => listeners.delete(listener);
  };

  return { subscribe, getSnapshot: () => state, set };
}

interface FavoritesState {
  ids: string[];
}

interface StatsState {
  sessions: number;
  minutes: number;
  recents: string[];
}

const favoritesStore = createPersistentStore<FavoritesState>('sw:favorites', { ids: [] });
const statsStore = createPersistentStore<StatsState>('sw:stats', { sessions: 0, minutes: 0, recents: [] });

export function useFavorites() {
  const state = useSyncExternalStore(favoritesStore.subscribe, favoritesStore.getSnapshot, favoritesStore.getSnapshot);

  const toggle = useCallback((id: string) => {
    favoritesStore.set((prev) => ({
      ids: prev.ids.includes(id) ? prev.ids.filter((x) => x !== id) : [...prev.ids, id],
    }));
  }, []);

  const isFavorite = useCallback((id: string) => state.ids.includes(id), [state.ids]);

  return { favorites: state.ids, toggle, isFavorite };
}

export function usePracticeStats() {
  const state = useSyncExternalStore(statsStore.subscribe, statsStore.getSnapshot, statsStore.getSnapshot);

  const recordSession = useCallback((methodId: string, seconds: number) => {
    statsStore.set((prev) => ({
      sessions: prev.sessions + 1,
      minutes: prev.minutes + Math.max(1, Math.round(seconds / 60)),
      recents: [methodId, ...prev.recents.filter((x) => x !== methodId)].slice(0, 4),
    }));
  }, []);

  return { ...state, recordSession };
}
