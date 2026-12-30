import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  Package,
  Truck,
} from "lucide-react-native";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomNav } from "../../../components/common/BottomNav";
import { COLORS, FONTS } from "../../../constants/theme";
import { useOrder } from "../../../hooks/use-orders";

const STATUS_STEPS = [
  { key: "pending", label: "En attente", icon: Clock },
  { key: "accepted", label: "Acceptée", icon: Check },
  { key: "in_progress", label: "En préparation", icon: Package },
  { key: "delivered", label: "Livrée", icon: Truck },
  { key: "completed", label: "Terminée", icon: Check },
];

const STATUS_META: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  pending: { label: "En attente", color: "#B45309", bg: "#FEF3C7" },
  accepted: { label: "Acceptée", color: "#1D4ED8", bg: "#DBEAFE" },
  in_progress: { label: "En préparation", color: "#7C3AED", bg: "#EDE9FE" },
  delivered: { label: "Livrée", color: "#0E7490", bg: "#CFFAFE" },
  completed: { label: "Terminée", color: "#15803D", bg: "#DCFCE7" },
  cancelled: { label: "Annulée", color: "#B91C1C", bg: "#FEE2E2" },
};

export default function OrderDetailScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { order, loading } = useOrder(orderId);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(client)/orders");
  };

  if (loading || !order) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const currentIdx = Math.max(
    0,
    STATUS_STEPS.findIndex((s) => s.key === order.status),
  );

  const statusMeta = STATUS_META[order.status] ?? {
    label: order.status,
    color: COLORS.textMuted,
    bg: COLORS.background,
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={goBack}>
          <ArrowLeft size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Commande #{order.orderId.slice(0, 6)}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Statut actuel */}
        <View style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View>
              <Text style={styles.statusLabel}>Statut actuel</Text>
              <Text style={styles.statusValue}>{statusMeta.label}</Text>
            </View>
            <View
              style={[styles.statusBadge, { backgroundColor: statusMeta.bg }]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusMeta.color },
                ]}
              />
              <Text
                style={[styles.statusBadgeText, { color: statusMeta.color }]}
              >
                {statusMeta.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Suivi de la commande</Text>
          {STATUS_STEPS.map((step, idx) => {
            const done = idx <= currentIdx;
            const isLast = idx === STATUS_STEPS.length - 1;
            const Icon = step.icon;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.stepIndicator}>
                  <View
                    style={[
                      styles.stepCircle,
                      done && {
                        backgroundColor: COLORS.primary,
                        borderColor: COLORS.primary,
                      },
                    ]}
                  >
                    {done ? (
                      <Check size={12} color={COLORS.surface} />
                    ) : (
                      <Icon size={12} color={COLORS.textMuted} />
                    )}
                  </View>
                  {!isLast && (
                    <View
                      style={[
                        styles.stepLine,
                        done && { backgroundColor: COLORS.primary },
                      ]}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.stepText,
                    done && { color: COLORS.text, fontFamily: FONTS.semiBold },
                  ]}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Articles */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Package size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Articles</Text>
          </View>

          {order.items.map((item: any, i: number) => (
            <View key={i} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <View style={styles.qtyBadge}>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                </View>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
              <Text style={styles.itemPrice}>
                {(item.unitPrice * item.quantity).toFixed(2)}{" "}
                {order.currency || "TND"}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.itemRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalPrice}>
              {order.totalAmount.toFixed(2)} {order.currency || "TND"}
            </Text>
          </View>
        </View>

        {/* Livraison */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <MapPin size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Livraison</Text>
          </View>
          <View style={styles.addressBox}>
            <Text style={styles.address}>
              {order.deliveryAddress?.street || "—"}
            </Text>
          </View>
        </View>
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  /* Header */
  header: {
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 14,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },

  /* Status card */
  statusCard: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusLabel: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  statusValue: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusBadgeText: { fontSize: 12, fontFamily: FONTS.semiBold },

  /* Card */
  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 14,
  },

  /* Timeline */
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  stepIndicator: { alignItems: "center", width: 24 },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLine: {
    width: 2,
    height: 26,
    backgroundColor: COLORS.border,
    marginVertical: 2,
  },
  stepText: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    paddingTop: 3,
  },

  /* Items */
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: 10,
  },
  qtyBadge: {
    minWidth: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  qtyText: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  itemName: {
    fontSize: 14,
    color: COLORS.text,
    fontFamily: FONTS.medium,
    flex: 1,
  },
  itemPrice: {
    fontSize: 14,
    color: COLORS.text,
    fontFamily: FONTS.semiBold,
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  totalLabel: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.text },
  totalPrice: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.primary },

  /* Address */
  addressBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  address: {
    fontSize: 14,
    color: COLORS.text,
    fontFamily: FONTS.regular,
    lineHeight: 20,
  },
});
