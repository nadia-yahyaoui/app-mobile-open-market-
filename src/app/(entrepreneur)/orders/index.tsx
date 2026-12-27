import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { useOwnerOrders } from "../../../hooks/use-orders";

// Fonction utilitaire pour la couleur du badge
const getStatusColor = (status: string) => {
  switch (status) {
    case "pending":
      return { bg: "#FEF3C7", text: "#D97706" }; // Jaune
    case "accepted":
      return { bg: "#DBEAFE", text: "#2563EB" }; // Bleu
    case "completed":
      return { bg: "#D1FAE5", text: "#059669" }; // Vert
    case "rejected":
    case "cancelled":
      return { bg: "#FEE2E2", text: "#DC2626" }; // Rouge
    default:
      return { bg: COLORS.border, text: COLORS.textMuted };
  }
};

export default function EntrepreneurOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, loading } = useOwnerOrders(user?.uid);

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Commandes reçues</Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucune commande pour le moment.</Text>
        }
        renderItem={({ item }) => {
          const colors = getStatusColor(item.status);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                router.push(`/(entrepreneur)/orders/${item.orderId}`)
              }
            >
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>
                  Commande #{item.orderId.slice(0, 6)}
                </Text>
                <View style={[styles.badge, { backgroundColor: colors.bg }]}>
                  <Text style={[styles.badgeText, { color: colors.text }]}>
                    {item.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.clientName}>
                Client : {item.clientId.slice(0, 8)}...
              </Text>
              <View style={styles.divider} />
              <View style={styles.cardFooter}>
                <Text style={styles.itemCount}>
                  {item.items.length} article(s)
                </Text>
                <Text style={styles.total}>
                  {item.totalAmount.toFixed(2)} €
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 24, paddingTop: 60, backgroundColor: COLORS.surface },
  title: { fontSize: 28, fontWeight: "800", color: COLORS.text },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderId: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: "800" },
  clientName: { fontSize: 14, color: COLORS.textMuted, marginBottom: 12 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemCount: { fontSize: 13, color: COLORS.textMuted },
  total: { fontSize: 18, fontWeight: "800", color: COLORS.primary },
  empty: { textAlign: "center", marginTop: 40, color: COLORS.textMuted },
});
