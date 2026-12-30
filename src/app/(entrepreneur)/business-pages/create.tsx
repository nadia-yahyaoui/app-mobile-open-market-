import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ImagePicker } from "../../../components/business-page/image-picker";
import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { COLORS, FONTS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { createBusinessPage } from "../../../services/business-pages.service";
import { BusinessPageType } from "../../../types/business-page";

export default function CreateBusinessPageScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<BusinessPageType>("product_seller");
  const [logoURL, setLogoURL] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!user) return;
    if (!businessName || !description || !city || !phone) {
      return Alert.alert(
        "Incomplet",
        "Merci de remplir tous les champs obligatoires.",
      );
    }

    setLoading(true);
    try {
      await createBusinessPage({
        ownerUserId: user.uid,
        type,
        businessName,
        description,
        city,
        phone,
        email: user.email || "",
        logoURL,
        categories: [],
        isVerified: false,
        rating: 0,
        reviewCount: 0,
        orderCount: 0,
        status: "active",
        isDefault: false,
        invoiceSequence: 0,
      } as any);

      Alert.alert("Succès 🎉", "Votre Business Page est en ligne !");
      router.replace("/(entrepreneur)/business-pages");
    } catch (e: any) {
      Alert.alert("Erreur", e.message ?? "Impossible de créer la page");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.screen}>
      <EntrepreneurHeader
        title="Créer une Business Page"
        showBack
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.typeContainer}>
          <Pressable
            style={[
              styles.typeCard,
              type === "product_seller" && styles.typeCardActive,
            ]}
            onPress={() => setType("product_seller")}
          >
            <Text style={styles.typeIcon}>📦</Text>
            <Text
              style={[
                styles.typeText,
                type === "product_seller" && styles.typeTextActive,
              ]}
            >
              Vendeur
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.typeCard,
              type === "service_provider" && styles.typeCardActive,
            ]}
            onPress={() => setType("service_provider")}
          >
            <Text style={styles.typeIcon}>🛠️</Text>
            <Text
              style={[
                styles.typeText,
                type === "service_provider" && styles.typeTextActive,
              ]}
            >
              Prestataire
            </Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <View style={styles.imageWrapper}>
            <ImagePicker
              currentImage={logoURL}
              onImageUploaded={(url: string) => setLogoURL(url)}
            />
            <Text style={styles.imageHint}>Ajoutez un logo attractif</Text>
          </View>
          <Input
            label="Nom de la page *"
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Ex: Les Délices de Sarah"
          />
          <Input
            label="Description *"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholder="Décrivez votre activité..."
          />
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Input
                label="Ville *"
                value={city}
                onChangeText={setCity}
                placeholder="Ex: Tunis"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Input
                label="Téléphone *"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="98..."
              />
            </View>
          </View>
        </View>

        <Button
          title={loading ? "Création..." : "Créer ma page ✨"}
          onPress={onSubmit}
          loading={loading}
          variant="secondary"
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, paddingBottom: 40 },
  typeContainer: { flexDirection: "row", gap: 16, marginBottom: 24 },
  typeCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  typeCardActive: { borderColor: COLORS.primary, backgroundColor: "#EEF2FF" },
  typeIcon: { fontSize: 32, marginBottom: 8 },
  typeText: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.textMuted },
  typeTextActive: { color: COLORS.primary },
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 20 },
  imageWrapper: { alignItems: "center", marginBottom: 20 },
  imageHint: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
});
