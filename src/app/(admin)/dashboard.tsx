import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { COLORS } from "../../constants/theme";
import { useAdminStats } from "../../hooks/use-admin";

export default function AdminDashboard() {
  const router = useRouter();
  const { stats, loading } = useAdminStats();

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Administration</Text>
        <Text style={styles.subtitle}>
          Supervision globale de la plateforme
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: "#EEF2FF" }]}>
          <Text style={styles.statIcon}>👥</Text>
          <Text style={styles.statValue}>{stats?.totalUsers || 0}</Text>
          <Text style={styles.statLabel}>Utilisateurs</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#FEF3C7" }]}>
          <Text style={styles.statIcon}>🏪</Text>
          <Text style={styles.statValue}>{stats?.totalProfiles || 0}</Text>
          <Text style={styles.statLabel}>Profils Pros</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#D1FAE5" }]}>
          <Text style={styles.statIcon}>📦</Text>
          <Text style={styles.statValue}>{stats?.totalOrders || 0}</Text>
          <Text style={styles.statLabel}>Commandes</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#FEE2E2" }]}>
          <Text style={styles.statIcon}>🚫</Text>
          <Text style={styles.statValue}>{stats?.blockedUsers || 0}</Text>
          <Text style={styles.statLabel}>Bloqués</Text>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actionRow}>
          <Text
            style={styles.actionBtn}
            onPress={() => router.push("/(admin)/users")}
          >
            Gérer les utilisateurs
          </Text>
          <Text
            style={styles.actionBtn}
            onPress={() => router.push("/(admin)/logs")}
          >
            Voir les logs
          </Text>
        </View>
      </View>
    </ScrollView>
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
  title: { fontSize: 28, fontWeight: "800", color: COLORS.text },
  subtitle: { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    padding: 24,
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statIcon: { fontSize: 28, marginBottom: 8 },
  statValue: { fontSize: 28, fontWeight: "800", color: COLORS.text },
  statLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textMuted,
    marginTop: 4,
  },

  actionsSection: { padding: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },
  actionRow: { gap: 12 },
  actionBtn: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    textAlign: "center",
    fontWeight: "600",
    color: COLORS.primary,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    elevation: 2,
  },
});
