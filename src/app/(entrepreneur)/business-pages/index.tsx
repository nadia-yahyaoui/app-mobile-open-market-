import { useRouter } from "expo-router";
import { MapPin, Plus } from "lucide-react-native";
import { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

import { COLORS, FONTS } from "../../../constants/theme";
import { useBusinessPages } from "../../../hooks/use-business-pages";

export default function BusinessPagesListScreen() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pages, loading } = useBusinessPages();

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Business Pages</Text>
      </View>

      <FlatList
        data={pages}
        keyExtractor={(item) => item.businessPageId}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 50, marginBottom: 16 }}>🏪</Text>
            <Text style={styles.emptyTitle}>Aucune page créée</Text>
            <Text style={styles.emptyText}>
              Commencez par créer votre première vitrine pour vendre vos
              produits ou services.
            </Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() =>
                router.push("/(entrepreneur)/business-pages/create")
              }
            >
              <Text style={styles.emptyBtnText}>Créer ma première page</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push(
                `/(entrepreneur)/business-pages/${item.businessPageId}/edit`,
              )
            }
          >
            <View style={styles.cardHeader}>
              {item.logoURL ? (
                <Image source={{ uri: item.logoURL }} style={styles.logo} />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Text style={{ fontSize: 24 }}>
                    {item.type === "product_seller" ? "📦" : "🛠️"}
                  </Text>
                </View>
              )}
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Actif</Text>
              </View>
            </View>

            <Text style={styles.name}>{item.businessName}</Text>
            <Text style={styles.desc} numberOfLines={2}>
              {item.description}
            </Text>

            <View style={styles.cardFooter}>
              <View style={styles.locationRow}>
                <MapPin size={14} color={COLORS.textMuted} />
                <Text style={styles.locationText}>{item.city}</Text>
              </View>
              <Text style={styles.manageText}>Gérer →</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/(entrepreneur)/business-pages/create")}
      >
        <Plus size={28} color={COLORS.surface} />
      </TouchableOpacity>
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
  title: { fontSize: 28, fontFamily: FONTS.bold, color: COLORS.text },

  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  logo: { width: 60, height: 60, borderRadius: 16 },
  logoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { color: "#065F46", fontSize: 12, fontFamily: FONTS.bold },
  name: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  desc: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    lineHeight: 20,
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 16,
  },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  locationText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  manageText: { fontSize: 14, fontFamily: FONTS.bold, color: COLORS.primary },

  emptyState: { alignItems: "center", marginTop: 60, paddingHorizontal: 20 },
  emptyTitle: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: { color: COLORS.surface, fontFamily: FONTS.bold },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.secondary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
});
