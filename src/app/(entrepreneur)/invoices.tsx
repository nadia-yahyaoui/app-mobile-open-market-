import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../constants/theme";
import { useOrder } from "../../hooks/use-orders";
import { db } from "../../services/firebase";
import { createInvoice } from "../../services/invoices.service";
import { BusinessProfile } from "../../types/business-page";
import { generateAndShareInvoice } from "../../utils/invoice-pdf";

export default function InvoiceScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const router = useRouter();
  const { order, loading: loadingOrder } = useOrder(orderId);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(false);

  // Charger le profil pro lié à la commande
  useEffect(() => {
    if (order?.businessProfileId) {
      const fetchProfile = async () => {
        const snap = await getDoc(
          doc(db, "businessProfiles", order.businessProfileId),
        );
        if (snap.exists()) {
          setProfile({
            businessProfileId: snap.id,
            ...snap.data(),
          } as BusinessProfile);
        }
      };
      fetchProfile();
    }
  }, [order]);

  const handleGenerate = async () => {
    if (!order || !profile) return;
    setLoading(true);

    try {
      // 1. Créer les métadonnées dans Firestore (pour l'historique)
      const invoice = await createInvoice(profile.businessProfileId, {
        orderId: order.orderId,
        clientId: order.clientId,
        businessProfileId: profile.businessProfileId,
        ownerUserId: profile.ownerUserId,
        amount: order.totalAmount,
        currency: "EUR",
        sentToClient: false,
      });

      // 2. Lier la facture à la commande
      await updateDoc(doc(db, "orders", order.orderId), {
        invoiceId: invoice.invoiceId,
      });

      // 3. Générer le PDF et lancer le partage
      await generateAndShareInvoice(order, profile, invoice.invoiceNumber);

      Alert.alert("Succès", "La facture a été générée et partagée.");
      router.back();
    } catch (error: any) {
      Alert.alert("Erreur", error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingOrder || !order) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Facturation</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Résumé de la commande</Text>

        <View style={styles.row}>
          <Text style={styles.label}>N° de commande</Text>
          <Text style={styles.value}>#{order.orderId.slice(0, 8)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Montant</Text>
          <Text style={styles.totalAmount}>
            {order.totalAmount.toFixed(2)} €
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Statut de paiement</Text>
          <Text style={styles.value}>{order.paymentStatus.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          En cliquant sur le bouton ci-dessous, une facture PDF sera générée
          localement. Vous pourrez l'envoyer directement à votre client via
          WhatsApp, Email, etc.
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.generateBtn, loading && { opacity: 0.7 }]}
        onPress={handleGenerate}
        disabled={loading}
      >
        <Text style={styles.generateText}>
          {loading
            ? "Génération en cours..."
            : "📄 Générer & Partager la facture"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    paddingTop: 60,
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  backBtn: { marginRight: 16, padding: 8 },
  backIcon: { fontSize: 24, color: COLORS.text },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },

  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  label: { fontSize: 14, color: COLORS.textMuted },
  value: { fontSize: 15, fontWeight: "600", color: COLORS.text },
  totalAmount: { fontSize: 18, fontWeight: "800", color: COLORS.primary },

  infoBox: {
    backgroundColor: "#EEF2FF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  infoText: { color: "#3730A3", fontSize: 13, lineHeight: 20 },

  generateBtn: {
    backgroundColor: COLORS.secondary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  generateText: { color: COLORS.surface, fontSize: 16, fontWeight: "700" },
});
