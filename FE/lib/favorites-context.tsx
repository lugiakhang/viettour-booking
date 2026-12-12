'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiFetch } from './api';
import { useAuth } from './auth-context';
import type { ApiTourSummary } from './tour-adapter';

export interface FavoriteTour {
  id: string;
  createdAt: string;
  tour: ApiTourSummary;
}

interface FavoritesContextValue {
  favoriteIds: Set<string>;
  favorites: FavoriteTour[];
  isLoading: boolean;
  isFavorite: (tourId: string) => boolean;
  toggleFavorite: (tourId: string) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteTour[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    setIsLoading(true);
    try {
      const data = await apiFetch<FavoriteTour[]>('/favorites/me');
      setFavorites(data);
    } catch {
      setFavorites([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const toggleFavorite = useCallback(
    async (tourId: string) => {
      if (!user) return;
      const already = favorites.some((f) => f.tour.id === tourId);
      if (already) {
        setFavorites((prev) => prev.filter((f) => f.tour.id !== tourId));
        await apiFetch(`/favorites/${tourId}`, { method: 'DELETE' }).catch(() => refresh());
      } else {
        await apiFetch(`/favorites/${tourId}`, { method: 'POST' });
        await refresh();
      }
    },
    [user, favorites, refresh],
  );

  const favoriteIds = new Set(favorites.map((f) => f.tour.id));

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        favorites,
        isLoading,
        isFavorite: (tourId: string) => favoriteIds.has(tourId),
        toggleFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites phải được dùng bên trong FavoritesProvider');
  }
  return ctx;
}
