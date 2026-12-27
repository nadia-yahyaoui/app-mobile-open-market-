import { useCallback, useEffect, useState } from "react";
import { getOffersByProfile } from "../services/offers.service";
import { Offer } from "../types/offer";

export function useOffers(profileId?: string) {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!profileId) {
      setOffers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setOffers(await getOffersByProfile(profileId));
    } finally {
      setLoading(false);
    }
  }, [profileId]);

  useEffect(() => {
    refresh();
  }, [refresh]);
  return { offers, loading, refresh };
}
