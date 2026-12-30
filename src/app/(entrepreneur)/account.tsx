import { useRouter } from "expo-router";
import {
  AlertTriangle,
  LogOut,
  Mail,
  MapPin,
  Phone,
} from "lucide-react-native";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { EntrepreneurHeader } from "../../components/common/EntrepreneurHeader";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { logoutUser } from "../../services/auth.service";

export default function EntrepreneurAccountScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/(auth)/login");
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "⚠️ Suppression définitive",
      "Cette action supprimera votre compte AINSI QUE toutes vos Business Pages et données associées. Cette action est irréversible. Voulez-vous vraiment continuer ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => Alert.alert("Info", "Fonctionnalité à implémenter."),
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <EntrepreneurHeader title="Mon compte" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.displayName?.charAt(0) || "E"}
            </Text>
          </View>
          <Text style={styles.name}>{user?.displayName}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>
          <View style={styles.infoRow}>
            <Mail size={18} color={COLORS.textMuted} />
            <Text style={styles.infoText}>{user?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Phone size={18} color={COLORS.textMuted} />
            <Text style={styles.infoText}>
              {user?.phone || "Non renseigné"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <MapPin size={18} color={COLORS.textMuted} />
            <Text style={styles.infoText}>
              {user?.address?.city || "Non renseigné"}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <LogOut size={20} color={COLORS.text} />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, styles.dangerCard]}>
          <View style={styles.dangerHeader}>
            <AlertTriangle size={20} color={COLORS.danger} />
            <Text style={styles.dangerTitle}>Zone de danger</Text>
          </View>
          <Text style={styles.dangerDesc}>
            La suppression de votre compte entraînera la perte de toutes vos
            Business Pages, commandes et données.
          </Text>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={handleDeleteAccount}
          >
            <Text style={styles.deleteText}>Supprimer mon compte</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: {
    padding: 24,
    paddingBottom: 40,
  },
  header: { alignItems: "center", marginBottom: 30 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 32, color: COLORS.surface, fontFamily: FONTS.bold },
  name: { fontSize: 22, fontFamily: FONTS.bold, color: COLORS.text },

  card: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  infoText: { fontSize: 15, fontFamily: FONTS.regular, color: COLORS.text },

  logoutBtn: { flexDirection: "row", alignItems: "center", gap: 12 },
  logoutText: { fontSize: 16, fontFamily: FONTS.medium, color: COLORS.text },

  dangerCard: {
    borderWidth: 1,
    borderColor: "#FEE2E2",
    backgroundColor: "#FEF2F2",
  },
  dangerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  dangerTitle: { fontSize: 16, fontFamily: FONTS.bold, color: COLORS.danger },
  dangerDesc: {
    fontSize: 13,
    fontFamily: FONTS.regular,
    color: "#991B1B",
    marginBottom: 16,
    lineHeight: 18,
  },
  deleteBtn: {
    backgroundColor: COLORS.danger,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteText: { fontSize: 15, fontFamily: FONTS.bold, color: COLORS.surface },
});
