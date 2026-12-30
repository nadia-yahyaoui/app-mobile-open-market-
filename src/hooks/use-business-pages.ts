import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  getUserBusinessPages,
  purgeExpiredDeletedPages,
} from "../services/business-pages.service";
import { BusinessPage } from "../types/business-page";
import { useAuth } from "./use-auth";

export function useBusinessPages() {
  const { user } = useAuth();
  const [pages, setPages] = useState<BusinessPage[]>([]);
  const [deletedPages, setDeletedPages] = useState<BusinessPage[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPages = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Purge les pages supprimées depuis > 30 jours
      await purgeExpiredDeletedPages(user.uid);

      const data = await getUserBusinessPages(user.uid);
      setPages(data.filter((p) => p.status !== "deleted"));
      setDeletedPages(data.filter((p) => p.status === "deleted"));
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchPages();
    }, [fetchPages]),
  );

  return { pages, deletedPages, loading, refresh: fetchPages };
}
