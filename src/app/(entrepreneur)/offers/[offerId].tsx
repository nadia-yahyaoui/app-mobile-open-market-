import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Trash2 } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { ImagePicker } from "../../../components/business-page/image-picker";
import { EntrepreneurHeader } from "../../../components/common/EntrepreneurHeader";
import { Button } from "../../../components/ui/button";
import { ConfirmModal } from "../../../components/ui/confirm-modal";
import { Input } from "../../../components/ui/input";

import { CATEGORIES } from "../../../constants/categories";
import { COLORS, FONTS } from "../../../constants/theme";

import { useConfirm } from "../../../hooks/use-confirm";

import { db } from "../../../services/firebase";
import { deleteOffer, getOffer } from "../../../services/offers.service";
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

export default function EditOfferScreen() {
  const router = useRouter();
  const { offerId, pageId } = useLocalSearchParams<{
    offerId: string;
    pageId: string;
  }>();

  const [page, setPage] = useState<BusinessPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState<number | null>(null);
  const [stock, setStock] = useState<number | null>(null);
  const [imageURL, setImageURL] = useState("");
  const [isAvailable, setIsAvailable] = useState(true);

  const [durationUnit, setDurationUnit] = useState<DurationUnit>("min");
  const [isRange, setIsRange] = useState(false);
  const [durationMin, setDurationMin] = useState<number | null>(null);
  const [durationMax, setDurationMax] = useState<number | null>(null);

  const {
    config: confirmConfig,
    busy,
    ask,
    close,
    handleConfirm,
  } = useConfirm();

  useEffect(() => {
    const load = async () => {
      if (!pageId || !offerId) {
        setLoading(false);
        return;
      }
      const [pageSnap, offerData] = await Promise.all([
        getDoc(doc(db, "businessPages", pageId)),
        getOffer(pageId, offerId),
      ]);
      if (pageSnap.exists()) {
        setPage({
          businessPageId: pageSnap.id,
          ...pageSnap.data(),
        } as BusinessPage);
      }
      if (offerData) {
        const o: any = offerData;
        setName(o.name);
        setDescription(o.description);
        setCategory(o.category ?? "");
        setPrice(o.price ?? null);
        setStock(o.stock ?? null);
        setImageURL(o.images?.[0] ?? "");
        setIsAvailable(o.isAvailable !== false);

        if (o.offerType === "service") {
          setDurationUnit((o.durationUnit as DurationUnit) ?? "min");
          setIsRange(!!o.durationIsRange);
          setDurationMin(o.durationMin ?? null);
          setDurationMax(o.durationMax ?? null);
        }
      }
      setLoading(false);
    };
    load();
  }, [pageId, offerId]);

  const isProduct = page?.type === "product_seller";

  const categories = useMemo(
    () => (isProduct ? CATEGORIES.product : CATEGORIES.service),
    [isProduct],
  );

  const handleUpdate = async () => {
    if (!pageId || !offerId || !page) return;
    if (!name || !description || !category || price == null) {
      return Alert.alert(
        "Incomplet",
        "Nom, description, catégorie et prix sont requis.",
      );
    }
    if (isProduct && stock == null) {
      return Alert.alert("Incomplet", "Indiquez le stock.");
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

    setSaving(true);
    try {
      const payload: any = {
        name,
        description,
        category,
        price,
        images: imageURL ? [imageURL] : [],
        updatedAt: serverTimestamp(),
      };

      if (isProduct) {
        payload.stock = stock;
        // isAvailable non écrit pour produit
      } else {
        payload.duration = durationMin! * UNIT_TO_MINUTES[durationUnit];
        payload.durationUnit = durationUnit;
        payload.durationMin = durationMin;
        payload.durationMax = isRange ? durationMax : null;
        payload.durationIsRange = isRange;
        payload.isAvailable = isAvailable;
      }

      await updateDoc(
        doc(db, "businessPages", pageId, "offers", offerId),
        payload,
      );
      Alert.alert("Succès", "Offre mise à jour !");
      router.back();
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!pageId || !offerId) return;
    ask({
      title: "Supprimer l'offre ?",
      message:
        "Cette action est irréversible. L'offre sera supprimée immédiatement.",
      confirmText: "Supprimer",
      destructive: true,
      onConfirm: async () => {
        try {
          await deleteOffer(pageId, offerId);
          router.replace(`/(entrepreneur)/business-pages/${pageId}/edit`);
        } catch (e: any) {
          Alert.alert("Erreur", e.message);
        }
      },
    });
  };

  if (loading) {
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
          title="Modifier l'offre"
          showBack
          onBack={() => router.back()}
        />
        <Text style={styles.errorText}>Offre introuvable.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <EntrepreneurHeader
        title={isProduct ? "Modifier le produit" : "Modifier le service"}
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
            <Text style={styles.typeBannerSub}>Page : {page.businessName}</Text>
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

          <Input label="Nom *" value={name} onChangeText={setName} />
          <Input
            label="Description *"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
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

          {/* Disponibilité : SERVICE uniquement ; PRODUIT → calculée depuis stock */}
          {!isProduct ? (
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() => setIsAvailable((v) => !v)}
            >
              <Text style={styles.toggleLabel}>
                {isAvailable ? "✅ Disponible" : "❌ Indisponible"}
              </Text>
              <Text style={styles.toggleHint}>Toucher pour basculer</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>
                {stock != null && stock > 0
                  ? `✅ Disponible (stock: ${stock})`
                  : "❌ Rupture de stock"}
              </Text>
              <Text style={styles.toggleHint}>
                La disponibilité dépend du stock
              </Text>
            </View>
          )}
        </View>

        <Button
          title={saving ? "Enregistrement..." : "Enregistrer"}
          onPress={handleUpdate}
          loading={saving}
          style={{ marginTop: 16 }}
        />

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Trash2 size={20} color={COLORS.danger} />
          <Text style={styles.deleteText}>Supprimer l'offre</Text>
        </TouchableOpacity>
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
  toggleRow: {
    marginTop: 16,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
  },
  toggleLabel: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.text },
  toggleHint: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#FEF2F2",
  },
  deleteText: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.danger },
});
