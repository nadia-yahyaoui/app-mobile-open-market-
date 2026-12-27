import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowRight,
  Menu,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { EntrepreneurSideMenuModal } from "../../components/common/EntrepreneurSideMenuModal";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { useBusinessPages } from "../../hooks/use-business-pages";
import { useOwnerOrders } from "../../hooks/use-orders";

export default function EntrepreneurDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Récupération des données
  const { pages, loading: loadingPages } = useBusinessPages();
  const { orders, loading: loadingOrders } = useOwnerOrders(user?.uid);

  // Calculs
  const totalRevenue = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingOrders = orders.filter((o) => o.status === "pending");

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
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Dégradé */}
        <LinearGradient
          colors={[COLORS.primary, "#818CF8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerTop}>
            <TouchableOpacity
              onPress={() => setIsMenuOpen(true)}
              style={styles.menuBtn}
            >
              <Menu size={26} color={COLORS.surface} />
            </TouchableOpacity>
            <View>
              <Text style={styles.greeting}>
                Bonjour, {user?.displayName?.split(" ")[0]} 👋
              </Text>
              <Text style={styles.subGreeting}>
                Prêt à faire grandir votre activité ?
              </Text>
            </View>
          </View>

          {/* Cartes de stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View
                style={[styles.iconWrapper, { backgroundColor: "#EEF2FF" }]}
              >
                <TrendingUp size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.statValue}>{totalRevenue.toFixed(0)} €</Text>
              <Text style={styles.statLabel}>Revenus</Text>
            </View>

            <View style={styles.statCard}>
              <View
                style={[styles.iconWrapper, { backgroundColor: "#FEF3C7" }]}
              >
                <ShoppingBag size={20} color={COLORS.secondary} />
              </View>
              <Text style={styles.statValue}>{orders.length}</Text>
              <Text style={styles.statLabel}>Commandes</Text>
            </View>

            <View style={styles.statCard}>
              <View
                style={[styles.iconWrapper, { backgroundColor: "#D1FAE5" }]}
              >
                <Package size={20} color={COLORS.accent} />
              </View>
              <Text style={styles.statValue}>{pages.length}</Text>
              <Text style={styles.statLabel}>Business Pages</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Action rapide */}
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push("/(entrepreneur)/business-pages/create")}
          >
            <View style={styles.actionIcon}>
              <Plus size={24} color={COLORS.surface} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Créer une Business Page</Text>
              <Text style={styles.actionDesc}>Lancez une nouvelle vitrine</Text>
            </View>
            <ArrowRight size={20} color={COLORS.primary} />
          </TouchableOpacity>

          {/* Commandes en attente */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Commandes à traiter</Text>
            <TouchableOpacity
              onPress={() => router.push("/(entrepreneur)/orders")}
            >
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          {pendingOrders.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={{ fontSize: 30, marginBottom: 8 }}>☕</Text>
              <Text style={styles.emptyText}>Aucune commande en attente.</Text>
            </View>
          ) : (
            pendingOrders.slice(0, 3).map((order) => (
              <TouchableOpacity
                key={order.orderId}
                style={styles.orderCard}
                onPress={() =>
                  router.push(`/(entrepreneur)/orders/${order.orderId}`)
                }
              >
                <View style={styles.orderLeft}>
                  <Text style={styles.orderId}>
                    #{order.orderId.slice(0, 6).toUpperCase()}
                  </Text>
                  <Text style={styles.orderClient}>
                    Client : {order.clientId.slice(0, 8)}...
                  </Text>
                </View>
                <View style={styles.orderRight}>
                  <Text style={styles.orderPrice}>
                    {order.totalAmount.toFixed(2)} €
                  </Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>À traiter</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}

          {/* Mes Business Pages (Aperçu) */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Mes Business Pages</Text>
            <TouchableOpacity
              onPress={() => router.push("/(entrepreneur)/business-pages")}
            >
              <Text style={styles.seeAll}>Gérer</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.profilesContainer}
          >
            {pages.map((page) => (
              <TouchableOpacity
                key={page.businessPageId}
                style={styles.profileCard}
                onPress={() =>
                  router.push(
                    `/(entrepreneur)/offers?pageId=${page.businessPageId}`,
                  )
                }
              >
                <View
                  style={[
                    styles.profileIcon,
                    {
                      backgroundColor:
                        page.type === "product_seller" ? "#FEF3C7" : "#D1FAE5",
                    },
                  ]}
                >
                  <Text style={{ fontSize: 20 }}>
                    {page.type === "product_seller" ? "📦" : "🛠️"}
                  </Text>
                </View>
                <Text style={styles.profileName} numberOfLines={1}>
                  {page.businessName}
                </Text>
                <Text style={styles.profileStatus}>En ligne</Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.profileCard, styles.addProfileCard]}
              onPress={() =>
                router.push("/(entrepreneur)/business-pages/create")
              }
            >
              <Plus size={24} color={COLORS.primary} />
              <Text style={styles.addProfileText}>Nouveau</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </ScrollView>

      <EntrepreneurSideMenuModal
        visible={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 16,
  },
  menuBtn: { padding: 4 },
  greeting: {
    fontSize: 22,
    fontFamily: FONTS.bold,
    color: COLORS.surface,
    marginBottom: 4,
  },
  subGreeting: { fontSize: 14, fontFamily: FONTS.regular, color: "#E0E7FF" },
  statsRow: { flexDirection: "row", gap: 12, marginTop: 10 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  statLabel: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  content: { padding: 24, paddingTop: 16 },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#EEF2FF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  actionTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.text },
  actionDesc: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  seeAll: { fontSize: 14, fontFamily: FONTS.semiBold, color: COLORS.primary },
  orderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  orderLeft: { flex: 1 },
  orderId: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  orderClient: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  orderRight: { alignItems: "flex-end" },
  orderPrice: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginBottom: 4,
  },
  badge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 10, fontFamily: FONTS.bold, color: "#D97706" },
  emptyState: {
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
  profilesContainer: { gap: 12, paddingBottom: 20 },
  profileCard: {
    width: 100,
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  profileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  profileName: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    textAlign: "center",
    marginBottom: 4,
  },
  profileStatus: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: COLORS.accent,
  },
  addProfileCard: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: "dashed",
    backgroundColor: "#EEF2FF",
  },
  addProfileText: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: 8,
  },
});
