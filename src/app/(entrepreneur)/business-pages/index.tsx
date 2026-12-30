import { useFocusEffect, useRouter } from "expo-router";
import { MapPin, Plus, RotateCcw, Trash2 } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { ConfirmModal } from "../../../components/ui/confirm-modal";

import { COLORS, FONTS } from "../../../constants/theme";

import { useBusinessPages } from "../../../hooks/use-business-pages";
import { useConfirm } from "../../../hooks/use-confirm";

import {
  hardDeleteBusinessPage,
  restoreBusinessPage,
} from "../../../services/business-pages.service";

export default function BusinessPagesListScreen() {
  const router = useRouter();
  const { pages, deletedPages, loading, refresh } = useBusinessPages();
  const [showTrash, setShowTrash] = useState(false);
  const {
    config: confirmConfig,
    busy,
    ask,
    close,
    handleConfirm,
  } = useConfirm();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  const data = showTrash ? deletedPages : pages;

  const handleRestore = async (pageId: string) => {
    await restoreBusinessPage(pageId);
    refresh();
  };

  const handleHardDelete = (pageId: string) => {
    ask({
      title: "Supprimer définitivement ?",
      message:
        "Cette action est irréversible. La page et toutes ses offres seront supprimées immédiatement.",
      confirmText: "Supprimer définitivement",
      destructive: true,
      onConfirm: async () => {
        await hardDeleteBusinessPage(pageId);
        refresh();
      },
    });
  };

  return (
    <View style={styles.container}>
      <EntrepreneurHeader title="Mes Business Pages" />

      {/* Onglets Actives / Corbeille */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, !showTrash && styles.tabBtnActive]}
          onPress={() => setShowTrash(false)}
        >
          <Text style={[styles.tabText, !showTrash && styles.tabTextActive]}>
            Actives ({pages.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, showTrash && styles.tabBtnActive]}
          onPress={() => setShowTrash(true)}
        >
          <Trash2
            size={14}
            color={showTrash ? COLORS.primary : COLORS.textMuted}
          />
          <Text style={[styles.tabText, showTrash && styles.tabTextActive]}>
            Corbeille ({deletedPages.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.businessPageId}
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={{ fontSize: 50, marginBottom: 16 }}>
              {showTrash ? "🗑️" : "🏪"}
            </Text>
            <Text style={styles.emptyTitle}>
              {showTrash ? "Corbeille vide" : "Aucune page créée"}
            </Text>
            <Text style={styles.emptyText}>
              {showTrash
                ? "Les pages supprimées apparaissent ici pendant 30 jours."
                : "Commencez par créer votre première vitrine pour vendre vos produits ou services."}
            </Text>
            {!showTrash && (
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() =>
                  router.push("/(entrepreneur)/business-pages/create")
                }
              >
                <Text style={styles.emptyBtnText}>Créer ma première page</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              !showTrash &&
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
                <Text style={styles.badgeText}>
                  {item.status === "blocked"
                    ? "Bloqué"
                    : item.status === "deleted"
                      ? "Supprimée"
                      : "Actif"}
                </Text>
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
              {showTrash ? (
                <View style={styles.trashActions}>
                  <TouchableOpacity
                    style={styles.restoreBtn}
                    onPress={() => handleRestore(item.businessPageId)}
                  >
                    <RotateCcw size={14} color={COLORS.accent} />
                    <Text style={styles.restoreText}>Restaurer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.hardDeleteBtn}
                    onPress={() => handleHardDelete(item.businessPageId)}
                  >
                    <Trash2 size={14} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              ) : (
                <Text style={styles.manageText}>Gérer →</Text>
              )}
            </View>
          </TouchableOpacity>
        )}
      />

      {!showTrash && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push("/(entrepreneur)/business-pages/create")}
        >
          <Plus size={28} color={COLORS.surface} />
        </TouchableOpacity>
      )}

      <ConfirmModal
        visible={!!confirmConfig}
        title={confirmConfig?.title ?? ""}
        message={confirmConfig?.message ?? ""}
        confirmText={confirmConfig?.confirmText}
        cancelText={confirmConfig?.cancelText}
        destructive={confirmConfig?.destructive ?? true}
        loading={busy}
        onCancel={close}
        onConfirm={handleConfirm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: 24,
    paddingVertical: 12,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabBtnActive: { backgroundColor: "#EEF2FF", borderColor: COLORS.primary },
  tabText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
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
  trashActions: { flexDirection: "row", alignItems: "center", gap: 8 },
  restoreBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#D1FAE5",
  },
  restoreText: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.accent },
  hardDeleteBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
  },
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
