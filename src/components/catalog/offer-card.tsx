import { useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { Offer } from "../../types/offer";

interface Props {
  offer: Offer;
  isFav?: boolean;
  onToggleFav?: () => void;
}

export function OfferCard({ offer, isFav = false, onToggleFav }: Props) {
  const router = useRouter();

  const openDetail = () => {
    router.push({
      pathname: "/offer/[offerId]",
      params: { offerId: offer.offerId },
    });
  };

  const handleFavorite = (e: any) => {
    e?.stopPropagation?.();
    onToggleFav?.();
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={openDetail}
    >
      <View style={styles.imageWrapper}>
        {offer.images?.[0] ? (
          <Image source={{ uri: offer.images[0] }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={{ fontSize: 32 }}>
              {offer.offerType === "service" ? "🛠️" : "🛍️"}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.favBtn}
          onPress={handleFavorite}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Heart
            size={18}
            color={isFav ? "#EF4444" : COLORS.textMuted}
            fill={isFav ? "#EF4444" : "transparent"}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {offer.name}
        </Text>
        <Text style={styles.category}>{offer.category}</Text>
        <Text style={styles.price}>{offer.price.toFixed(2)} TND</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  imageWrapper: { width: "100%", height: 130, backgroundColor: "#F1F5F9" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholder: { flex: 1, justifyContent: "center", alignItems: "center" },
  favBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#fff",
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
  },
  content: { padding: 12 },
  name: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.text },
  category: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  price: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: 6,
  },
});
