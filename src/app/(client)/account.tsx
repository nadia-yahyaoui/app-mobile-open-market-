import { useRouter } from "expo-router";
import {
  ArrowLeft,
  ChevronRight,
  Heart,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  Trash2,
  User as UserIcon,
} from "lucide-react-native";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { BottomNav } from "../../components/common/BottomNav";
import { ConfirmModal } from "../../components/ui/confirm-modal";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { logoutUser } from "../../services/auth.service";
import { updateUser } from "../../services/users.service";

export default function AccountScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [editMode, setEditMode] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.address?.city || "");
  const [street, setStreet] = useState(user?.address?.street || "");
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/home");
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateUser(user.uid, {
        displayName: displayName.trim(),
        phone: phone.trim(),
        address: {
          city: city.trim(),
          street: street.trim(),
          zipCode: user.address?.zipCode || "",
          country: user.address?.country || "Tunisie",
        },
      });
      setEditMode(false);
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteAccount = async () => {
    if (!user) return;
    setDeleting(true);
    try {
      await logoutUser();
      router.replace("/(auth)/login");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={goBack}>
          <ArrowLeft size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mon compte</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.displayName?.charAt(0)?.toUpperCase() || "C"}
            </Text>
          </View>
          <Text style={styles.name}>{user?.displayName || "Client"}</Text>
          <Text style={styles.email}>{user?.email}</Text>

          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => setEditMode((v) => !v)}
          >
            <Text style={styles.editBtnText}>
              {editMode ? "Annuler" : "Modifier mes informations"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>

          <Field
            icon={<UserIcon size={16} color={COLORS.textMuted} />}
            label="Nom complet"
            value={displayName}
            onChangeText={setDisplayName}
            editable={editMode}
            placeholder="Votre nom"
          />

          <Field
            icon={<Phone size={16} color={COLORS.textMuted} />}
            label="Téléphone"
            value={phone}
            onChangeText={setPhone}
            editable={editMode}
            placeholder="+216 ..."
            keyboardType="phone-pad"
          />

          <Field
            icon={<MapPin size={16} color={COLORS.textMuted} />}
            label="Ville"
            value={city}
            onChangeText={setCity}
            editable={editMode}
            placeholder="Tunis"
          />

          <Field
            icon={<MapPin size={16} color={COLORS.textMuted} />}
            label="Adresse"
            value={street}
            onChangeText={setStreet}
            editable={editMode}
            placeholder="Rue, numéro..."
          />

          <Field
            icon={<Mail size={16} color={COLORS.textMuted} />}
            label="Email"
            value={user?.email || ""}
            editable={false}
            placeholder=""
          />

          {editMode && (
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Save size={16} color="#fff" />
                  <Text style={styles.saveBtnText}>Enregistrer</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Mes activités</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/(client)/favorites")}
          >
            <Heart size={18} color={COLORS.primary} />
            <Text style={styles.menuText}>Mes Favoris</Text>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push("/(client)/orders")}
          >
            <Text style={{ fontSize: 18 }}>📦</Text>
            <Text style={styles.menuText}>Mes Commandes</Text>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <LogOut size={18} color={COLORS.danger} />
            <Text style={[styles.menuText, { color: COLORS.danger }]}>
              Se déconnecter
            </Text>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => setDeleteOpen(true)}
          >
            <Trash2 size={18} color={COLORS.danger} />
            <Text style={[styles.menuText, { color: COLORS.danger }]}>
              Supprimer mon compte
            </Text>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      <BottomNav />

      <ConfirmModal
        visible={deleteOpen}
        title="Supprimer mon compte"
        message="Cette action est irréversible."
        confirmText="Supprimer"
        cancelText="Annuler"
        destructive
        loading={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={confirmDeleteAccount}
      />
    </View>
  );
}

function Field({
  icon,
  label,
  value,
  onChangeText,
  editable = true,
  placeholder,
  keyboardType,
}: any) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputBox, !editable && { opacity: 0.7 }]}>
        {icon}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          keyboardType={keyboardType}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },

  profileCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 24,
    marginTop: 20,
    padding: 24,
    borderRadius: 24,
    alignItems: "center",
    elevation: 3,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 34, fontFamily: FONTS.bold, color: "#fff" },
  name: { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.text },
  email: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  editBtn: {
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  editBtnText: {
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    color: COLORS.primary,
  },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 24,
    marginTop: 16,
    padding: 20,
    borderRadius: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 14,
  },
  field: { marginBottom: 12 },
  fieldLabel: {
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },
  saveBtn: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
  },
  saveBtnText: { color: "#fff", fontSize: 14, fontFamily: FONTS.semiBold },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
});
