import { useRouter } from "expo-router";
import {
  ArrowRight,
  Ban,
  Package,
  ScrollText,
  Store,
  Users,
} from "lucide-react-native";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../../constants/theme";
import { useAdminStats } from "../../hooks/use-admin";

export default function AdminDashboard() {
  const router = useRouter();
  const { stats, loading } = useAdminStats();

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loaderText}>Chargement des statistiques…</Text>
      </View>
    );
  }

  const cards = [
    {
      label: "Utilisateurs",
      value: stats?.totalUsers ?? 0,
      icon: Users,
      bg: "#EEF2FF",
      color: "#4F46E5",
    },
    {
      label: "Profils Pros",
      value: stats?.totalBusinessPages ?? 0,
      icon: Store,
      bg: "#FEF3C7",
      color: "#D97706",
    },
    {
      label: "Commandes",
      value: stats?.totalOrders ?? 0,
      icon: Package,
      bg: "#D1FAE5",
      color: "#059669",
    },
    {
      label: "Bloqués",
      value: stats?.blockedUsers ?? 0,
      icon: Ban,
      bg: "#FEE2E2",
      color: "#DC2626",
    },
  ];

  const actions = [
    {
      label: "Gérer les utilisateurs",
      description: "Voir, modifier ou bloquer les comptes",
      icon: Users,
      onPress: () => router.push("/(admin)/users"),
    },
    {
      label: "Voir les logs",
      description: "Historique des actions administratives",
      icon: ScrollText,
      onPress: () => router.push("/(admin)/history"),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Administration</Text>
        <Text style={styles.subtitle}>
          Supervision globale de la plateforme Open Market
        </Text>
      </View>

      {/* Statistiques */}
      <View style={styles.statsGrid}>
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <View
              key={card.label}
              style={[styles.statCard, { backgroundColor: card.bg }]}
            >
              <View
                style={[
                  styles.statIconWrapper,
                  { backgroundColor: `${card.color}22` },
                ]}
              >
                <Icon size={22} color={card.color} />
              </View>
              <Text style={styles.statValue}>{card.value}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </View>
          );
        })}
      </View>

      {/* Actions rapides */}
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Actions rapides</Text>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <TouchableOpacity
              key={action.label}
              style={styles.actionCard}
              onPress={action.onPress}
              activeOpacity={0.7}
            >
              <View style={styles.actionIconWrapper}>
                <Icon size={20} color={COLORS.primary} />
              </View>
              <View style={styles.actionTextWrapper}>
                <Text style={styles.actionLabel}>{action.label}</Text>
                <Text style={styles.actionDescription}>
                  {action.description}
                </Text>
              </View>
              <ArrowRight size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingBottom: 90 },

  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    backgroundColor: COLORS.background,
  },
  loaderText: {
    fontSize: 13,
    color: COLORS.textMuted,
    fontWeight: "500",
  },

  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 6,
    lineHeight: 20,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 24,
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    padding: 18,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  statIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 26,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textMuted,
    marginTop: 4,
  },

  actionsSection: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  actionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    gap: 12,
  },
  actionIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${COLORS.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextWrapper: { flex: 1 },
  actionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.text,
  },
  actionDescription: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
