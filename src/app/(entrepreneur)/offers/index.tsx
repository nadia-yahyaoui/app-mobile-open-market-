import { Link, useLocalSearchParams, useRouter } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../../constants/theme";
import { useOffers } from "../../../hooks/use-offers";

export default function OffersScreen() {
  const { profileId } = useLocalSearchParams<{ profileId: string }>();
  const router = useRouter();
  const { offers, loading } = useOffers(profileId);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mon Catalogue</Text>
      </View>

      <FlatList
        data={offers}
        keyExtractor={(o) => o.offerId}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🛒</Text>
            <Text style={styles.emptyTitle}>Votre catalogue est vide</Text>
            <Text style={styles.emptyText}>
              Ajoutez votre premier produit ou service pour commencer à vendre.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Image de l'offre */}
            <View style={styles.imageContainer}>
              {item.images && item.images.length > 0 ? (
                <Image source={{ uri: item.images[0] }} style={styles.image} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={{ fontSize: 24 }}>
                    {item.offerType === "product" ? "📦" : "🛠️"}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.offerName} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {item.isAvailable ? "En ligne" : "Masqué"}
                  </Text>
                </View>
              </View>

              <Text style={styles.price}>{item.price.toFixed(2)} €</Text>

              <View style={styles.cardFooter}>
                <Text style={styles.stock}>
                  {item.offerType === "product"
                    ? `Stock: ${item.stock}`
                    : `Durée: ${item.duration} min`}
                </Text>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() =>
                    router.push(
                      `/(entrepreneur)/offers/${item.offerId}/edit?profileId=${profileId}`,
                    )
                  }
                >
                  <Text style={styles.editText}>Modifier</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />

      {/* Bouton flottant pour ajouter une offre */}
      <Link
        href={`/(entrepreneur)/offers/create?profileId=${profileId}`}
        asChild
      >
        <TouchableOpacity style={styles.fab}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: { marginRight: 16, padding: 8 },
  backIcon: { fontSize: 24, color: COLORS.text },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },

  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 15,
    elevation: 3,
    overflow: "hidden",
  },
  imageContainer: { width: "100%", height: 140, backgroundColor: "#F1F5F9" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  imagePlaceholder: { flex: 1, justifyContent: "center", alignItems: "center" },

  cardContent: { padding: 16 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  offerName: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
    flex: 1,
    marginRight: 8,
  },
  badge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 11, color: COLORS.textMuted, fontWeight: "700" },

  price: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.primary,
    marginBottom: 12,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  stock: { fontSize: 13, color: COLORS.textMuted, fontWeight: "500" },
  editBtn: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  editText: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },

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
    elevation: 8,
  },
  fabText: {
    color: COLORS.surface,
    fontSize: 32,
    fontWeight: "400",
    marginTop: -4,
  },

  emptyState: { alignItems: "center", marginTop: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
