import { useFocusEffect, useRouter } from "expo-router";
import {
  ChevronRight,
  Heart,
  Package,
  Store,
  Trash2,
  Wrench,
} from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomNav } from "../../components/common/BottomNav";
import { ConfirmModal } from "../../components/ui/confirm-modal";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { useFavorites } from "../../hooks/use-favorites";
import { getBusinessPageById } from "../../services/business-pages.service";
import { getOfferById } from "../../services/offers.service";
import { Favorite } from "../../types/favorite";

type TabType = "product" | "service" | "business_page";

interface FavoriteDisplay {
  favorite: Favorite;
  title: string;
  subtitle: string;
  image?: string;
  price?: number;
}

export default function FavoritesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { favorites, loading, removeFavorite, refresh } = useFavorites(
    user?.uid,
  );

  const [activeTab, setActiveTab] = useState<TabType>("product");
  const [items, setItems] = useState<FavoriteDisplay[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<Favorite | null>(null);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const counts = {
    product: favorites.filter((f) => f.type === "product").length,
    service: favorites.filter((f) => f.type === "service").length,
    business_page: favorites.filter((f) => f.type === "business_page").length,
  };

  useEffect(() => {
    let mounted = true;

    const loadDetails = async () => {
      if (loading) return;
      const selected = favorites.filter((f) => f.type === activeTab);

      setDetailsLoading(true);
      try {
        const results = await Promise.all(
          selected.map(async (favorite) => {
            try {
              if (favorite.type === "business_page") {
                const page = await getBusinessPageById(favorite.businessPageId);
                if (!page) return null;
                return {
                  favorite,
                  title: page.businessName,
                  subtitle: `${page.city} • Profil professionnel`,
                  image: page.logoURL || page.coverURL,
                };
              }
              if (!favorite.offerId) return null;
              const offer = await getOfferById(favorite.offerId);
              if (!offer) return null;
              return {
                favorite,
                title: offer.name,
                subtitle: offer.category,
                image: offer.images?.[0],
                price: offer.price,
              };
            } catch {
              return null;
            }
          }),
        );
        if (mounted) {
          setItems(results.filter((i) => i !== null) as FavoriteDisplay[]);
        }
      } finally {
        if (mounted) setDetailsLoading(false);
      }
    };

    loadDetails();
    return () => {
      mounted = false;
    };
  }, [favorites, activeTab, loading]);

  const handleOpen = (item: FavoriteDisplay) => {
    const f = item.favorite;
    if (f.type === "business_page") {
      router.push({
        pathname: "/business-page/[pageId]",
        params: { pageId: f.businessPageId },
      });
    } else if (f.offerId) {
      router.push({
        pathname: "/offer/[offerId]",
        params: { offerId: f.offerId },
      });
    }
  };

  const confirmRemove = async () => {
    if (!pendingDelete) return;
    const fav = pendingDelete;
    setDeleting(true);
    try {
      await removeFavorite(fav.type, fav.businessPageId, fav.offerId);
      await refresh();
    } finally {
      setDeleting(false);
      setPendingDelete(null);
    }
  };

  const tabs: { id: TabType; label: string; icon: typeof Package }[] = [
    { id: "product", label: "Produits", icon: Package },
    { id: "service", label: "Services", icon: Wrench },
    { id: "business_page", label: "Profils", icon: Store },
  ];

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
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>VOTRE SÉLECTION</Text>
          <Text style={styles.title}>Mes favoris</Text>
          <Text style={styles.subtitle}>
            Retrouvez tous vos éléments préférés.
          </Text>
        </View>
        <View style={styles.heartIcon}>
          <Heart size={25} color={COLORS.primary} />
        </View>
      </View>

      <View style={styles.tabs}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, selected && styles.activeTab]}
              onPress={() => setActiveTab(tab.id)}
            >
              <Icon size={17} color={selected ? "#FFFFFF" : COLORS.textMuted} />
              <Text style={[styles.tabText, selected && styles.activeTabText]}>
                {tab.label}
              </Text>
              <Text style={[styles.count, selected && styles.activeCount]}>
                {counts[tab.id]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {detailsLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.favorite.favoriteId}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Heart size={38} color={COLORS.primary} />
              </View>
              <Text style={styles.emptyTitle}>Aucun favori pour le moment</Text>
              <Text style={styles.emptyText}>
                Les éléments que vous ajoutez à vos favoris apparaîtront ici.
              </Text>
              <TouchableOpacity
                style={styles.exploreButton}
                onPress={() => router.push("/catalog")}
              >
                <Text style={styles.exploreText}>Découvrir le catalogue</Text>
                <ChevronRight size={17} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => handleOpen(item)}
            >
              {item.image ? (
                <Image source={{ uri: item.image }} style={styles.image} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  {activeTab === "business_page" ? (
                    <Store size={28} color={COLORS.primary} />
                  ) : (
                    <Package size={28} color={COLORS.primary} />
                  )}
                </View>
              )}

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.cardSubtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>
                {item.price !== undefined && (
                  <Text style={styles.price}>{item.price.toFixed(2)} TND</Text>
                )}
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => setPendingDelete(item.favorite)}
                >
                  <Trash2 size={18} color={COLORS.danger} />
                </TouchableOpacity>
                <ChevronRight size={19} color={COLORS.textMuted} />
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <BottomNav />

      <ConfirmModal
        visible={!!pendingDelete}
        title="Supprimer des favoris"
        message="Voulez-vous retirer cet élément de vos favoris ?"
        confirmText="Supprimer"
        cancelText="Annuler"
        destructive
        loading={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={confirmRemove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
  },
  eyebrow: {
    fontSize: 10,
    color: COLORS.primary,
    fontFamily: FONTS.semiBold,
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 26,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
    fontFamily: FONTS.regular,
  },
  heartIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 7,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
  },
  activeTab: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 11, color: COLORS.textMuted, fontFamily: FONTS.medium },
  activeTabText: { color: "#FFFFFF" },
  count: { fontSize: 10, color: COLORS.textMuted, fontFamily: FONTS.bold },
  activeCount: { color: "#FFFFFF" },
  list: { paddingHorizontal: 20, paddingBottom: 110, flexGrow: 1 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 12,
    marginBottom: 13,
    gap: 12,
  },
  image: {
    width: 82,
    height: 88,
    borderRadius: 12,
    backgroundColor: COLORS.background,
  },
  imagePlaceholder: {
    width: 82,
    height: 88,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: { flex: 1, gap: 5 },
  cardTitle: { fontSize: 14, color: COLORS.text, fontFamily: FONTS.semiBold },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
  },
  price: {
    fontSize: 14,
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    marginTop: 3,
  },
  actions: { alignItems: "center", gap: 12 },
  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
    paddingTop: 65,
  },
  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 17,
    color: COLORS.text,
    fontFamily: FONTS.bold,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },
  exploreButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 22,
  },
  exploreText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: FONTS.semiBold,
  },
});
