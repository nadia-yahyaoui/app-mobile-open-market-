// src/hooks/use-business-pages.ts
import { useFocusEffect } from "expo-router"; // <-- IMPORTANT
import { useCallback, useState } from "react";
import { getUserBusinessPages } from "../services/business-pages.service";
import { BusinessPage } from "../types/business-page";
import { useAuth } from "./use-auth";

export function useBusinessPages() {
  const { user } = useAuth();
  const [pages, setPages] = useState<BusinessPage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPages = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getUserBusinessPages(user.uid);
      setPages(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Recharge les données à chaque fois que l'écran est affiché
  useFocusEffect(
    useCallback(() => {
      fetchPages();
    }, [fetchPages]),
  );

  return { pages, loading, refresh: fetchPages };
}
