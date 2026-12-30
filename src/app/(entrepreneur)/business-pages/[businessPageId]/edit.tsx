import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Info, Package, Plus, ShoppingBag, Trash2 } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { ImagePicker } from "../../../../components/business-page/image-picker";
import { EntrepreneurHeader } from "../../../../components/common/EntrepreneurHeader";
import { Button } from "../../../../components/ui/button";
import { ConfirmModal } from "../../../../components/ui/confirm-modal";
import { Input } from "../../../../components/ui/input";

import { COLORS, FONTS } from "../../../../constants/theme";

import { useConfirm } from "../../../../hooks/use-confirm";
import { useOffers } from "../../../../hooks/use-offers";
import { usePageOrders } from "../../../../hooks/use-orders";

import { softDeleteBusinessPage } from "../../../../services/business-pages.service";
import { db } from "../../../../services/firebase";

import { BusinessPage } from "../../../../types/business-page";
import { OrderStatus } from "../../../../types/order";

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string }> = {
  pending: { bg: "#FEF3C7", text: "#D97706" },
  accepted: { bg: "#DBEAFE", text: "#2563EB" },
  in_progress: { bg: "#E0E7FF", text: "#4F46E5" },
  completed: { bg: "#D1FAE5", text: "#059669" },
  rejected: { bg: "#FEE2E2", text: "#991B1B" },
  cancelled: { bg: "#F1F5F9", text: "#64748B" },
};

export default function EditBusinessPageScreen() {
  const { businessPageId } = useLocalSearchParams<{ businessPageId: string }>();
  const router = useRouter();

  const [page, setPage] = useState<BusinessPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"infos" | "catalog" | "orders">(
    "infos",
  );

  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [logoURL, setLogoURL] = useState("");
  const [saving, setSaving] = useState(false);

  const {
    offers,
    loading: loadingOffers,
    refresh: refreshOffers,
  } = useOffers(businessPageId);
  const {
    orders,
    loading: loadingOrders,
    refresh: refreshOrders,
  } = usePageOrders(businessPageId);

  const {
    config: confirmConfig,
    busy,
    ask,
    close,
    handleConfirm,
  } = useConfirm();

  useEffect(() => {
    const fetchPage = async () => {
      if (!businessPageId) return;
      const snap = await getDoc(doc(db, "businessPages", businessPageId));
      if (snap.exists()) {
        const data = {
          businessPageId: snap.id,
          ...snap.data(),
        } as BusinessPage;
        setPage(data);
        setBusinessName(data.businessName);
        setDescription(data.description);
        setCity(data.city);
        setPhone(data.phone);
        setLogoURL(data.logoURL || "");
      }
      setLoading(false);
    };
    fetchPage();
  }, [businessPageId]);

  useFocusEffect(
    useCallback(() => {
      refreshOffers();
      refreshOrders();
    }, [refreshOffers, refreshOrders]),
  );

  const handleUpdate = async () => {
    if (!page) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "businessPages", page.businessPageId), {
        businessName,
        description,
        city,
        phone,
        logoURL,
        updatedAt: serverTimestamp(),
      });
      Alert.alert("Succès", "Business Page mise à jour !");
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!page) return;
    ask({
      title: "Mettre la page à la corbeille ?",
      message:
        "La page sera conservée 30 jours dans la corbeille. Vous pourrez la restaurer pendant cette période. Passé ce délai, elle sera définitivement supprimée.",
      confirmText: "Mettre à la corbeille",
      destructive: true,
      onConfirm: async () => {
        try {
          await softDeleteBusinessPage(page.businessPageId);
          router.replace("/(entrepreneur)/business-pages");
        } catch (e: any) {
          Alert.alert("Erreur", e.message);
        }
      },
    });
  };

  if (loading || !page) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  const isProduct = page.type === "product_seller";

  return (
    <View style={styles.container}>
      <EntrepreneurHeader
        title="Gérer la page"
        showBack
        onBack={() => router.back()}
      />

      <View style={styles.banner}>
        {page.logoURL ? (
          <Image source={{ uri: page.logoURL }} style={styles.logo} />
        ) : (
          <View style={styles.logoPlaceholder}>
            <Text style={{ fontSize: 40 }}>{isProduct ? "📦" : "🛠️"}</Text>
          </View>
        )}
        <Text style={styles.pageName}>{page.businessName}</Text>
        <Text style={styles.pageType}>
          {isProduct ? "Vendeur de produits" : "Prestataire de services"}
        </Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "infos" && styles.tabActive]}
          onPress={() => setActiveTab("infos")}
        >
          <Info
            size={18}
            color={activeTab === "infos" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "infos" && styles.tabTextActive,
            ]}
          >
            Infos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "catalog" && styles.tabActive]}
          onPress={() => setActiveTab("catalog")}
        >
          <ShoppingBag
            size={18}
            color={activeTab === "catalog" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "catalog" && styles.tabTextActive,
            ]}
          >
            Catalogue
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "orders" && styles.tabActive]}
          onPress={() => setActiveTab("orders")}
        >
          <Package
            size={18}
            color={activeTab === "orders" ? COLORS.primary : COLORS.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "orders" && styles.tabTextActive,
            ]}
          >
            Commandes
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* ONGLET INFOS */}
        {activeTab === "infos" && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Modifier les informations</Text>

            <View style={styles.imageWrapper}>
              <ImagePicker
                currentImage={logoURL}
                onImageUploaded={(url: string) => setLogoURL(url)}
              />
              <Text style={styles.imageHint}>Changer le logo</Text>
            </View>

            <Input
              label="Nom de la page"
              value={businessName}
              onChangeText={setBusinessName}
            />
            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              multiline
            />
            <Input label="Ville" value={city} onChangeText={setCity} />
            <Input
              label="Téléphone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <Button
              title={
                saving ? "Enregistrement..." : "Enregistrer les modifications"
              }
              onPress={handleUpdate}
              loading={saving}
              style={{ marginTop: 16 }}
            />

            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Trash2 size={20} color={COLORS.danger} />
              <Text style={styles.deleteText}>Mettre à la corbeille</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ONGLET CATALOGUE */}
        {activeTab === "catalog" && (
          <View>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() =>
                router.push(
                  `/(entrepreneur)/offers/create?pageId=${page.businessPageId}`,
                )
              }
            >
              <Plus size={20} color={COLORS.surface} />
              <Text style={styles.addBtnText}>
                {isProduct ? "Ajouter un produit" : "Ajouter un service"}
              </Text>
            </TouchableOpacity>

            {loadingOffers ? (
              <ActivityIndicator
                color={COLORS.primary}
                style={{ marginTop: 24 }}
              />
            ) : offers.length === 0 ? (
              <Text style={styles.emptyText}>
                Aucune offre pour cette page pour le moment.
              </Text>
            ) : (
              offers.map((offer: any) => {
                // Disponibilité calculée pour produit, manuelle pour service
                const available = isProduct
                  ? (offer.stock ?? 0) > 0
                  : offer.isAvailable !== false;

                let durationLabel = "";
                if (!isProduct) {
                  const unit = offer.durationUnit ?? "min";
                  const min = offer.durationMin ?? offer.duration ?? 0;
                  const max = offer.durationMax;
                  durationLabel =
                    offer.durationIsRange && max != null
                      ? `Entre ${min} et ${max} ${unit}`
                      : `${min} ${unit}`;
                }

                return (
                  <TouchableOpacity
                    key={offer.offerId}
                    style={styles.offerCard}
                    onPress={() =>
                      router.push(
                        `/(entrepreneur)/offers/${offer.offerId}?pageId=${page.businessPageId}`,
                      )
                    }
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.offerName}>{offer.name}</Text>
                      <Text style={styles.offerMeta}>
                        {Number(offer.price).toFixed(2)} {offer.currency} ·{" "}
                        {isProduct
                          ? available
                            ? `Stock: ${offer.stock}`
                            : "Rupture de stock"
                          : durationLabel}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.offerStatus,
                        !available && { color: COLORS.danger },
                      ]}
                    >
                      {available ? "Disponible" : "Indisponible"}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}

        {/* ONGLET COMMANDES */}
        {activeTab === "orders" && (
          <View>
            {loadingOrders ? (
              <ActivityIndicator
                color={COLORS.primary}
                style={{ marginTop: 24 }}
              />
            ) : orders.length === 0 ? (
              <Text style={styles.emptyText}>
                Aucune commande pour cette page.
              </Text>
            ) : (
              orders.map((order) => {
                const c = STATUS_COLORS[order.status];
                return (
                  <TouchableOpacity
                    key={order.orderId}
                    style={styles.offerCard}
                    onPress={() =>
                      router.push(`/(entrepreneur)/orders/${order.orderId}`)
                    }
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.offerName}>
                        #{order.orderId.slice(0, 6).toUpperCase()}
                      </Text>
                      <Text style={styles.offerMeta}>
                        {order.items.length} article(s) ·{" "}
                        {order.totalAmount.toFixed(2)} {order.currency}
                      </Text>
                    </View>
                    <View
                      style={[styles.orderBadge, { backgroundColor: c.bg }]}
                    >
                      <Text style={[styles.orderBadgeText, { color: c.text }]}>
                        {order.status.replace("_", " ")}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        )}
      </ScrollView>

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
  banner: {
    alignItems: "center",
    padding: 24,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 12 },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  pageName: { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.text },
  pageType: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    gap: 6,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, fontFamily: FONTS.medium, color: COLORS.textMuted },
  tabTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  content: { padding: 24 },
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 20 },
  sectionTitle: {
    fontSize: 18,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 16,
  },
  imageWrapper: { alignItems: "center", marginBottom: 20 },
  imageHint: { fontSize: 12, color: COLORS.textMuted, marginTop: 8 },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FEF2F2",
  },
  deleteText: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.danger },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 16,
  },
  addBtnText: { color: COLORS.surface, fontSize: 16, fontFamily: FONTS.bold },
  emptyText: {
    textAlign: "center",
    color: COLORS.textMuted,
    marginTop: 20,
    fontFamily: FONTS.regular,
  },
  offerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 14,
    marginTop: 12,
  },
  offerName: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.text },
  offerMeta: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  offerStatus: { fontSize: 12, fontFamily: FONTS.bold, color: COLORS.accent },
  orderBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  orderBadgeText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    textTransform: "capitalize",
  },
});
