import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { useOrder } from "../../../hooks/use-orders"; // On va créer ce hook
import { updateOrderStatus } from "../../../services/orders.service";

export default function OrderDetailScreen() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const { order, loading } = useOrder(orderId);
  const [updating, setUpdating] = useState(false);

  const handleUpdateStatus = async (status: any) => {
    if (!user || !order) return;
    setUpdating(true);
    try {
      await updateOrderStatus(order.orderId, status, user.uid);
      Alert.alert("Succès", `Commande marquée comme : ${status}`);
    } catch (error: any) {
      Alert.alert("Erreur", error.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !order)
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Commande #{order.orderId.slice(0, 6)}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Détails</Text>
        <Text style={styles.label}>Statut actuel</Text>
        <Text style={styles.value}>{order.status.toUpperCase()}</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>Total</Text>
        <Text style={styles.totalPrice}>{order.totalAmount.toFixed(2)} €</Text>
      </View>

      {/* Actions */}
      <Text style={styles.sectionTitleAction}>Actions rapides</Text>

      {order.status === "pending" && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#D1FAE5" }]}
            onPress={() => handleUpdateStatus("accepted")}
            disabled={updating}
          >
            <Text style={{ color: "#059669", fontWeight: "700" }}>
              Accepter
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
            onPress={() => handleUpdateStatus("rejected")}
            disabled={updating}
          >
            <Text style={{ color: "#DC2626", fontWeight: "700" }}>Refuser</Text>
          </TouchableOpacity>
        </View>
      )}

      {order.status === "accepted" && (
        <TouchableOpacity
          style={[styles.mainActionBtn, { backgroundColor: COLORS.primary }]}
          onPress={() => handleUpdateStatus("completed")}
          disabled={updating}
        >
          <Text style={styles.mainActionText}>
            {updating ? "Mise à jour..." : "Marquer comme terminée"}
          </Text>
        </TouchableOpacity>
      )}

      {order.status === "completed" && (
        <TouchableOpacity
          style={[styles.mainActionBtn, { backgroundColor: COLORS.secondary }]}
          onPress={() =>
            router.push(`/(entrepreneur)/invoices?orderId=${order.orderId}`)
          }
        >
          <Text style={styles.mainActionText}>Générer la facture PDF</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: COLORS.background,
    paddingBottom: 40,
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
  label: { fontSize: 13, color: COLORS.textMuted, marginBottom: 4 },
  value: { fontSize: 16, fontWeight: "600", color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 16 },
  totalPrice: { fontSize: 28, fontWeight: "800", color: COLORS.primary },

  sectionTitleAction: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },
  actionRow: { flexDirection: "row", gap: 12 },
  actionBtn: { flex: 1, padding: 16, borderRadius: 12, alignItems: "center" },
  mainActionBtn: { padding: 16, borderRadius: 12, alignItems: "center" },
  mainActionText: { color: COLORS.surface, fontWeight: "700", fontSize: 16 },
});
