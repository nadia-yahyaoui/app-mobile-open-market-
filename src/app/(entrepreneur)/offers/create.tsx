import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ImagePicker } from "../../../components/business-page/image-picker";
import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { CATEGORIES } from "../../../constants/categories";
import { COLORS, FONTS } from "../../../constants/theme";
import { db } from "../../../services/firebase";
import { createOffer } from "../../../services/offers.service";
import { BusinessPage } from "../../../types/business-page";

type DurationUnit = "min" | "hour" | "day" | "month";

const UNIT_TO_MINUTES: Record<DurationUnit, number> = {
  min: 1,
  hour: 60,
  day: 60 * 24,
  month: 60 * 24 * 30,
};

const DURATION_UNITS: { id: DurationUnit; label: string }[] = [
  { id: "min", label: "min" },
  { id: "hour", label: "heure" },
  { id: "day", label: "jour" },
  { id: "month", label: "mois" },
];

function NumericInput({
  label,
  value,
  onChange,
  placeholder,
  allowDecimal = false,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  allowDecimal?: boolean;
}) {
  const [text, setText] = useState(value != null ? String(value) : "");

  useEffect(() => {
    if (value == null && text !== "") setText("");
    else if (value != null && parseFloat(text.replace(",", ".")) !== value) {
      setText(String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleChange = (raw: string) => {
    let cleaned = raw.replace(/[^0-9.,]/g, "");
    if (!allowDecimal) {
      cleaned = cleaned.replace(/[.,]/g, "");
    } else {
      const firstSep = cleaned.search(/[.,]/);
      if (firstSep !== -1) {
        cleaned =
          cleaned.slice(0, firstSep + 1) +
          cleaned.slice(firstSep + 1).replace(/[.,]/g, "");
      }
    }
    setText(cleaned);
    if (cleaned === "") return onChange(null);
    const num = parseFloat(cleaned.replace(",", "."));
    onChange(isNaN(num) ? null : num);
  };

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={text}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        keyboardType={allowDecimal ? "decimal-pad" : "number-pad"}
        style={styles.numericInput}
      />
    </View>
  );
}

export default function CreateOfferScreen() {
  const router = useRouter();
  const { pageId } = useLocalSearchParams<{ pageId: string }>();

  const [page, setPage] = useState<BusinessPage | null>(null);
  const [loadingPage, setLoadingPage] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [stock, setStock] = useState<number | null>(null);
  const [imageURL, setImageURL] = useState("");
  const [loading, setLoading] = useState(false);

  const [durationUnit, setDurationUnit] = useState<DurationUnit>("min");
  const [isRange, setIsRange] = useState(false);
  const [durationMin, setDurationMin] = useState<number | null>(null);
  const [durationMax, setDurationMax] = useState<number | null>(null);

  useEffect(() => {
    if (!pageId) {
      setLoadingPage(false);
      return;
    }
    getDoc(doc(db, "businessPages", pageId))
      .then((snap) => {
        if (snap.exists()) {
          setPage({ businessPageId: snap.id, ...snap.data() } as BusinessPage);
        }
      })
      .finally(() => setLoadingPage(false));
  }, [pageId]);

  const offerType = page?.type === "service_provider" ? "service" : "product";
  const isProduct = offerType === "product";

  const categories = useMemo(
    () => (isProduct ? CATEGORIES.product : CATEGORIES.service),
    [isProduct],
  );

  const onSubmit = async () => {
    if (!pageId || !page) return;

    if (!name || !description || !category || price == null) {
      return Alert.alert(
        "Incomplet",
        "Nom, description, catégorie et prix sont requis.",
      );
    }
    if (price < 0) {
      return Alert.alert("Prix invalide", "Le prix doit être positif.");
    }
    if (isProduct && stock == null) {
      return Alert.alert("Incomplet", "Indiquez le stock initial.");
    }
    if (!isProduct) {
      if (durationMin == null || durationMin <= 0) {
        return Alert.alert("Incomplet", "Indiquez la durée estimée.");
      }
      if (isRange && (durationMax == null || durationMax <= durationMin)) {
        return Alert.alert(
          "Durée invalide",
          "La durée max doit être supérieure à la durée min.",
        );
      }
    }

    setLoading(true);
    try {
      const payload: any = {
        offerType,
        name,
        description,
        category,
        price,
        currency: "TND",
        images: imageURL ? [imageURL] : [],
      };

      if (isProduct) {
        payload.stock = stock;
        // Pas de isAvailable pour un produit : calculé depuis stock
      } else {
        payload.duration = durationMin! * UNIT_TO_MINUTES[durationUnit];
        payload.durationUnit = durationUnit;
        payload.durationMin = durationMin;
        payload.durationMax = isRange ? durationMax : null;
        payload.durationIsRange = isRange;
        payload.isAvailable = true; // service disponible par défaut
      }

      await createOffer(pageId, payload);

      Alert.alert(
        "Succès",
        isProduct ? "Produit ajouté !" : "Service ajouté !",
        [
          {
            text: "OK",
            onPress: () =>
              router.replace(`/(entrepreneur)/business-pages/${pageId}/edit`),
          },
        ],
      );
    } catch (e: any) {
      Alert.alert("Erreur", e.message ?? "Impossible de créer l'offre");
    } finally {
      setLoading(false);
    }
  };

  if (loadingPage) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  if (!page) {
    return (
      <View style={styles.screen}>
        <EntrepreneurHeader
          title="Nouvelle offre"
          showBack
          onBack={() => router.back()}
        />
        <Text style={styles.errorText}>Business Page introuvable.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <EntrepreneurHeader
        title={isProduct ? "Nouveau produit" : "Nouveau service"}
        showBack
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.typeBanner}>
          <Text style={styles.typeBannerEmoji}>{isProduct ? "📦" : "🛠️"}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.typeBannerTitle}>
              {isProduct ? "Produit" : "Service"}
            </Text>
            <Text style={styles.typeBannerSub}>
              Page : {page.businessName} ·{" "}
              {isProduct ? "Vendeur de produits" : "Prestataire de services"}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.imageWrapper}>
            <ImagePicker
              currentImage={imageURL}
              onImageUploaded={(url: string) => setImageURL(url)}
            />
            <Text style={styles.hint}>
              {isProduct ? "Photo du produit" : "Visuel du service"}
            </Text>
          </View>

          <Input
            label={isProduct ? "Nom du produit *" : "Nom du service *"}
            value={name}
            onChangeText={setName}
            placeholder={
              isProduct ? "Ex: Tarte aux fraises" : "Ex: Coupe homme"
            }
          />
          <Input
            label="Description *"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            placeholder={
              isProduct
                ? "Ingrédients, taille, poids..."
                : "Ce qui est inclus, prérequis..."
            }
          />

          <Text style={styles.fieldLabel}>Catégorie *</Text>
          <View style={styles.chipsRow}>
            {categories.map((cat) => {
              const active = category === cat.id;
              const Icon = cat.icon;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategory(cat.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? cat.color : COLORS.background,
                    },
                    active && { borderColor: cat.iconColor },
                  ]}
                >
                  <Icon
                    size={16}
                    color={active ? cat.iconColor : COLORS.textMuted}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      active && {
                        color: cat.iconColor,
                        fontFamily: FONTS.bold,
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <NumericInput
            label="Prix (TND) *"
            value={price}
            onChange={setPrice}
            placeholder="Ex: 12.50"
            allowDecimal
          />

          {isProduct && (
            <NumericInput
              label="Stock *"
              value={stock}
              onChange={setStock}
              placeholder="Ex: 20"
            />
          )}

          {!isProduct && (
            <View style={styles.durationBlock}>
              <Text style={styles.fieldLabel}>Durée estimée *</Text>

              <View style={styles.unitRow}>
                {DURATION_UNITS.map((u) => {
                  const active = durationUnit === u.id;
                  return (
                    <Pressable
                      key={u.id}
                      onPress={() => setDurationUnit(u.id)}
                      style={[styles.unitChip, active && styles.unitChipActive]}
                    >
                      <Text
                        style={[
                          styles.unitChipText,
                          active && styles.unitChipTextActive,
                        ]}
                      >
                        {u.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.rangeToggleRow}>
                <Pressable
                  style={[
                    styles.rangeToggle,
                    !isRange && styles.rangeToggleActive,
                  ]}
                  onPress={() => setIsRange(false)}
                >
                  <Text
                    style={[
                      styles.rangeToggleText,
                      !isRange && styles.rangeToggleTextActive,
                    ]}
                  >
                    Fixe
                  </Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.rangeToggle,
                    isRange && styles.rangeToggleActive,
                  ]}
                  onPress={() => setIsRange(true)}
                >
                  <Text
                    style={[
                      styles.rangeToggleText,
                      isRange && styles.rangeToggleTextActive,
                    ]}
                  >
                    Entre … et …
                  </Text>
                </Pressable>
              </View>

              {!isRange ? (
                <NumericInput
                  label={`Durée (${durationUnit}) *`}
                  value={durationMin}
                  onChange={setDurationMin}
                  placeholder="Ex: 45"
                />
              ) : (
                <View style={styles.rangeInputs}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <NumericInput
                      label={`Min (${durationUnit})`}
                      value={durationMin}
                      onChange={setDurationMin}
                      placeholder="Ex: 30"
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 8 }}>
                    <NumericInput
                      label={`Max (${durationUnit})`}
                      value={durationMax}
                      onChange={setDurationMax}
                      placeholder="Ex: 60"
                    />
                  </View>
                </View>
              )}
            </View>
          )}
        </View>

        <Button
          title={
            loading
              ? "Enregistrement..."
              : isProduct
                ? "Ajouter le produit"
                : "Ajouter le service"
          }
          onPress={onSubmit}
          loading={loading}
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: 24, paddingBottom: 40 },
  errorText: {
    textAlign: "center",
    marginTop: 40,
    color: COLORS.textMuted,
    fontFamily: FONTS.regular,
  },
  typeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#EEF2FF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  typeBannerEmoji: { fontSize: 28 },
  typeBannerTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.primary,
  },
  typeBannerSub: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  card: { backgroundColor: COLORS.surface, padding: 20, borderRadius: 20 },
  imageWrapper: { alignItems: "center", marginBottom: 16 },
  hint: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: 8,
    marginTop: 4,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    marginBottom: 8,
  },
  numericInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: FONTS.regular,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  chipText: { fontSize: 13, fontFamily: FONTS.medium, color: COLORS.textMuted },
  durationBlock: { marginTop: 8 },
  unitRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  unitChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  unitChipActive: { backgroundColor: "#EEF2FF", borderColor: COLORS.primary },
  unitChipText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  unitChipTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  rangeToggleRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  rangeToggle: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.background,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  rangeToggleActive: {
    backgroundColor: "#EEF2FF",
    borderColor: COLORS.primary,
  },
  rangeToggleText: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  rangeToggleTextActive: { color: COLORS.primary, fontFamily: FONTS.bold },
  rangeInputs: { flexDirection: "row", justifyContent: "space-between" },
});
