import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  BadgeCheck,
  Filter,
  Heart,
  MapPin,
  Package,
  Search,
  Share2,
  Star,
  Wrench,
  X,
} from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { OfferCard } from "../../components/catalog/offer-card";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuthAction } from "../../hooks/use-auth-action";
import { useFavorites } from "../../hooks/use-favorites";
import { getBusinessPage } from "../../services/business-pages.service";
import { getOffersByPage } from "../../services/offers.service";
import { BusinessPage } from "../../types/business-page";
import { Offer } from "../../types/offer";

type AvailabilityFilter = "all" | "available" | "out_of_stock";

/* -------------------------------------------------------------
   Slider double (min / max) style photo
------------------------------------------------------------- */
function PriceRangeSlider({
  min,
  max,
  valueMin,
  valueMax,
  onChange,
}: {
  min: number;
  max: number;
  valueMin: number;
  valueMax: number;
  onChange: (min: number, max: number) => void;
}) {
  const [trackWidth, setTrackWidth] = useState(0);
  const trackWidthRef = useRef(0);
  const valueMinRef = useRef(valueMin);
  const valueMaxRef = useRef(valueMax);

  useEffect(() => {
    valueMinRef.current = valueMin;
    valueMaxRef.current = valueMax;
  }, [valueMin, valueMax]);

  const clamp = (v: number, lo: number, hi: number) =>
    Math.max(lo, Math.min(hi, v));

  const toX = (value: number) => {
    if (max === min || trackWidthRef.current === 0) return 0;
    return ((value - min) / (max - min)) * trackWidthRef.current;
  };

  const fromX = (x: number) => {
    if (max === min || trackWidthRef.current === 0) return min;
    const ratio = clamp(x / trackWidthRef.current, 0, 1);
    return Math.round(min + ratio * (max - min));
  };

  const minX = toX(valueMin);
  const maxX = toX(valueMax);

  const minResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const startX = toX(valueMinRef.current);
        const x = clamp(startX + gesture.dx, 0, toX(valueMaxRef.current) - 12);
        const v = fromX(x);
        onChange(v, valueMaxRef.current);
      },
    }),
  ).current;

  const maxResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const startX = toX(valueMaxRef.current);
        const x = clamp(
          startX + gesture.dx,
          toX(valueMinRef.current) + 12,
          trackWidthRef.current,
        );
        const v = fromX(x);
        onChange(valueMinRef.current, v);
      },
    }),
  ).current;

  return (
    <View>
      <Text style={styles.priceValueText}>
        {valueMin} TND — {valueMax} TND
      </Text>

      <View
        style={styles.sliderTrack}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          trackWidthRef.current = w;
          setTrackWidth(w);
        }}
      >
        {/* barre grise */}
        <View style={styles.sliderTrackBg} />

        {/* barre rouge entre les deux curseurs */}
        <View
          style={[
            styles.sliderTrackActive,
            { left: minX, width: Math.max(0, maxX - minX) },
          ]}
        />

        {/* curseur min */}
        <View
          {...minResponder.panHandlers}
          style={[styles.sliderThumb, { left: minX - 12 }]}
        />

        {/* curseur max */}
        <View
          {...maxResponder.panHandlers}
          style={[styles.sliderThumb, { left: maxX - 12 }]}
        />
      </View>
    </View>
  );
}

/* -------------------------------------------------------------
   Écran principal
------------------------------------------------------------- */
export default function BusinessPageScreen() {
  const router = useRouter();
  const { pageId } = useLocalSearchParams<{ pageId: string }>();
  const { requireAuth, user } = useAuthAction();
  const { addFavorite, removeFavorite, isFavorite } = useFavorites(user?.uid);

  const [page, setPage] = useState<BusinessPage | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Recherche + filtres
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!pageId) return;
    (async () => {
      try {
        const [p, o] = await Promise.all([
          getBusinessPage(pageId),
          getOffersByPage(pageId),
        ]);
        setPage(p);
        setOffers(o);
      } catch (e) {
        console.warn("Erreur chargement page", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [pageId]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  // Bornes réelles min / max des prix de cette page
  const prices = useMemo(
    () => offers.map((o) => o.price).filter((p) => typeof p === "number"),
    [offers],
  );
  const globalMin = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const globalMax = prices.length ? Math.ceil(Math.max(...prices)) : 0;

  // Réinitialiser le range quand les offres changent
  useEffect(() => {
    setPriceRange([globalMin, globalMax]);
  }, [globalMin, globalMax]);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    offers.forEach((o) => {
      if (o.category) unique.add(o.category);
    });
    return Array.from(unique);
  }, [offers]);

  const filteredOffers = useMemo(() => {
    let result = [...offers];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter((o) => o.name.toLowerCase().includes(q));
    }

    if (selectedCategory !== "all") {
      result = result.filter((o) => o.category === selectedCategory);
    }

    if (availability === "available") {
      result = result.filter((o) => o.isAvailable !== false);
    } else if (availability === "out_of_stock") {
      result = result.filter((o) => o.isAvailable === false);
    }

    if (prices.length > 0) {
      result = result.filter(
        (o) => o.price >= priceRange[0] && o.price <= priceRange[1],
      );
    }

    return result;
  }, [
    offers,
    searchQuery,
    selectedCategory,
    availability,
    priceRange,
    prices.length,
  ]);

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (availability !== "all" ? 1 : 0) +
    (priceRange[0] !== globalMin || priceRange[1] !== globalMax ? 1 : 0);

  if (loading || !page) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const isFav = isFavorite("business_page", pageId);

  const toggleFavorite = async () => {
    if (!user) {
      requireAuth(() => {
        // L'utilisateur pourra ajouter le favori après connexion.
      });
      return;
    }

    try {
      if (isFav) {
        await removeFavorite("business_page", pageId);
      } else {
        await addFavorite("business_page", pageId);
      }
    } catch (error) {
      console.warn("Erreur favoris :", error);
      Alert.alert("Erreur", "Impossible de modifier vos favoris.");
    }
  };

  const isProductSeller = page.type === "product_seller";

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredOffers}
        keyExtractor={(i) => i.offerId}
        numColumns={2}
        columnWrapperStyle={{
          justifyContent: "space-between",
          marginBottom: 16,
        }}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <>
            {/* BANNIÈRE */}
            <LinearGradient
              colors={[COLORS.primary, "#7C6CF0", "#A78BFA"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.banner}
            >
              <View style={styles.bannerCircle1} />
              <View style={styles.bannerCircle2} />

              <View style={styles.bannerTop}>
                <TouchableOpacity style={styles.iconBtn} onPress={goBack}>
                  <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>

                <View style={styles.bannerActions}>
                  <TouchableOpacity style={styles.iconBtn}>
                    <Share2 size={20} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={toggleFavorite}
                  >
                    <Heart
                      size={25}
                      color={isFav ? "#EF4444" : "#FFFFFF"}
                      fill={isFav ? "#EF4444" : "transparent"}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.typeBadge}>
                {isProductSeller ? (
                  <Package size={14} color={COLORS.primary} />
                ) : (
                  <Wrench size={14} color={COLORS.secondary} />
                )}
                <Text style={styles.typeBadgeText}>
                  {isProductSeller ? "Boutique" : "Prestataire"}
                </Text>
              </View>
            </LinearGradient>

            {/* CARTE PROFIL */}
            <View style={styles.profileCard}>
              <View style={styles.avatarWrapper}>
                {page.logoURL ? (
                  <Image source={{ uri: page.logoURL }} style={styles.logo} />
                ) : (
                  <Text style={styles.logoInitial}>
                    {page.businessName?.charAt(0) || "B"}
                  </Text>
                )}
              </View>

              <View style={styles.nameRow}>
                <Text style={styles.businessName} numberOfLines={2}>
                  {page.businessName}
                </Text>
                {page.isVerified && (
                  <BadgeCheck size={22} color={COLORS.primary} />
                )}
              </View>

              <View style={styles.metaRow}>
                <MapPin size={14} color={COLORS.textMuted} />
                <Text style={styles.metaText}>{page.city || "Tunisie"}</Text>
              </View>

              <Text style={styles.description}>
                {page.description || "Aucune description fournie."}
              </Text>

              {/* STATS : 2 cartes */}
              <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                  <View style={styles.statIconBg}>
                    {isProductSeller ? (
                      <Package size={18} color={COLORS.primary} />
                    ) : (
                      <Wrench size={18} color={COLORS.secondary} />
                    )}
                  </View>
                  <Text style={styles.statValue}>{offers.length}</Text>
                  <Text style={styles.statLabel}>
                    {isProductSeller ? "Produits" : "Services"}
                  </Text>
                </View>

                <View style={styles.statCard}>
                  <View
                    style={[styles.statIconBg, { backgroundColor: "#FEF3C7" }]}
                  >
                    <Star
                      size={18}
                      color={COLORS.secondary}
                      fill={COLORS.secondary}
                    />
                  </View>
                  <Text style={styles.statValue}>
                    {page.rating?.toFixed(1) || "0.0"}
                  </Text>
                  <Text style={styles.statLabel}>
                    {page.reviewCount
                      ? `Note (${page.reviewCount} avis)`
                      : "Note moyenne"}
                  </Text>
                </View>
              </View>
            </View>

            {/* BARRE DE RECHERCHE + BOUTON FILTRES */}
            <View style={styles.searchRow}>
              <View style={styles.searchBox}>
                <Search size={18} color={COLORS.textMuted} />
                <TextInput
                  style={styles.searchInput}
                  placeholder={
                    isProductSeller
                      ? "Rechercher un produit..."
                      : "Rechercher un service..."
                  }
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

              <TouchableOpacity
                style={[
                  styles.filterBtn,
                  showFilters && { backgroundColor: COLORS.primary },
                ]}
                onPress={() => setShowFilters(!showFilters)}
              >
                <Filter
                  size={18}
                  color={showFilters ? "#fff" : COLORS.primary}
                />
                {activeFilterCount > 0 && (
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>
                      {activeFilterCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* PANNEAU FILTRES */}
            {showFilters && (
              <View style={styles.filtersPanel}>
                {/* Catégories */}
                <Text style={styles.filterTitle}>Catégorie</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
                >
                  <TouchableOpacity
                    style={[
                      styles.chip,
                      selectedCategory === "all" && styles.chipActive,
                    ]}
                    onPress={() => setSelectedCategory("all")}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCategory === "all" && styles.chipTextActive,
                      ]}
                    >
                      Toutes
                    </Text>
                  </TouchableOpacity>
                  {categories.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.chip,
                        selectedCategory === cat && styles.chipActive,
                      ]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          selectedCategory === cat && styles.chipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Disponibilité : 3 options */}
                <Text style={[styles.filterTitle, { marginTop: 14 }]}>
                  Disponibilité
                </Text>
                <View style={styles.rowWrap}>
                  <TouchableOpacity
                    style={[
                      styles.chip,
                      availability === "all" && styles.chipActive,
                    ]}
                    onPress={() => setAvailability("all")}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        availability === "all" && styles.chipTextActive,
                      ]}
                    >
                      Tous
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.chip,
                      availability === "available" && styles.chipActive,
                    ]}
                    onPress={() => setAvailability("available")}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        availability === "available" && styles.chipTextActive,
                      ]}
                    >
                      Disponible
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.chip,
                      availability === "out_of_stock" && styles.chipActive,
                    ]}
                    onPress={() => setAvailability("out_of_stock")}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        availability === "out_of_stock" &&
                          styles.chipTextActive,
                      ]}
                    >
                      Rupture de stock
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Prix : slider double */}
                {prices.length > 0 && (
                  <>
                    <Text style={[styles.filterTitle, { marginTop: 14 }]}>
                      Prix (TND)
                    </Text>
                    <PriceRangeSlider
                      min={globalMin}
                      max={globalMax}
                      valueMin={priceRange[0]}
                      valueMax={priceRange[1]}
                      onChange={(mn, mx) => setPriceRange([mn, mx])}
                    />
                  </>
                )}

                {/* Réinitialiser */}
                {activeFilterCount > 0 && (
                  <TouchableOpacity
                    style={styles.resetBtn}
                    onPress={() => {
                      setSelectedCategory("all");
                      setAvailability("all");
                      setPriceRange([globalMin, globalMax]);
                    }}
                  >
                    <Text style={styles.resetText}>
                      Réinitialiser les filtres
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* TITRE SECTION OFFRES */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {isProductSeller ? "Nos produits" : "Nos services"}
              </Text>
              <View style={styles.countBadge}>
                <Text style={styles.countText}>{filteredOffers.length}</Text>
              </View>
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconBg}>
              <Text style={{ fontSize: 42 }}>📭</Text>
            </View>
            <Text style={styles.emptyTitle}>
              {searchQuery || activeFilterCount > 0
                ? "Aucun résultat"
                : "Aucune offre pour le moment"}
            </Text>
            <Text style={styles.emptyText}>
              {searchQuery || activeFilterCount > 0
                ? "Essayez de modifier votre recherche ou vos filtres."
                : "Cet entrepreneur n'a pas encore publié d'offres. Revenez plus tard !"}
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

  banner: {
    height: 220,
    paddingTop: 50,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: "hidden",
    marginHorizontal: -24,
  },
  bannerCircle1: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.08)",
    top: -90,
    right: -70,
  },
  bannerCircle2: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(255,255,255,0.06)",
    bottom: -60,
    left: -40,
  },
  bannerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bannerActions: { flexDirection: "row", gap: 10 },
  iconBtn: {
    backgroundColor: "rgba(0,0,0,0.22)",
    padding: 10,
    borderRadius: 22,
  },

  typeBadge: {
    position: "absolute",
    bottom: 26,
    right: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  typeBadgeText: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
  },

  profileCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: -8,
    marginTop: -80,
    padding: 24,
    borderRadius: 26,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },

  avatarWrapper: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -96,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 6,
    borderColor: COLORS.surface,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  logo: { width: "100%", height: "100%" },
  logoInitial: {
    fontSize: 50,
    fontFamily: FONTS.bold,
    color: COLORS.surface,
  },

  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
  },
  businessName: {
    fontSize: 24,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    textAlign: "center",
    flexShrink: 1,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  metaText: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },

  description: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 14,
    paddingHorizontal: 6,
  },

  statsGrid: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginTop: 18,
  },
  statCard: {
    flex: 1,
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  statIconBg: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginTop: 2,
    textAlign: "center",
  },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 22,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: COLORS.secondary,
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },
  filterBadgeText: {
    fontSize: 10,
    fontFamily: FONTS.bold,
    color: "#fff",
  },

  filtersPanel: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 18,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterTitle: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
    marginBottom: 8,
  },
  rowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  chipTextActive: {
    color: "#fff",
    fontFamily: FONTS.semiBold,
  },

  /* Slider double */
  priceValueText: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 10,
  },
  sliderTrack: {
    height: 36,
    justifyContent: "center",
  },
  sliderTrackBg: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E5E7EB",
  },
  sliderTrackActive: {
    position: "absolute",
    height: 4,
    borderRadius: 2,
    backgroundColor: "#DC2626",
  },
  sliderThumb: {
    position: "absolute",
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  resetBtn: {
    marginTop: 14,
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resetText: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 19,
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
  countBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: "#fff",
  },

  emptyBox: {
    alignItems: "center",
    marginTop: 40,
    paddingHorizontal: 30,
  },
  emptyIconBg: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 6,
  },
  emptyText: {
    textAlign: "center",
    color: COLORS.textMuted,
    fontSize: 13,
    lineHeight: 20,
  },
});
