import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { COLORS, FONTS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { getBusinessPageById } from "../../../services/business-pages.service";
import { getOfferById } from "../../../services/offers.service";
import { createOrder } from "../../../services/orders.service";
import { Offer } from "../../../types/offer";

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const {
    offerId,
    pageId,
    quantity: initialQuantity,
  } = useLocalSearchParams<{
    offerId: string;
    pageId: string;
    quantity?: string;
  }>();

  const [offer, setOffer] = useState<Offer | null>(null);
  const [ownerId, setOwnerId] = useState("");
  const [quantity, setQuantity] = useState(
    Math.max(1, Number(initialQuantity) || 1),
  );
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(client)/orders");
  };

  useEffect(() => {
    (async () => {
      try {
        if (offerId) setOffer(await getOfferById(offerId));
        if (pageId) {
          const page = await getBusinessPageById(pageId);
          if (!page) throw new Error("Profil professionnel introuvable.");
          setOwnerId(page.ownerUserId);
        }
      } catch (e) {
        console.warn("Erreur chargement checkout", e);
      } finally {
        setInitialLoading(false);
      }
    })();
  }, [offerId, pageId]);

  const onSubmit = async () => {
    if (!user || !offer || !ownerId || !pageId) return;

    if (!address.trim()) {
      const msg = "Veuillez saisir votre adresse.";
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Erreur", msg);
      return;
    }

    const isProduct = offer.offerType === "product";
    const maxQuantity = isProduct ? Math.max(0, offer.stock ?? 0) : 1;

    if (isProduct) {
      if (maxQuantity <= 0) {
        const msg = "Ce produit n'est plus disponible.";
        if (Platform.OS === "web") window.alert(msg);
        else Alert.alert("Rupture de stock", msg);
        return;
      }

      if (quantity > maxQuantity) {
        const msg = "Quantité demandée indisponible.";
        if (Platform.OS === "web") window.alert(msg);
        else Alert.alert("Stock insuffisant", msg);
        return;
      }
    }

    setLoading(true);

    try {
      await createOrder({
        clientId: user.uid,
        businessPageId: pageId,
        ownerUserId: ownerId,
        items: [
          {
            itemId: offer.offerId,
            itemType: offer.offerType,
            name: offer.name,
            unitPrice: offer.price,
            quantity: isProduct ? quantity : 1,
            ...(offer.images?.[0] ? { imageURL: offer.images[0] } : {}),
          },
        ],
        totalAmount: offer.price * (isProduct ? quantity : 1),
        currency: offer.currency || "TND",
        status: "pending",
        paymentStatus: "unpaid",
        deliveryAddress: {
          city: "",
          street: address.trim(),
          zipCode: "",
        },
      });

      const okMsg = "Votre commande a été créée !";
      if (Platform.OS === "web") window.alert(okMsg);
      else Alert.alert("Succès", okMsg);

      router.replace("/(client)/orders");
    } catch (e: any) {
      const msg = e?.message || "Erreur lors de la création de la commande.";
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Erreur", msg);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading || !offer) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const isProduct = offer.offerType === "product";
  const maxQuantity = isProduct ? Math.max(0, offer.stock ?? 0) : 1;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={goBack}>
          <ArrowLeft size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Finaliser la commande</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.card}>
        <Text style={styles.offerName}>{offer.name}</Text>
        <Text style={styles.offerPrice}>{offer.price.toFixed(2)} TND</Text>

        {isProduct && (
          <View style={styles.row}>
            <Text style={styles.label}>Quantité</Text>
            <View style={styles.counter}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setQuantity((p) => Math.max(1, p - 1))}
                disabled={quantity <= 1}
              >
                <Minus size={16} color={COLORS.text} />
              </TouchableOpacity>

              <Text style={styles.counterValue}>{quantity}</Text>

              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setQuantity((p) => Math.min(p + 1, maxQuantity))}
                disabled={quantity >= maxQuantity}
              >
                <Plus size={16} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.divider} />
        <Text style={styles.label}>Total</Text>
        <Text style={styles.totalPrice}>
          {(offer.price * (isProduct ? quantity : 1)).toFixed(2)} TND
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Adresse de livraison</Text>
        <Input
          label="Adresse complète *"
          value={address}
          onChangeText={setAddress}
          placeholder="Ex: 12 Rue des Fleurs..."
          multiline
        />
      </View>

      <Button
        title={loading ? "Validation..." : "Confirmer la commande"}
        onPress={onSubmit}
        loading={loading}
        variant="secondary"
        style={{ marginTop: 12 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 100 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    marginBottom: 8,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },

  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginHorizontal: 24,
    marginTop: 16,
  },
  offerName: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  offerPrice: {
    fontSize: 16,
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
    marginTop: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
  },
  counter: { flexDirection: "row", alignItems: "center", gap: 12 },
  counterBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  counterValue: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    minWidth: 24,
    textAlign: "center",
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  totalPrice: {
    fontSize: 28,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 12,
  },
});
