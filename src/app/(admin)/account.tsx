import { useRouter } from "expo-router";
import { signOut } from "firebase/auth";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { auth } from "../../services/firebase";

export default function AdminAccountScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace("/(auth)/login");
    } catch (e: any) {
      Alert.alert("Erreur", e.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mon compte</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0) || "A"}
          </Text>
        </View>
        <Text style={styles.name}>{user?.displayName || "Admin"}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>ADMINISTRATEUR</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Se déconnecter</Text>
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
    paddingBottom: 90,
  },
  header: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: "800", color: COLORS.text },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    elevation: 3,
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.danger,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 32, color: COLORS.surface, fontWeight: "700" },
  name: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  email: { fontSize: 14, color: COLORS.textMuted, marginBottom: 12 },
  roleBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  roleBadgeText: { fontSize: 12, fontWeight: "800", color: "#DC2626" },
  logoutBtn: {
    backgroundColor: COLORS.danger,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  logoutText: { color: COLORS.surface, fontSize: 16, fontWeight: "700" },
});
