import { useLocalSearchParams, useRouter } from "expo-router";
import {
  CheckCircle,
  CircleDollarSign,
  Clock,
  FileText,
  MapPin,
  Package,
  User,
  XCircle,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { useOrder } from "../../../hooks/use-orders";
import {
  createInvoice,
  markInvoiceSent,
} from "../../../services/invoices.service";
import {
  updateOrderStatus,
  updatePayment,
} from "../../../services/orders.service";
import { Order, OrderStatus } from "../../../types/order";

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

export default function OrderDetailScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { user } = useAuth();
  const { order, loading, refresh } = useOrder(orderId) as any;

  const [busy, setBusy] = useState(false);
  // État local pour mise à jour immédiate
  const [localOrder, setLocalOrder] = useState<Order | null>(null);

  // Synchronise l'état local quand le hook charge / change
  useEffect(() => {
    if (order) setLocalOrder(order);
  }, [order]);

  if (loading && !localOrder) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  if (!localOrder) {
    return (
      <View style={styles.screen}>
        <EntrepreneurHeader
          title="Commande"
          showBack
          onBack={() => router.back()}
        />
        <Text style={styles.errorText}>Commande introuvable.</Text>
      </View>
    );
  }

  const c = STATUS_COLORS[localOrder.status];

  const handleStatus = async (status: OrderStatus) => {
    if (!user) return;
    setBusy(true);
    try {
      // 1) Optimistic update immédiat
      setLocalOrder({ ...localOrder, status });

      // 2) Appel serveur
      await updateOrderStatus(localOrder.orderId, status, user.uid);

      // 3) Refresh silencieux du hook si disponible
      if (typeof refresh === "function") {
        await refresh();
      }
    } catch (e: any) {
      // Rollback en cas d'erreur
      setLocalOrder(order);
      Alert.alert("Erreur", e?.message || "Échec de la mise à jour.");
    } finally {
      setBusy(false);
    }
  };

  const handlePayment = async () => {
    setBusy(true);
    try {
      const ref = `CASH-${Date.now()}`;
      // Optimistic update
      setLocalOrder({
        ...localOrder,
        paymentStatus: "paid",
        paymentReference: ref,
      });

      await updatePayment(localOrder.orderId, "paid", ref);
      if (typeof refresh === "function") await refresh();
      Alert.alert("Succès", "Paiement confirmé.");
    } catch (e: any) {
      setLocalOrder(order);
      Alert.alert("Erreur", e?.message || "Échec du paiement.");
    } finally {
      setBusy(false);
    }
  };

  const handleInvoice = async () => {
    setBusy(true);
    try {
      const inv = await createInvoice(localOrder.businessPageId, {
        orderId: localOrder.orderId,
        clientId: localOrder.clientId,
        businessProfileId: localOrder.businessPageId,
        ownerUserId: localOrder.ownerUserId,
        amount: localOrder.totalAmount,
        currency: localOrder.currency,
        sentToClient: false,
      });
      await markInvoiceSent(inv.invoiceId);
      if (typeof refresh === "function") await refresh();
      Alert.alert("Succès", "Facture générée et envoyée au client.");
    } catch (e: any) {
      Alert.alert("Erreur", e?.message || "Échec de la facture.");
    } finally {
      setBusy(false);
    }
  };

  const canAccept = localOrder.status === "pending";
  const canStart = localOrder.status === "accepted";
  const canComplete = localOrder.status === "in_progress";
  const canPay = localOrder.paymentStatus !== "paid";
  const canInvoice =
    localOrder.status === "completed" && localOrder.paymentStatus === "paid";

  return (
    <View style={styles.screen}>
      <EntrepreneurHeader
        title="Détail de la commande"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Carte en-tête */}
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.orderIdWrap}>
              <Package size={18} color={COLORS.primary} />
              <Text style={styles.orderId}>
                #{localOrder.orderId.slice(0, 6).toUpperCase()}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: c.bg }]}>
              <View style={[styles.badgeDot, { backgroundColor: c.text }]} />
              <Text style={[styles.badgeText, { color: c.text }]}>
                {c.label}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <User size={14} color={COLORS.textMuted} />
            <Text style={styles.client}>
              Client : {localOrder.clientId.slice(0, 8)}...
            </Text>
          </View>

          {localOrder.clientNote ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteLabel}>Note du client</Text>
              <Text style={styles.note}>{localOrder.clientNote}</Text>
            </View>
          ) : null}
        </View>

        {/* Articles */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Articles</Text>
          {localOrder.items.map((it) => (
            <View key={it.itemId} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <View style={styles.qtyBadge}>
                  <Text style={styles.qtyText}>{it.quantity}</Text>
                </View>
                <Text style={styles.itemName} numberOfLines={1}>
                  {it.name}
                </Text>
              </View>
              <Text style={styles.itemPrice}>
                {(it.unitPrice * it.quantity).toFixed(2)} {localOrder.currency}
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {localOrder.totalAmount.toFixed(2)} {localOrder.currency}
            </Text>
          </View>
        </View>

        {/* Livraison */}
        {localOrder.deliveryAddress ? (
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <MapPin size={18} color={COLORS.primary} />
              <Text style={styles.sectionTitleNoMargin}>Livraison</Text>
            </View>
            <View style={styles.addressBox}>
              <Text style={styles.address}>
                {localOrder.deliveryAddress?.street || "—"}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Paiement */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <CircleDollarSign size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitleNoMargin}>Paiement</Text>
          </View>

          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Statut</Text>
            <View
              style={[
                styles.paymentBadge,
                {
                  backgroundColor:
                    localOrder.paymentStatus === "paid" ? "#D1FAE5" : "#FEF3C7",
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: FONTS.bold,
                  color:
                    localOrder.paymentStatus === "paid" ? "#059669" : "#D97706",
                }}
              >
                {localOrder.paymentStatus === "paid" ? "Payé" : "Non payé"}
              </Text>
            </View>
          </View>

          {localOrder.paymentReference ? (
            <Text style={styles.paymentRef}>
              Référence : {localOrder.paymentReference}
            </Text>
          ) : null}

          {canPay && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handlePayment}
              disabled={busy}
              activeOpacity={0.85}
            >
              <CircleDollarSign size={18} color={COLORS.surface} />
              <Text style={styles.actionText}>Confirmer le paiement</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Actions */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Clock size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitleNoMargin}>Actions</Text>
          </View>

          {canAccept && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.acceptBtn]}
                onPress={() => handleStatus("accepted")}
                disabled={busy}
                activeOpacity={0.85}
              >
                <CheckCircle size={18} color={COLORS.surface} />
                <Text style={styles.actionText}>Accepter</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.rejectBtn]}
                onPress={() => handleStatus("rejected")}
                disabled={busy}
                activeOpacity={0.85}
              >
                <XCircle size={18} color={COLORS.surface} />
                <Text style={styles.actionText}>Refuser</Text>
              </TouchableOpacity>
            </View>
          )}

          {canStart && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleStatus("in_progress")}
              disabled={busy}
              activeOpacity={0.85}
            >
              <Text style={styles.actionText}>Démarrer la préparation</Text>
            </TouchableOpacity>
          )}

          {canComplete && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => handleStatus("completed")}
              disabled={busy}
              activeOpacity={0.85}
            >
              <CheckCircle size={18} color={COLORS.surface} />
              <Text style={styles.actionText}>Marquer comme terminée</Text>
            </TouchableOpacity>
          )}

          {canInvoice && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.invoiceBtn]}
              onPress={handleInvoice}
              disabled={busy}
              activeOpacity={0.85}
            >
              <FileText size={18} color={COLORS.surface} />
              <Text style={styles.actionText}>
                Générer & envoyer la facture
              </Text>
            </TouchableOpacity>
          )}

          {!canAccept && !canStart && !canComplete && !canInvoice && (
            <Text style={styles.noAction}>
              Aucune action disponible pour ce statut.
            </Text>
          )}

          {busy && (
            <View style={styles.busyRow}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.busyText}>Mise à jour...</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 20, paddingBottom: 60 },
  errorText: {
    textAlign: "center",
    marginTop: 40,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
  },

  /* Cards */
  card: {
    backgroundColor: COLORS.surface,
    padding: 18,
    borderRadius: 20,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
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
    marginBottom: 12,
  },
  sectionTitleNoMargin: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },

  /* Header card */
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderIdWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  orderId: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.text },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontFamily: FONTS.bold },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  client: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  noteBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
  },
  noteLabel: {
    fontSize: 11,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  note: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.text,
    fontStyle: "italic",
  },

  /* Items */
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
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
  qtyText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.text },
  itemName: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    flex: 1,
  },
  itemPrice: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
    marginTop: 4,
  },
  totalLabel: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.text },
  totalValue: { fontSize: 17, fontFamily: FONTS.bold, color: COLORS.primary },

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
    fontFamily: FONTS.regular,
    color: COLORS.text,
    lineHeight: 20,
  },

  /* Payment */
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  paymentLabel: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  paymentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  paymentRef: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginBottom: 12,
  },

  /* Actions */
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 14,
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  actionRow: { flexDirection: "row", gap: 8 },
  acceptBtn: { flex: 1, backgroundColor: COLORS.accent },
  rejectBtn: { flex: 1, backgroundColor: COLORS.danger },
  invoiceBtn: { backgroundColor: COLORS.secondary },
  actionText: {
    color: COLORS.surface,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  noAction: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    paddingVertical: 8,
  },
  busyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  busyText: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
});
