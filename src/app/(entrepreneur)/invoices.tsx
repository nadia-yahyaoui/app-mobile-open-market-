import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View
} from "react-native";

import { EntrepreneurHeader } from "../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { useBusinessPages } from "../../hooks/use-business-pages";
import {
  getProfileInvoices
} from "../../services/invoices.service";
import { Invoice } from "../../types/invoice";

export default function EntrepreneurInvoicesScreen() {
  const { user } = useAuth();
  const { pages, loading: loadingPages } = useBusinessPages();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!pages.length) {
      setInvoices([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const results = await Promise.all(
        pages.map((p) => getProfileInvoices(p.businessPageId)),
      );
      const all = results.flat();
      all.sort((a, b) => {
        const da = (a.issuedAt as any)?.toDate?.() ?? a.issuedAt;
        const db = (b.issuedAt as any)?.toDate?.() ?? b.issuedAt;
        return new Date(db).getTime() - new Date(da).getTime();
      });
      setInvoices(all);
    } finally {
      setLoading(false);
    }
  }, [pages]);

  useFocusEffect(
    useCallback(() => {
      if (!loadingPages) loadAll();
    }, [loadingPages, loadAll]),
  );

  if (loading || loadingPages) {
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
      <EntrepreneurHeader title="Factures" />
      <FlatList
        data={invoices}
        keyExtractor={(i) => i.invoiceId}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🧾</Text>
            <Text style={styles.emptyTitle}>Aucune facture</Text>
            <Text style={styles.emptyText}>
              Les factures générées depuis les commandes apparaîtront ici.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.number}>{item.invoiceNumber}</Text>
              <Text style={styles.amount}>
                {item.amount.toFixed(2)} {item.currency}
              </Text>
            </View>
            <Text style={styles.meta}>
              Commande #{item.orderId.slice(0, 6).toUpperCase()}
            </Text>
            <Text style={styles.meta}>
              Émise le{" "}
              {new Date(
                (item.issuedAt as any)?.toDate?.() ?? item.issuedAt,
              ).toLocaleDateString("fr-FR")}
            </Text>
            <Text
              style={[
                styles.status,
                { color: item.sentToClient ? COLORS.accent : COLORS.secondary },
              ]}
            >
              {item.sentToClient ? "✓ Envoyée au client" : "Non envoyée"}
            </Text>
          </View>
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
    marginBottom: 8,
  },
  number: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.text },
  amount: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.primary },
  meta: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  status: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    marginTop: 6,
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
