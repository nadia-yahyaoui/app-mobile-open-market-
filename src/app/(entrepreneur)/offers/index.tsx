import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Clock, Package, Plus, Store, Wrench } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../../constants/theme";
import { useBusinessPages } from "../../../hooks/use-business-pages";
import { getOffersByPage } from "../../../services/offers.service";
import { Offer } from "../../../types/offer";

export default function OffersListScreen() {
  const router = useRouter();
  const { pageId } = useLocalSearchParams<{ pageId?: string }>();
  const { pages, loading: loadingPages } = useBusinessPages();

  const [selectedPageId, setSelectedPageId] = useState<string | undefined>(
    pageId,
  );
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loadingOffers, setLoadingOffers] = useState(true);

  const refresh = useCallback(async () => {
    if (!selectedPageId) {
      setOffers([]);
      setLoadingOffers(false);
      return;
    }
    setLoadingOffers(true);
    try {
      setOffers(await getOffersByPage(selectedPageId));
    } finally {
      setLoadingOffers(false);
    }
  }, [selectedPageId]);

  useEffect(() => {
    if (!selectedPageId && pages.length > 0) {
      setSelectedPageId(pages[0].businessPageId);
    }
  }, [pages, selectedPageId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const selectedPage = useMemo(
    () => pages.find((p) => p.businessPageId === selectedPageId),
    [pages, selectedPageId],
  );

  const isProductPage = selectedPage?.type === "product_seller";

  const availableCount = useMemo(
    () =>
      offers.filter((o: any) =>
        isProductPage ? (o.stock ?? 0) > 0 : o.isAvailable !== false,
      ).length,
    [offers, isProductPage],
  );

  if (loadingPages) {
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
      <EntrepreneurHeader title="Mes offres" />

      {/* Sélecteur de pages */}
      {pages.length > 1 && (
        <View style={styles.pageSelectorWrap}>
          <FlatList
            horizontal
            data={pages}
            keyExtractor={(p) => p.businessPageId}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pageSelector}
            style={styles.pageSelectorList}
            renderItem={({ item }) => {
              const active = item.businessPageId === selectedPageId;
              return (
                <TouchableOpacity
                  style={[styles.pageChip, active && styles.pageChipActive]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedPageId(item.businessPageId)}
                >
                  <Store
                    size={15}
                    color={active ? COLORS.surface : COLORS.textMuted}
                  />
                  <Text
                    style={[
                      styles.pageChipText,
                      active && styles.pageChipTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item.businessName}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      )}

      {loadingOffers ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <>
          {/* En-tête de liste (hors FlatList pour éviter l'erreur de typage) */}
          {offers.length > 0 && (
            <View style={styles.listHeader}>
              <Text style={styles.listHeaderTitle}>
                {offers.length} offre{offers.length > 1 ? "s" : ""}
              </Text>
              <View style={styles.availablePill}>
                <View style={styles.availableDot} />
                <Text style={styles.availableText}>
                  {availableCount} disponible
                  {availableCount > 1 ? "s" : ""}
                </Text>
              </View>
            </View>
          )}

          <FlatList
            data={offers}
            keyExtractor={(o) => o.offerId}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <View style={styles.emptyIconWrap}>
                  <Text style={{ fontSize: 40 }}>🛒</Text>
                </View>
                <Text style={styles.emptyTitle}>Aucune offre</Text>
                <Text style={styles.emptyText}>
                  Ajoutez votre premier {isProductPage ? "produit" : "service"}{" "}
                  pour commencer à vendre.
                </Text>
              </View>
            }
            renderItem={({ item }: { item: any }) => {
              const available = isProductPage
                ? (item.stock ?? 0) > 0
                : item.isAvailable !== false;

              let durationLabel = "";
              if (!isProductPage) {
                const unit = item.durationUnit ?? "min";
                const min = item.durationMin ?? item.duration ?? 0;
                const max = item.durationMax;
                durationLabel =
                  item.durationIsRange && max != null
                    ? `${min}–${max} ${unit}`
                    : `${min} ${unit}`;
              }

              const Icon = isProductPage ? Package : Wrench;
              const iconColor = isProductPage
                ? COLORS.primary
                : COLORS.secondary;

              return (
                <TouchableOpacity
                  style={styles.card}
                  activeOpacity={0.85}
                  onPress={() =>
                    router.push(
                      `/(entrepreneur)/offers/${item.offerId}?pageId=${item.businessPageId}`,
                    )
                  }
                >
                  {/* Icône type */}
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: `${iconColor}15` },
                    ]}
                  >
                    <Icon size={20} color={iconColor} />
                  </View>

                  {/* Contenu */}
                  <View style={{ flex: 1 }}>
                    <View style={styles.cardTopRow}>
                      <Text style={styles.name} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          available
                            ? styles.statusBadgeOn
                            : styles.statusBadgeOff,
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            {
                              backgroundColor: available
                                ? COLORS.accent
                                : COLORS.danger,
                            },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            {
                              color: available ? COLORS.accent : COLORS.danger,
                            },
                          ]}
                        >
                          {available ? "Disponible" : "Indisponible"}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.meta} numberOfLines={2}>
                      {item.description}
                    </Text>

                    <View style={styles.cardBottomRow}>
                      <Text style={styles.price}>
                        {Number(item.price).toFixed(2)} {item.currency}
                      </Text>

                      {isProductPage ? (
                        <View style={styles.infoPill}>
                          <Package size={12} color={COLORS.textMuted} />
                          <Text style={styles.infoPillText}>
                            Stock: {item.stock ?? 0}
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.infoPill}>
                          <Clock size={12} color={COLORS.textMuted} />
                          <Text style={styles.infoPillText}>
                            {durationLabel}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        </>
      )}

      {selectedPageId && (
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.9}
          onPress={() =>
            router.push(
              `/(entrepreneur)/offers/create?pageId=${selectedPageId}`,
            )
          }
        >
          <Plus size={28} color={COLORS.surface} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  /* Sélecteur de pages */
  pageSelectorWrap: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  pageSelectorList: {
    flexGrow: 0,
    height: 44,
  },
  pageSelector: {
    paddingHorizontal: 20,
    gap: 10,
    alignItems: "center",
  },
  pageChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pageChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  pageChipText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    maxWidth: 140,
  },
  pageChipTextActive: {
    color: COLORS.surface,
    fontFamily: FONTS.bold,
  },

  /* En-tête de liste */
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  listHeaderTitle: {
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    color: COLORS.text,
  },
  availablePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  availableDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
  },
  availableText: {
    fontSize: 12,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },

  /* Liste */
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    flexGrow: 1,
  },

  /* Carte d'offre */
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  name: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    flex: 1,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusBadgeOn: { backgroundColor: `${COLORS.accent}18` },
  statusBadgeOff: { backgroundColor: `${COLORS.danger}18` },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontFamily: FONTS.semiBold },

  meta: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  cardBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  price: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  infoPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  infoPillText: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },

  /* État vide */
  emptyState: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 20,
  },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },

  /* FAB */
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.secondary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
