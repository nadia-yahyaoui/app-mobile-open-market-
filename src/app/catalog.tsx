import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Package,
  Search,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { OfferCard } from "../components/catalog/offer-card";
import { BottomNav } from "../components/common/BottomNav";
import { CATEGORIES } from "../constants/categories";
import { COLORS, FONTS } from "../constants/theme";
import { getAvailableOffers } from "../services/offers.service";
import { Offer } from "../types/offer";

type OfferTypeFilter = "all" | "product" | "service";

export default function CatalogueScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type?: "product" | "service" }>();

  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Recherche
  const [searchQuery, setSearchQuery] = useState("");

  // Filtres
  const [showFilters, setShowFilters] = useState(false);
  const [typeFilter, setTypeFilter] = useState<OfferTypeFilter>(type ?? "all");
  const [activeCategory, setActiveCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  useEffect(() => {
    getAvailableOffers(100)
      .then((all) => setOffers(all))
      .catch((e) => console.warn(e))
      .finally(() => setLoading(false));
  }, []);

  // Synchronise le filtre type quand le paramètre d'URL change
  useEffect(() => {
    if (type) setTypeFilter(type);
  }, [type]);

  const isProduct = typeFilter === "product";
  const isService = typeFilter === "service";

  const pageTitle = isProduct
    ? "Produits"
    : isService
      ? "Services"
      : "Catalogue";

  const currentCategories = isProduct
    ? CATEGORIES.product
    : isService
      ? CATEGORIES.service
      : [...CATEGORIES.product, ...CATEGORIES.service];

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minPrice ? parseFloat(minPrice) : null;
    const max = maxPrice ? parseFloat(maxPrice) : null;

    return offers.filter((offer) => {
      // Type
      if (typeFilter !== "all" && offer.offerType !== typeFilter) return false;

      // Catégorie
      if (activeCategory !== "all" && offer.category !== activeCategory)
        return false;

      // Prix
      if (min !== null && offer.price < min) return false;
      if (max !== null && offer.price > max) return false;

      // Recherche : name + description + category
      if (q) {
        const inName = offer.name?.toLowerCase().includes(q);
        const inDescription = offer.description?.toLowerCase().includes(q);
        const inCategory = offer.category?.toLowerCase().includes(q);
        if (!inName && !inDescription && !inCategory) return false;
      }

      return true;
    });
  }, [offers, searchQuery, typeFilter, activeCategory, minPrice, maxPrice]);

  const hasActiveFilters =
    typeFilter !== "all" ||
    activeCategory !== "all" ||
    minPrice !== "" ||
    maxPrice !== "";

  const resetFilters = () => {
    setTypeFilter(type ?? "all");
    setActiveCategory("all");
    setMinPrice("");
    setMaxPrice("");
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <ArrowLeft size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          {isProduct && <Package size={20} color={COLORS.primary} />}
          {isService && <Wrench size={20} color={COLORS.secondary} />}
          <Text style={styles.headerTitle}>{pageTitle}</Text>
        </View>

        <TouchableOpacity
          style={[styles.iconButton, showFilters && styles.iconButtonActive]}
          onPress={() => setShowFilters((v) => !v)}
        >
          <SlidersHorizontal
            size={20}
            color={showFilters ? COLORS.surface : COLORS.text}
          />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher (nom, description, catégorie)..."
            placeholderTextColor={COLORS.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <X size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Panneau de filtres */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          {/* Type */}
          <Text style={styles.filterLabel}>Type</Text>
          <View style={styles.chipsRow}>
            {(
              [
                { id: "all", label: "Tout" },
                { id: "product", label: "Produits" },
                { id: "service", label: "Services" },
              ] as { id: OfferTypeFilter; label: string }[]
            ).map((t) => (
              <TouchableOpacity
                key={t.id}
                style={[styles.chip, typeFilter === t.id && styles.chipActive]}
                onPress={() => {
                  setTypeFilter(t.id);
                  setActiveCategory("all");
                }}
              >
                <Text
                  style={[
                    styles.chipText,
                    typeFilter === t.id && styles.chipTextActive,
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Prix */}
          <Text style={styles.filterLabel}>Prix (TND)</Text>
          <View style={styles.priceRow}>
            <TextInput
              style={styles.priceInput}
              placeholder="Min"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="numeric"
              value={minPrice}
              onChangeText={setMinPrice}
            />
            <Text style={styles.priceSeparator}>—</Text>
            <TextInput
              style={styles.priceInput}
              placeholder="Max"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="numeric"
              value={maxPrice}
              onChangeText={setMaxPrice}
            />
          </View>

          {/* Catégorie */}
          <Text style={styles.filterLabel}>Catégorie</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            <TouchableOpacity
              style={[
                styles.chip,
                activeCategory === "all" && styles.chipActive,
              ]}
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

          {hasActiveFilters && (
            <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
              <Text style={styles.resetBtnText}>Réinitialiser les filtres</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Results count */}
      <View style={styles.resultsRow}>
        <Text style={styles.resultsCount}>
          {filteredOffers.length} résultat
          {filteredOffers.length > 1 ? "s" : ""}
        </Text>
      </View>

      {/* List */}
      <FlatList
        data={filteredOffers}
        keyExtractor={(item) => item.offerId}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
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

      {/* Bottom Navigation */}
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  iconButtonActive: {
    backgroundColor: COLORS.primary,
  },
  headerTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },

  /* Search */
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 46,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },

  /* Filters panel */
  filtersPanel: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterLabel: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  priceInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },
  priceSeparator: {
    fontSize: 16,
    color: COLORS.textMuted,
  },
  categoriesContainer: {
    gap: 10,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  chipTextActive: {
    color: COLORS.surface,
    fontFamily: FONTS.semiBold,
  },
  resetBtn: {
    marginTop: 16,
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resetBtnText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.primary,
  },

  /* Results */
  resultsRow: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  resultsCount: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },

  /* List */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 110,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },

  /* Empty */
  emptyState: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
  },
});
