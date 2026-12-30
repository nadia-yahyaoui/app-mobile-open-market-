import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { getOffersByPage } from "../services/offers.service";
import { Offer } from "../types/offer";

export function useOffers(businessPageId?: string) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!businessPageId) {
      setOffers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setOffers(await getOffersByPage(businessPageId));
    } finally {
      setLoading(false);
    }
  }, [businessPageId]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  return { offers, loading, refresh };
}
