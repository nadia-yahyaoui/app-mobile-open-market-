import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { useFavorites } from "../../hooks/use-favorites";

export default function FavoritesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { favorites, loading } = useFavorites(user?.uid);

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
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mes Favoris</Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.favoriteId}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 40, marginBottom: 16 }}>❤️</Text>
            <Text style={styles.emptyText}>
              Vous n'avez pas encore de favoris.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            // On redirige vers la page publique du profil (à créer plus tard)
            onPress={() =>
              router.push(
                `/(visitor)/business-profile/${item.businessProfileId}`,
              )
            }
          >
            <View style={styles.iconWrapper}>
              <Text style={{ fontSize: 24 }}>🏪</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                Profil #{item.businessProfileId.slice(0, 6)}
              </Text>
              <Text style={styles.sub}>Voir la vitrine</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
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
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: { marginRight: 16, padding: 8 },
  backIcon: { fontSize: 24, color: COLORS.text },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  emptyState: { alignItems: "center", marginTop: 60 },
  emptyText: { fontSize: 15, color: COLORS.textMuted },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  name: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  sub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  arrow: { fontSize: 20, color: COLORS.border },
});
