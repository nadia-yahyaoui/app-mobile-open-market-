import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { COLORS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { createOrder } from "../../../services/orders.service";

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { offerId, profileId } = useLocalSearchParams<{
    offerId: string;
    profileId: string;
  }>();

  // Dans un vrai cas, on récupérerait les infos de l'offre via Firestore (offerId) pour avoir le prix exact.
  // Pour cet exemple, on simule le prix.
  const [price] = useState(25.0);
  const [quantity, setQuantity] = useState("1");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!user || !profileId) return;
    if (!address)
      return Alert.alert(
        "Erreur",
        "Veuillez saisir votre adresse de livraison.",
      );

    setLoading(true);
    try {
      await createOrder({
        clientId: user.uid,
        businessProfileId: profileId,
        ownerUserId: "id_du_proprietaire_du_profil", // À récupérer via le profil
        items: [
          {
            itemId: offerId || "temp_id",
            itemType: "product",
            name: "Produit commandé",
            unitPrice: price,
            quantity: parseInt(quantity),
          },
        ],
        totalAmount: price * parseInt(quantity),
        currency: "EUR",
        status: "pending",
        paymentStatus: "unpaid",
        deliveryAddress: {
          city: "Casablanca",
          street: address,
          zipCode: "20000",
        },
      });

      Alert.alert(
        "Commande validée ! 🎉",
        "Vous recevrez une notification quand le vendeur acceptera.",
      );
      router.replace("/(client)/orders");
    } catch (error: any) {
      Alert.alert("Erreur", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Finaliser la commande</Text>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Quantité</Text>
          <View style={styles.counter}>
            <TouchableOpacity
              onPress={() =>
                setQuantity(String(Math.max(1, parseInt(quantity) - 1)))
              }
              style={styles.counterBtn}
            >
              <Text style={styles.counterText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{quantity}</Text>
            <TouchableOpacity
              onPress={() => setQuantity(String(parseInt(quantity) + 1))}
              style={styles.counterBtn}
            >
              <Text style={styles.counterText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>Total à payer</Text>
        <Text style={styles.totalPrice}>
          {(price * parseInt(quantity)).toFixed(2)} €
        </Text>
        <Text style={styles.paymentNote}>
          Paiement à la livraison ou par virement (géré manuellement par le
          vendeur).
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
        title={loading ? "Validation..." : `Confirmer la commande`}
        onPress={onSubmit}
        loading={loading}
        variant="secondary"
        style={{ marginTop: 16 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: COLORS.background,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 24,
  },
  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: { fontSize: 16, fontWeight: "600", color: COLORS.textMuted },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 4,
  },
  counterBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
  },
  counterText: { fontSize: 20, fontWeight: "600", color: COLORS.text },
  counterValue: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    marginHorizontal: 12,
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  totalPrice: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.primary,
    marginTop: 8,
  },
  paymentNote: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 8,
    fontStyle: "italic",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },
});
