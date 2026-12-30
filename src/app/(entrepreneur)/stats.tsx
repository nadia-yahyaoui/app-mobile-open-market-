import { useMemo } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { EntrepreneurHeader } from "../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { useBusinessPages } from "../../hooks/use-business-pages";
import { useOwnerOrders } from "../../hooks/use-orders";

export default function EntrepreneurStatsScreen() {
  const { user } = useAuth();
  const { pages, loading: loadingPages } = useBusinessPages();
  const { orders, loading: loadingOrders } = useOwnerOrders(user?.uid);

  const stats = useMemo(() => {
    const completed = orders.filter((o) => o.status === "completed");
    const pending = orders.filter((o) => o.status === "pending");
    const rejected = orders.filter((o) => o.status === "rejected");

    const revenue = completed.reduce((s, o) => s + o.totalAmount, 0);
    const avgBasket = completed.length > 0 ? revenue / completed.length : 0;

    const paid = orders.filter((o) => o.paymentStatus === "paid");
    const paidRevenue = paid.reduce((s, o) => s + o.totalAmount, 0);

    return {
      totalOrders: orders.length,
      completedCount: completed.length,
      pendingCount: pending.length,
      rejectedCount: rejected.length,
      revenue,
      avgBasket,
      paidRevenue,
      completionRate:
        orders.length > 0 ? (completed.length / orders.length) * 100 : 0,
    };
  }, [orders]);

  if (loadingPages || loadingOrders) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <View style={styles.screen}>
      <EntrepreneurHeader title="Statistiques" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.grid}>
          <View style={styles.card}>
            <Text style={styles.label}>Chiffre d'affaires</Text>
            <Text style={styles.value}>{stats.revenue.toFixed(2)} TND</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Encaissé</Text>
            <Text style={[styles.value, { color: COLORS.accent }]}>
              {stats.paidRevenue.toFixed(2)} TND
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Commandes totales</Text>
            <Text style={styles.value}>{stats.totalOrders}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Commandes terminées</Text>
            <Text style={[styles.value, { color: COLORS.accent }]}>
              {stats.completedCount}
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>En attente</Text>
            <Text style={[styles.value, { color: COLORS.secondary }]}>
              {stats.pendingCount}
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Refusées</Text>
            <Text style={[styles.value, { color: COLORS.danger }]}>
              {stats.rejectedCount}
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Panier moyen</Text>
            <Text style={styles.value}>{stats.avgBasket.toFixed(2)} TND</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.label}>Taux de complétion</Text>
            <Text style={styles.value}>
              {stats.completionRate.toFixed(1)} %
            </Text>
          </View>
        </View>

        <View style={styles.pagesCard}>
          <Text style={styles.sectionTitle}>Mes pages</Text>
          {pages.length === 0 ? (
            <Text style={styles.empty}>Aucune Business Page.</Text>
          ) : (
            pages.map((p) => (
              <View key={p.businessPageId} style={styles.pageRow}>
                <Text style={styles.pageName}>{p.businessName}</Text>
                <Text style={styles.pageMeta}>
                  {p.type === "product_seller" ? "Vendeur" : "Prestataire"}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, paddingBottom: 40 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    width: "47%",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
  },
  label: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  value: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  pagesCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 12,
  },
  pageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  pageName: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.text },
  pageMeta: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  empty: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
  },
});
