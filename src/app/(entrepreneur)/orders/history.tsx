import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { useOwnerOrders } from "../../../hooks/use-orders";

export default function OrdersHistoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, loading, refresh } = useOwnerOrders(user?.uid);

  const history = orders.filter((o) => o.status === "completed");

  if (loading) {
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
      <EntrepreneurHeader title="Historique des commandes" />
      <FlatList
        data={history}
        keyExtractor={(o) => o.orderId}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        onRefresh={refresh}
        refreshing={loading}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>📚</Text>
            <Text style={styles.emptyTitle}>Historique vide</Text>
            <Text style={styles.emptyText}>
              Les commandes terminées apparaîtront ici automatiquement.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push(`/(entrepreneur)/orders/${item.orderId}`)
            }
          >
            <View style={styles.row}>
              <Text style={styles.orderId}>
                #{item.orderId.slice(0, 6).toUpperCase()}
              </Text>
              <Text style={styles.total}>
                {item.totalAmount.toFixed(2)} {item.currency}
              </Text>
            </View>
            <Text style={styles.items} numberOfLines={1}>
              {item.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}
            </Text>
            <Text style={styles.date}>
              Terminée le{" "}
              {item.completedAt
                ? new Date(
                    (item.completedAt as any)?.toDate?.() ?? item.completedAt,
                  ).toLocaleDateString("fr-FR")
                : "—"}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.text },
  total: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.primary },
  items: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginVertical: 8,
  },
  date: { fontSize: 12, fontFamily: FONTS.regular, color: COLORS.textMuted },
  emptyState: { alignItems: "center", marginTop: 60, paddingHorizontal: 20 },
  emptyTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
  },
});
