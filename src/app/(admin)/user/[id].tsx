import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { logAdminAction } from "../../../services/admin.service";
import { db } from "../../../services/firebase";
import { User } from "../../../types/user";

export default function AdminUserDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user: adminUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const snap = await getDoc(doc(db, "users", id));
      if (snap.exists()) setUser({ uid: snap.id, ...snap.data() } as User);
      setLoading(false);
    };
    fetchUser();
  }, [id]);

  const toggleBlock = async () => {
    if (!user || !adminUser) return;
    setUpdating(true);
    const newStatus = user.status === "active" ? "blocked" : "active";

    try {
      await updateDoc(doc(db, "users", user.uid), {
        status: newStatus,
        updatedAt: serverTimestamp(),
        ...(newStatus === "blocked"
          ? { blockedAt: serverTimestamp() }
          : { blockedAt: null }),
      });

      // Log de l'action
      await logAdminAction(
        adminUser.uid,
        newStatus === "blocked" ? "block_user" : "unblock_user",
        "user",
        user.uid,
      );

      setUser({ ...user, status: newStatus });
      Alert.alert(
        "Succès",
        `L'utilisateur est maintenant ${newStatus === "active" ? "actif" : "bloqué"}.`,
      );
    } catch (error: any) {
      Alert.alert("Erreur", error.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !user)
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Fiche Utilisateur</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.displayName?.charAt(0) || "U"}
          </Text>
        </View>
        <Text style={styles.name}>{user.displayName}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: user.status === "active" ? "#D1FAE5" : "#FEE2E2",
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: user.status === "active" ? "#059669" : "#DC2626" },
            ]}
          >
            {user.status === "active" ? "ACTIF" : "BLOQUÉ"}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[
          styles.actionBtn,
          {
            backgroundColor:
              user.status === "active" ? COLORS.danger : COLORS.primary,
          },
        ]}
        onPress={toggleBlock}
        disabled={updating}
      >
        <Text style={styles.actionText}>
          {updating
            ? "Mise à jour..."
            : user.status === "active"
              ? "Bloquer cet utilisateur"
              : "Débloquer cet utilisateur"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    paddingTop: 60,
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  backBtn: { marginRight: 16, padding: 8 },
  backIcon: { fontSize: 24, color: COLORS.text },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },

  card: {
    backgroundColor: COLORS.surface,
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 24,
    elevation: 3,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 32, color: COLORS.surface, fontWeight: "700" },
  name: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  email: { fontSize: 14, color: COLORS.textMuted, marginBottom: 12 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: "800" },

  actionBtn: { padding: 16, borderRadius: 12, alignItems: "center" },
  actionText: { color: COLORS.surface, fontSize: 16, fontWeight: "700" },
});
