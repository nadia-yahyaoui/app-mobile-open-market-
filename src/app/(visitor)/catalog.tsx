import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Package,
  Search,
  Wrench
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { OfferCard } from "../../components/catalog/offer-card";
import { CATEGORIES } from "../../constants/categories";
import { COLORS, FONTS } from "../../constants/theme";
import { getAvailableOffers } from "../../services/offers.service";
import { Offer } from "../../types/offer";

export default function CatalogScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  // Récupère le paramètre d'URL (ex: ?type=product ou ?type=service)
  const { type } = useLocalSearchParams<{ type?: "product" | "service" }>();

  const isProduct = type === "product";
  const pageTitle = isProduct
    ? "Produits"
    : type === "service"
      ? "Services"
      : "Catalogue";

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allOffers = await getAvailableOffers(100);
        // Filtre immédiat selon le type passé dans l'URL
        if (type) {
          setOffers(allOffers.filter((o) => o.offerType === type));
        } else {
          setOffers(allOffers); // Si pas de type, on affiche tout
        }
      } catch (error) {
        console.warn("Erreur chargement", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [type]);

  // On affiche uniquement les catégories correspondant au type
  const currentCategories = isProduct
    ? CATEGORIES.product
    : type === "service"
      ? CATEGORIES.service
      : [...CATEGORIES.product, ...CATEGORIES.service];

  // Filtrage final (Recherche + Catégorie)
  const filteredOffers = offers.filter((offer) => {
    const matchesSearch = offer.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      activeCategory === "all" || offer.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Adaptatif */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {isProduct && <Package size={22} color={COLORS.primary} />}
          {type === "service" && <Wrench size={22} color={COLORS.secondary} />}
          <Text style={styles.headerTitle}>{pageTitle}</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      {/* Barre de recherche */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={20} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder={
              isProduct
                ? "Chercher un produit..."
                : type === "service"
                  ? "Chercher un service..."
                  : "Rechercher..."
            }
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Filtres par catégorie (dynamiques) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        <TouchableOpacity
          style={[styles.chip, activeCategory === "all" && styles.chipActive]}
          onPress={() => setActiveCategory("all")}
        >
          <Text
            style={[
              styles.chipText,
              activeCategory === "all" && styles.chipTextActive,
            ]}
          >
            Tout
          </Text>
        </TouchableOpacity>

        {currentCategories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[
              styles.chip,
              activeCategory === cat.id && styles.chipActive,
            ]}
            onPress={() => setActiveCategory(cat.id)}
          >
            <Text
              style={[
                styles.chipText,
                activeCategory === cat.id && styles.chipTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Grille de produits / services */}
      <FlatList
        data={filteredOffers}
        keyExtractor={(item) => item.offerId}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 40, marginBottom: 16 }}>🔍</Text>
            <Text style={styles.emptyText}>
              Aucune offre ne correspond à votre recherche.
            </Text>
          </View>
        }
        renderItem={({ item }) => <OfferCard offer={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },

  searchContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: COLORS.surface,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },

  categoriesContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 10,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMuted },
  chipTextActive: { color: COLORS.surface, fontFamily: FONTS.semiBold },

  row: { justifyContent: "space-between", marginBottom: 16 },
  emptyState: { alignItems: "center", marginTop: 60 },
  emptyText: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
  },
});
