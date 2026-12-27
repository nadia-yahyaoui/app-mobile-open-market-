import { useLocalSearchParams, useRouter } from "expo-router";
import {
    deleteDoc,
    doc,
    getDoc,
    serverTimestamp,
    updateDoc,
} from "firebase/firestore";
import {
    ArrowLeft,
    Info,
    Package,
    Plus,
    ShoppingBag,
    Trash2,
} from "lucide-react-native";
import { useEffect, useState } from "react";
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
import { Button } from "../../../../components/ui/button";
import { Input } from "../../../../components/ui/input";
import { COLORS, FONTS } from "../../../../constants/theme";
import { useAuth } from "../../../../hooks/use-auth";
import { db } from "../../../../services/firebase";
import { BusinessPage } from "../../../../types/business-page";

export default function EditBusinessPageScreen() {
  const { businessPageId } = useLocalSearchParams<{ businessPageId: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [page, setPage] = useState<BusinessPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"infos" | "catalog" | "orders">(
    "infos",
  );

  // État pour le formulaire d'édition
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [logoURL, setLogoURL] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPage = async () => {
      if (!businessPageId) return;
      const docRef = doc(db, "businessPages", businessPageId);
      const snap = await getDoc(docRef);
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
    Alert.alert(
      "Supprimer la page ?",
      "Attention : toutes les offres et commandes liées à cette page seront également supprimées. Cette action est irréversible.",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            if (!page) return;
            await deleteDoc(doc(db, "businessPages", page.businessPageId));
            router.replace("/(entrepreneur)/business-pages");
          },
        },
      ],
    );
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

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gérer la page</Text>
      </View>

      {/* Bannière de la page */}
      <View style={styles.banner}>
        {page.logoURL ? (
          <Image source={{ uri: page.logoURL }} style={styles.logo} />
        ) : (
          <View style={styles.logoPlaceholder}>
            <Text style={{ fontSize: 40 }}>
              {page.type === "product_seller" ? "📦" : "🛠️"}
            </Text>
          </View>
        )}
        <Text style={styles.pageName}>{page.businessName}</Text>
        <Text style={styles.pageType}>
          {page.type === "product_seller"
            ? "Vendeur de produits"
            : "Prestataire de services"}
        </Text>
      </View>

      {/* Onglets */}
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
        {/* Onglet Infos */}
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
              <Text style={styles.deleteText}>Supprimer cette page</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Onglet Catalogue */}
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
              <Text style={styles.addBtnText}>Ajouter une offre</Text>
            </TouchableOpacity>
            {/* Ici, tu ajouteras plus tard la liste des offres filtrées par page */}
            <Text
              style={{
                textAlign: "center",
                color: COLORS.textMuted,
                marginTop: 20,
              }}
            >
              Les offres de cette page s'afficheront ici.
            </Text>
          </View>
        )}

        {/* Onglet Commandes */}
        {activeTab === "orders" && (
          <View>
            <Text
              style={{
                textAlign: "center",
                color: COLORS.textMuted,
                marginTop: 20,
              }}
            >
              Les commandes de cette page s'afficheront ici.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
  },
  backBtn: { padding: 4, marginRight: 16 },
  headerTitle: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },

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
});
