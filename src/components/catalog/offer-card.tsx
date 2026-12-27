import { useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { Offer } from "../../types/offer";

interface Props {
  offer: Offer;
}

export function OfferCard({ offer }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push(`/(visitor)/business-profile/${offer.businessProfileId}`)
      }
      activeOpacity={0.9}
    >
      <View style={styles.imageContainer}>
        {offer.images && offer.images.length > 0 ? (
          <Image source={{ uri: offer.images[0] }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={{ fontSize: 32 }}>🛍️</Text>
          </View>
        )}

        {/* Bouton Favori (visuel) */}
        <View style={styles.favoriteBtn}>
          <Heart size={16} color={COLORS.textMuted} />
        </View>

        {/* Badge de type */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {offer.offerType === "product" ? "Produit" : "Service"}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {offer.name}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>{offer.price.toFixed(2)} €</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08, // Ombre un peu plus prononcée
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
    overflow: "hidden",
  },
  imageContainer: {
    width: "100%",
    height: 150,
    backgroundColor: "#F1F5F9",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  placeholderImage: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: COLORS.surface,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  badge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  content: {
    padding: 14,
  },
  title: {
    fontSize: 15,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
    marginBottom: 8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.secondary, // Couleur Orange pour le prix !
  },
});
