import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Heart } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuthAction } from "../../hooks/use-auth-action";
import { useFavorites } from "../../hooks/use-favorites";
import { getOfferById } from "../../services/offers.service";
import { Offer } from "../../types/offer";
import { Button } from "../ui/button";

export function OfferDetailView() {
  const router = useRouter();
  const { offerId } = useLocalSearchParams<{ offerId: string }>();
  const { requireAuth, user } = useAuthAction();
  const { favorites, addFavorite, removeFavorite } = useFavorites(user?.uid);

  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!offerId) return;
    getOfferById(offerId)
      .then(setOffer)
      .catch((e) => console.warn("Erreur offre", e))
      .finally(() => setLoading(false));
  }, [offerId]);

  if (loading || !offer) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const isFav = favorites.some(
    (f) => f.businessPageId === offer.businessPageId,
  );

  const toggleFav = () => {
    requireAuth(async () => {
      if (isFav) await removeFavorite(offer.businessPageId);
      else await addFavorite(offer.businessPageId);
    }, `/offer/${offer.offerId}`);
  };

  const order = () => {
    requireAuth(() => {
      router.push({
        pathname: "/(client)/orders/checkout",
        params: { offerId: offer.offerId, pageId: offer.businessPageId },
      });
    }, `/offer/${offer.offerId}`);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View style={styles.imageWrapper}>
        {offer.images?.[0] ? (
          <Image source={{ uri: offer.images[0] }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={{ fontSize: 60 }}>🛍️</Text>
          </View>
        )}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={22} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.favBtn} onPress={toggleFav}>
          <Heart
            size={22}
            color={isFav ? "#EF4444" : "#fff"}
            fill={isFav ? "#EF4444" : "transparent"}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        <Text style={styles.name}>{offer.name}</Text>
        <Text style={styles.category}>{offer.category}</Text>
        <Text style={styles.price}>{offer.price.toFixed(2)} TND</Text>
        <Text style={styles.description}>{offer.description}</Text>

        <TouchableOpacity
          style={styles.vendor}
          onPress={() =>
            router.push({
              pathname: "/business-page/[pageId]",
              params: { pageId: offer.businessPageId },
            })
          }
        >
          <Text style={styles.vendorLabel}>
            Voir le profil de l'entrepreneur →
          </Text>
        </TouchableOpacity>

        <Button
          title="Commander"
          onPress={order}
          variant="secondary"
          style={{ marginTop: 24 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  imageWrapper: { width: "100%", height: 280, backgroundColor: "#E2E8F0" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholder: { flex: 1, justifyContent: "center", alignItems: "center" },
  backBtn: {
    position: "absolute",
    top: 50,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 10,
    borderRadius: 20,
  },
  favBtn: {
    position: "absolute",
    top: 50,
    right: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 10,
    borderRadius: 20,
  },
  body: { padding: 24 },
  name: { fontSize: 24, fontFamily: FONTS.bold, color: COLORS.text },
  category: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginTop: 4,
    textTransform: "uppercase",
  },
  price: {
    fontSize: 28,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginVertical: 16,
  },
  description: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.text,
    lineHeight: 22,
  },
  vendor: {
    marginTop: 24,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  vendorLabel: { color: COLORS.primary, fontFamily: FONTS.semiBold },
});
