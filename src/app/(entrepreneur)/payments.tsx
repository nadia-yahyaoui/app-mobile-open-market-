import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { EntrepreneurHeader } from "../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { useOwnerOrders } from "../../hooks/use-orders";

export default function EntrepreneurPaymentsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, loading } = useOwnerOrders(user?.uid);

  const pending = useMemo(
    () => orders.filter((o) => o.paymentStatus === "unpaid"),
    [orders],
  );
  const paid = useMemo(
    () => orders.filter((o) => o.paymentStatus === "paid"),
    [orders],
  );

  const totalPaid = paid.reduce((s, o) => s + o.totalAmount, 0);
  const totalPending = pending.reduce((s, o) => s + o.totalAmount, 0);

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
      <EntrepreneurHeader title="Paiements" />

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Encaissé</Text>
          <Text style={[styles.statValue, { color: COLORS.accent }]}>
            {totalPaid.toFixed(2)} TND
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>À encaisser</Text>
          <Text style={[styles.statValue, { color: COLORS.secondary }]}>
            {totalPending.toFixed(2)} TND
          </Text>
        </View>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.orderId}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>💳</Text>
            <Text style={styles.emptyTitle}>Aucun paiement</Text>
            <Text style={styles.emptyText}>
              Les paiements apparaissent dès qu'une commande est créée.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isPaid = item.paymentStatus === "paid";
          return (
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
                <Text
                  style={[
                    styles.status,
                    { color: isPaid ? COLORS.accent : COLORS.secondary },
                  ]}
                >
                  {isPaid ? "Payé" : "En attente"}
                </Text>
              </View>
              <Text style={styles.amount}>
                {item.totalAmount.toFixed(2)} {item.currency}
              </Text>
              {item.paymentReference ? (
                <Text style={styles.ref}>Réf: {item.paymentReference}</Text>
              ) : null}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  statsRow: {
    flexDirection: "row",
    padding: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  statValue: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    marginTop: 4,
  },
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
  status: { fontSize: 12, fontFamily: FONTS.bold },
  amount: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: 8,
  },
  ref: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 4,
  },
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
