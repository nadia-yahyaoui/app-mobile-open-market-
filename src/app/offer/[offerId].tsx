import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Button } from "../../components/ui/button";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuthAction } from "../../hooks/use-auth-action";
import { useFavorites } from "../../hooks/use-favorites";
import { getOfferById } from "../../services/offers.service";
import { Offer } from "../../types/offer";

export default function OfferDetailScreen() {
  const router = useRouter();
  const { offerId } = useLocalSearchParams<{ offerId: string }>();

  const { requireAuth, user } = useAuthAction();
  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites(
    user?.uid,
  );

  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!offerId) return;

    getOfferById(offerId)
      .then(setOffer)
      .catch((e) => console.warn(e))
      .finally(() => setLoading(false));
  }, [offerId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Chargement de l'offre...</Text>
      </View>
    );
  }

  if (!offer) {
    return (
      <View style={styles.center}>
        <ShoppingBag size={42} color={COLORS.textMuted} />
        <Text style={styles.errorTitle}>Offre introuvable</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const favoriteType = offer.offerType === "product" ? "product" : "service";

  const isFav = isFavorite(favoriteType, offer.businessPageId, offer.offerId);
  const isProduct = offer.offerType === "product";
  const maxQuantity = isProduct ? Math.max(0, offer.stock ?? 0) : 1;
  const isAvailable = isProduct
    ? maxQuantity > 0
    : offer.isAvailable !== false;

  const toggleFav = () => {
    requireAuth(async () => {
      if (isFav) {
        await removeFavorite(favoriteType, offer.businessPageId, offer.offerId);
      } else {
        await addFavorite(favoriteType, offer.businessPageId, offer.offerId);
      }
    }, `/offer/${offer.offerId}`);
  };

  const order = () => {
    if (!isAvailable) return;

    requireAuth(() => {
      router.push({
        pathname: "/(client)/orders/checkout",
        params: {
          offerId: offer.offerId,
          pageId: offer.businessPageId,
          quantity: String(quantity),
        },
      });
    }, `/offer/${offer.offerId}`);
  };

  const totalPrice = offer.price * quantity;

  const increaseQuantity = () => {
    setQuantity((prev) => Math.min(prev + 1, maxQuantity));
  };

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* IMAGE SECTION */}
        <View style={styles.imageContainer}>
          {offer.images?.[0] ? (
            <Image source={{ uri: offer.images[0] }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <ShoppingBag size={65} color="#94A3B8" />
            </View>
          )}

          <View style={styles.imageOverlay} />

          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <ArrowLeft size={21} color="#1E293B" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.favoriteButton} onPress={toggleFav}>
            <Heart
              size={21}
              color={isFav ? "#EF4444" : "#1E293B"}
              fill={isFav ? "#EF4444" : "transparent"}
            />
          </TouchableOpacity>

          <View style={styles.imageLabel}>
            <Text style={styles.imageLabelText}>
              {isAvailable ? "OFFRE DISPONIBLE" : "OFFRE INDISPONIBLE"}
            </Text>
          </View>
        </View>

        {/* PRODUCT INFORMATION */}
        <View style={styles.body}>
          <View style={styles.categoryRow}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{offer.category}</Text>
            </View>
          </View>

          <Text style={styles.name}>{offer.name}</Text>

          <View style={styles.priceContainer}>
            <View>
              <Text style={styles.priceLabel}>
                {isProduct ? "Prix unitaire" : "Prix du service"}
              </Text>
              <View style={{ flexDirection: "row", alignItems: "baseline" }}>
                <Text style={styles.price}>{offer.price.toFixed(2)}</Text>
                <Text style={styles.currency}>TND</Text>
              </View>
            </View>
          </View>

          {/* QUANTITY SELECTOR - PRODUCTS ONLY */}
          {isProduct && (
            <View style={styles.quantitySection}>
              <View style={styles.quantityInfo}>
                <Text style={styles.quantityTitle}>Quantité</Text>
                <Text style={styles.stockText}>
                  {(offer.stock ?? 0) > 0
                    ? `${offer.stock} disponibles`
                    : "Rupture de stock"}
                </Text>
              </View>

              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={[
                    styles.quantityButton,
                    quantity <= 1 && styles.disabledQuantityButton,
                  ]}
                  onPress={decreaseQuantity}
                  disabled={quantity <= 1}
                >
                  <Minus
                    size={18}
                    color={quantity <= 1 ? "#CBD5E1" : COLORS.primary}
                  />
                </TouchableOpacity>

                <Text style={styles.quantityValue}>{quantity}</Text>

                <TouchableOpacity
                  style={[
                    styles.quantityButton,
                    quantity >= maxQuantity && styles.disabledQuantityButton,
                  ]}
                  onPress={increaseQuantity}
                  disabled={quantity >= maxQuantity}
                >
                  <Plus
                    size={18}
                    color={quantity >= maxQuantity ? "#CBD5E1" : COLORS.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={styles.separator} />

          {/* DESCRIPTION */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {offer.description ||
                "Aucune description disponible pour cette offre."}
            </Text>
          </View>

          {/* SELLER CARD */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Vendu par</Text>

            <TouchableOpacity
              style={styles.vendorCard}
              activeOpacity={0.8}
              onPress={() =>
                router.push({
                  pathname: "/business-page/[pageId]",
                  params: { pageId: offer.businessPageId },
                })
              }
            >
              <View style={styles.vendorIcon}>
                <Store size={23} color={COLORS.primary} />
              </View>

              <View style={styles.vendorInfo}>
                <Text style={styles.vendorName}>Profil professionnel</Text>
                <View style={styles.verifiedRow}>
                  <ShieldCheck size={13} color="#16A34A" />
                  <Text style={styles.verifiedText}>
                    Voir le profil de l'entrepreneur
                  </Text>
                </View>
              </View>

              <ChevronRight size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* TRUST INFORMATION */}
          <View style={styles.trustCard}>
            <ShieldCheck size={21} color="#16A34A" />
            <View style={styles.trustInfo}>
              <Text style={styles.trustTitle}>Achetez en toute confiance</Text>
              <Text style={styles.trustDescription}>
                Consultez le profil du vendeur avant de commander.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* FIXED BOTTOM BUTTON */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPrice}>
          <Text style={styles.bottomPriceLabel}>
            {isProduct
              ? `Total (${quantity} article${quantity > 1 ? "s" : ""})`
              : "Prix du service"}
          </Text>
          <Text style={styles.bottomPriceValue}>
            {totalPrice.toFixed(2)} TND
          </Text>
        </View>

        <View style={styles.orderButton}>
          <Button
            title={isAvailable ? "Commander" : "Indisponible"}
            onPress={order}
            variant="secondary"
            disabled={!isAvailable}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    gap: 12,
  },

  loadingText: {
    color: COLORS.textMuted,
    fontFamily: FONTS.medium,
    fontSize: 14,
  },

  errorTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },

  backText: {
    color: COLORS.primary,
    fontFamily: FONTS.semiBold,
    marginTop: 8,
  },

  scrollContent: {
    paddingBottom: 125,
  },

  imageContainer: {
    width: "100%",
    height: 320,
    backgroundColor: "#F1F5F9",
    position: "relative",
  },

  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },

  placeholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  imageOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.03)",
  },

  backButton: {
    position: "absolute",
    top: 55,
    left: 20,
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },

  favoriteButton: {
    position: "absolute",
    top: 55,
    right: 20,
    width: 43,
    height: 43,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },

  imageLabel: {
    position: "absolute",
    bottom: 18,
    left: 20,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
  },

  imageLabelText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    letterSpacing: 0.7,
  },

  body: {
    paddingHorizontal: 22,
    paddingTop: 25,
  },

  categoryRow: {
    flexDirection: "row",
    marginBottom: 12,
  },

  categoryBadge: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  categoryText: {
    fontSize: 11,
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
    textTransform: "uppercase",
  },

  name: {
    fontSize: 26,
    fontFamily: FONTS.bold,
    color: "#172033",
    lineHeight: 34,
  },

  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 13,
    marginBottom: 20,
  },

  price: {
    fontSize: 30,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },

  currency: {
    fontSize: 15,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
    marginLeft: 7,
  },

  priceLabel: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginBottom: 5,
  },

  quantitySection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E9EEF5",
  },

  quantityInfo: {
    flex: 1,
  },

  quantityTitle: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: "#172033",
  },

  stockText: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: "#16A34A",
    marginTop: 5,
  },

  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },

  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
  },

  disabledQuantityButton: {
    backgroundColor: "#F1F5F9",
  },

  quantityValue: {
    fontSize: 17,
    fontFamily: FONTS.bold,
    color: "#172033",
    minWidth: 20,
    textAlign: "center",
  },

  separator: {
    height: 1,
    backgroundColor: "#E9EDF2",
  },

  section: {
    marginTop: 25,
  },

  sectionTitle: {
    fontSize: 17,
    fontFamily: FONTS.bold,
    color: "#172033",
    marginBottom: 13,
  },

  description: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: "#64748B",
    lineHeight: 24,
  },

  vendorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E9EEF5",
    borderRadius: 16,
    padding: 15,
  },

  vendorIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#EDEFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  vendorInfo: {
    flex: 1,
    marginLeft: 13,
  },

  vendorName: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: "#172033",
  },

  verifiedRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
    gap: 4,
  },

  verifiedText: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: "#64748B",
  },

  trustCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderRadius: 14,
    padding: 15,
    marginTop: 25,
    gap: 12,
  },

  trustInfo: {
    flex: 1,
  },

  trustTitle: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: "#166534",
  },

  trustDescription: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: "#4B7C5B",
    marginTop: 4,
    lineHeight: 17,
  },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EDF0F4",
    paddingHorizontal: 20,
    paddingTop: 13,
    paddingBottom: 28,
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  bottomPrice: {
    flex: 1,
  },

  bottomPriceLabel: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },

  bottomPriceValue: {
    fontSize: 17,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: 3,
  },

  orderButton: {
    flex: 1.3,
  },
});
