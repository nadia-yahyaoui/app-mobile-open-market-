import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { COLORS } from "../../constants/theme";
import { getAvailableOffers } from "../../services/offers.service";
import { Offer } from "../../types/offer";

export default function ClientHome() {
  const router = useRouter();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulation de chargement des offres
    const fetchOffers = async () => {
      try {
        // On utilise la fonction getAvailableOffers de notre service (à adapter si besoin)
        const data = await getAvailableOffers(20);
        setOffers(data);
      } catch (error) {
        console.warn("Erreur chargement:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOffers();
  }, []);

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
      {/* Header avec recherche */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Découvrir</Text>
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => router.push("/(client)/search")}
        >
          <Text style={styles.searchIcon}>🔍</Text>
          <Text style={styles.searchText}>Rechercher un produit...</Text>
        </TouchableOpacity>
      </View>

      {/* Grille de produits */}
      <FlatList
        data={offers}
        keyExtractor={(item) => item.offerId}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text
            style={{
              textAlign: "center",
              marginTop: 40,
              color: COLORS.textMuted,
            }}
          >
            Aucun produit disponible pour le moment.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.productCard}
            onPress={() =>
              router.push(
                `/(client)/orders/checkout?offerId=${item.offerId}&profileId=${item.businessProfileId}`,
              )
            }
          >
            <View style={styles.imageContainer}>
              {item.images && item.images.length > 0 ? (
                <Image source={{ uri: item.images[0] }} style={styles.image} />
              ) : (
                <View style={styles.placeholderImage}>
                  <Text style={{ fontSize: 32 }}>🛍️</Text>
                </View>
              )}
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.productName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.productPrice}>{item.price.toFixed(2)} €</Text>
            </View>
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchText: { color: COLORS.textMuted, fontSize: 14 },

  row: { justifyContent: "space-between", marginBottom: 16 },
  productCard: {
    width: "48%",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    overflow: "hidden",
  },
  imageContainer: { width: "100%", height: 140, backgroundColor: "#F1F5F9" },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholderImage: { flex: 1, justifyContent: "center", alignItems: "center" },
  cardContent: { padding: 12 },
  productName: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: 4,
  },
  productPrice: { fontSize: 16, fontWeight: "800", color: COLORS.primary },
});
