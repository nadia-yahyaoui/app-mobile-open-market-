import { useCallback, useEffect, useState } from "react";

import {
  addFavorite as addFavoriteService,
  getFavoritesByClient,
  removeFavorite as removeFavoriteService,
} from "../services/favorites.service";

import { Favorite, FavoriteType } from "../types/favorite";

export function useFavorites(clientId?: string) {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!clientId) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await getFavoritesByClient(clientId);
      setFavorites(data);
    } catch (error) {
      console.error("Erreur chargement favoris :", error);
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addFavorite = useCallback(
    async (type: FavoriteType, businessPageId: string, offerId?: string) => {
      if (!clientId) {
        throw new Error("Vous devez être connecté.");
      }

      await addFavoriteService(clientId, type, businessPageId, offerId);

      await refresh();
    },
    [clientId, refresh],
  );

  const removeFavorite = useCallback(
    async (type: FavoriteType, businessPageId: string, offerId?: string) => {
      if (!clientId) return;

      await removeFavoriteService(clientId, type, businessPageId, offerId);

      await refresh();
    },
    [clientId, refresh],
  );

  const isFavorite = useCallback(
    (type: FavoriteType, businessPageId: string, offerId?: string) => {
      return favorites.some(
        (favorite) =>
          favorite.type === type &&
          favorite.businessPageId === businessPageId &&
          (type === "business_page" || favorite.offerId === offerId),
      );
    },
    [favorites],
  );

  return {
    favorites,
    loading,
    refresh,
    addFavorite,
    removeFavorite,
    isFavorite,
  };
}
