import { useFocusEffect, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomNav } from "../../../components/common/BottomNav";
import { COLORS, FONTS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { useClientOrders } from "../../../hooks/use-orders";

export default function ClientOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, loading, refresh } = useClientOrders(user?.uid);

  const [tab, setTab] = useState<"active" | "history">("active");

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const active = orders.filter(
    (o) => o.status !== "completed" && o.status !== "cancelled",
  );
  const history = orders.filter(
    (o) => o.status === "completed" || o.status === "cancelled",
  );
  const data = tab === "active" ? active : history;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={goBack}>
          <ArrowLeft size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Mes Commandes</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === "active" && styles.tabActive]}
          onPress={() => setTab("active")}
        >
          <Text
            style={[styles.tabText, tab === "active" && styles.tabTextActive]}
          >
            En cours ({active.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === "history" && styles.tabActive]}
          onPress={() => setTab("history")}
        >
          <Text
            style={[styles.tabText, tab === "history" && styles.tabTextActive]}
          >
            Historique ({history.length})
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(i) => i.orderId}
          contentContainerStyle={{ padding: 24, paddingBottom: 110 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {tab === "active"
                ? "Aucune commande en cours."
                : "Historique vide."}
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                router.push({
                  pathname: "/(client)/orders/[orderId]",
                  params: { orderId: item.orderId },
                })
              }
            >
              <View style={styles.cardHeader}>
                <Text style={styles.orderId}>#{item.orderId.slice(0, 6)}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {item.status.toUpperCase()}
                  </Text>
                </View>
              </View>
              <Text style={styles.total}>
                {item.totalAmount.toFixed(2)} {item.currency || "TND"}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: { padding: 4 },
  title: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },
  tabs: { flexDirection: "row", padding: 16, gap: 12 },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: "center",
  },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: {
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
    fontSize: 13,
  },
  tabTextActive: { color: "#fff" },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  orderId: { fontFamily: FONTS.bold, color: COLORS.text },
  total: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.primary },
  badge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 10, fontFamily: FONTS.bold, color: COLORS.textMuted },
  empty: {
    textAlign: "center",
    color: COLORS.textMuted,
    marginTop: 40,
    fontFamily: FONTS.regular,
  },
});
