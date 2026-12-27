import { useCallback, useEffect, useState } from "react";
import { getClientFavorites } from "../services/favorites.service";
import { Favorite } from "../types/favorite";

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
      setFavorites(await getClientFavorites(clientId));
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  return { favorites, loading, refresh };
}
