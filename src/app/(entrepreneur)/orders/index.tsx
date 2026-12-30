import { useRouter } from "expo-router";
import { Calendar, ChevronRight, Inbox, Package } from "lucide-react-native";
import { useMemo, useState } from "react";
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
import { OrderStatus } from "../../../types/order";

const STATUS_FILTERS: { id: OrderStatus | "all"; label: string }[] = [
  { id: "all", label: "À traiter" },
  { id: "pending", label: "En attente" },
  { id: "accepted", label: "Acceptées" },
  { id: "in_progress", label: "En cours" },
  { id: "rejected", label: "Refusées" },
  { id: "cancelled", label: "Annulées" },
];

const STATUS_COLORS: Record<
  OrderStatus,
  { bg: string; text: string; label: string }
> = {
  pending: { bg: "#FEF3C7", text: "#D97706", label: "En attente" },
  accepted: { bg: "#DBEAFE", text: "#2563EB", label: "Acceptée" },
  in_progress: { bg: "#E0E7FF", text: "#4F46E5", label: "En cours" },
  completed: { bg: "#D1FAE5", text: "#059669", label: "Terminée" },
  rejected: { bg: "#FEE2E2", text: "#991B1B", label: "Refusée" },
  cancelled: { bg: "#F1F5F9", text: "#64748B", label: "Annulée" },
};

export default function EntrepreneurOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, loading, refresh } = useOwnerOrders(user?.uid);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  // Commandes actives (hors historique "completed")
  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== "completed"),
    [orders],
  );

  const filtered = useMemo(() => {
    if (filter === "all") return activeOrders;
    return activeOrders.filter((o) => o.status === filter);
  }, [activeOrders, filter]);

  // Compteur par filtre
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: activeOrders.length };
    activeOrders.forEach((o) => {
      map[o.status] = (map[o.status] ?? 0) + 1;
    });
    return map;
  }, [activeOrders]);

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
      <EntrepreneurHeader title="Commandes reçues" />

      {/* Barre de filtres corrigée */}
      <View style={styles.filtersWrap}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(f) => f.id}
          showsHorizontalScrollIndicator={false}
          style={styles.filtersList}
          contentContainerStyle={styles.filtersContent}
          renderItem={({ item }) => {
            const active = filter === item.id;
            const count = counts[item.id] ?? 0;
            return (
              <TouchableOpacity
                style={[styles.chip, active && styles.chipActive]}
                activeOpacity={0.8}
                onPress={() => setFilter(item.id)}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {item.label}
                </Text>
                {count > 0 && (
                  <View
                    style={[
                      styles.countBadge,
                      active && styles.countBadgeActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.countText,
                        active && styles.countTextActive,
                      ]}
                    >
                      {count}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>
      {filtered.length > 0 && (
        <View style={styles.listHeader}>
          <Text style={styles.listHeaderTitle}>
            {filtered.length} commande{filtered.length > 1 ? "s" : ""}
          </Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(o) => o.orderId}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={refresh}
        refreshing={loading}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Inbox size={36} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>Aucune commande</Text>
            <Text style={styles.emptyText}>
              {filter === "all"
                ? "Vous n'avez pas encore de commande à traiter."
                : "Aucune commande avec ce statut."}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const c = STATUS_COLORS[item.status];
          const date = new Date(
            (item.createdAt as any)?.toDate?.() ?? item.createdAt,
          );
          const itemCount = item.items.reduce((sum, i) => sum + i.quantity, 0);

          return (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() =>
                router.push(`/(entrepreneur)/orders/${item.orderId}`)
              }
            >
              {/* Ligne 1 : ID + badge */}
              <View style={styles.cardTopRow}>
                <View style={styles.orderIdWrap}>
                  <Package size={16} color={COLORS.primary} />
                  <Text style={styles.orderId}>
                    #{item.orderId.slice(0, 6).toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.badge, { backgroundColor: c.bg }]}>
                  <View
                    style={[styles.badgeDot, { backgroundColor: c.text }]}
                  />
                  <Text style={[styles.badgeText, { color: c.text }]}>
                    {c.label}
                  </Text>
                </View>
              </View>

              {/* Ligne 2 : articles */}
              <Text style={styles.items} numberOfLines={2}>
                {item.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
              </Text>

              {/* Séparateur */}
              <View style={styles.divider} />

              {/* Ligne 3 : date + total + chevron */}
              <View style={styles.cardBottomRow}>
                <View style={styles.dateWrap}>
                  <Calendar size={13} color={COLORS.textMuted} />
                  <Text style={styles.date}>
                    {date.toLocaleDateString("fr-FR")}
                  </Text>
                  {itemCount > 0 && (
                    <Text style={styles.itemCount}>
                      · {itemCount} article{itemCount > 1 ? "s" : ""}
                    </Text>
                  )}
                </View>

                <View style={styles.totalWrap}>
                  <Text style={styles.total}>
                    {item.totalAmount.toFixed(2)} {item.currency}
                  </Text>
                  <ChevronRight size={16} color={COLORS.textMuted} />
                </View>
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

  /* Filtres — hauteur fixe pour éviter l'étirement */
  filtersWrap: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  filtersList: {
    flexGrow: 0,
    height: 44,
  },
  filtersContent: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  chipText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  chipTextActive: {
    color: COLORS.surface,
    fontFamily: FONTS.bold,
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  countBadgeActive: {
    backgroundColor: `${COLORS.surface}30`,
  },
  countText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: COLORS.textMuted,
  },
  countTextActive: {
    color: COLORS.surface,
  },

  /* Liste */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },
  listHeader: {
    paddingTop: 14,
    paddingBottom: 8,
  },
  listHeaderTitle: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
  },

  /* Carte */
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderIdWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  orderId: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  items: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 10,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  cardBottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  date: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  itemCount: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  totalWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  total: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },

  /* État vide */
  emptyState: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 20,
  },
  emptyIconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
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
    lineHeight: 20,
  },
});
