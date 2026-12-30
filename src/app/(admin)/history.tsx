import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../constants/theme";
import { useAdminLogs } from "../../hooks/use-admin";

const ACTION_LABELS: Record<string, string> = {
  block_user: "Blocage utilisateur",
  unblock_user: "Déblocage utilisateur",
  delete_user: "Suppression utilisateur",
  block_business_page: "Blocage business page",
  unblock_business_page: "Déblocage business page",
  delete_business_page: "Suppression business page",
  resolve_claim_accept: "Réclamation acceptée",
  resolve_claim_refuse: "Réclamation refusée",
  login: "Connexion admin",
};

export default function AdminHistoryScreen() {
  const { logs, loading } = useAdminLogs();
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [targetFilter, setTargetFilter] = useState<string>("all");

  const filtered = logs.filter((l) => {
    const s = search.toLowerCase();
    const matchesSearch =
      l.adminId?.toLowerCase().includes(s) ||
      l.targetId?.toLowerCase().includes(s) ||
      l.reason?.toLowerCase().includes(s);
    const matchesAction = actionFilter === "all" || l.action === actionFilter;
    const matchesTarget =
      targetFilter === "all" || l.targetType === targetFilter;
    return matchesSearch && matchesAction && matchesTarget;
  });

  const actionFilters = [
    { key: "all", label: "Toutes" },
    { key: "block_user", label: "Block user" },
    { key: "unblock_user", label: "Unblock user" },
    { key: "delete_user", label: "Delete user" },
    { key: "block_business_page", label: "Block page" },
    { key: "delete_business_page", label: "Delete page" },
  ];
  const targetFilters = [
    { key: "all", label: "Tous" },
    { key: "user", label: "Users" },
    { key: "businessPage", label: "Business pages" },
    { key: "claim", label: "Réclamations" },
  ];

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
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Admin, cible ou raison..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View style={styles.filterRow}>
          {actionFilters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, actionFilter === f.key && styles.chipActive]}
              onPress={() => setActionFilter(f.key)}
            >
              <Text
                style={[
                  styles.chipText,
                  actionFilter === f.key && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.filterRow}>
          {targetFilters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, targetFilter === f.key && styles.chipActive]}
              onPress={() => setTargetFilter(f.key)}
            >
              <Text
                style={[
                  styles.chipText,
                  targetFilter === f.key && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.logId}
        contentContainerStyle={{ padding: 24, paddingBottom: 90 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucune action enregistrée.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.action}>
              {ACTION_LABELS[item.action] || item.action}
            </Text>
            <Text style={styles.target}>
              Cible : {item.targetType} #{item.targetId.slice(0, 8)}
            </Text>
            {item.reason ? (
              <Text style={styles.reason}>Raison : {item.reason}</Text>
            ) : null}
            {item.businessPageType ? (
              <Text style={styles.meta}>
                Type :{" "}
                {item.businessPageType === "service_provider"
                  ? "Service"
                  : "Produit"}
              </Text>
            ) : null}
            <Text style={styles.date}>
              {item.timestamp
                ? new Date(
                    (item.timestamp as any).toDate?.() || item.timestamp,
                  ).toLocaleString()
                : "Date inconnue"}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  filterRow: { flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.surface },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },
  action: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.danger,
    marginBottom: 4,
  },
  target: { fontSize: 13, color: COLORS.text },
  reason: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    fontStyle: "italic",
  },
  meta: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
  date: { fontSize: 12, color: COLORS.textMuted, marginTop: 8 },
  empty: { textAlign: "center", marginTop: 40, color: COLORS.textMuted },
});
