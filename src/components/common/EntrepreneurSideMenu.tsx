import { useRouter } from "expo-router";
import {
    FileText,
    LayoutDashboard,
    LogOut,
    ShoppingBag,
    Store,
    User,
    X,
} from "lucide-react-native";
import {
    Image,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { logoutUser } from "../../services/auth.service";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function EntrepreneurSideMenuModal({ visible, onClose }: Props) {
  const router = useRouter();
  const { user } = useAuth();

  const navigate = (path: string) => {
    onClose();
    setTimeout(() => router.push(path as any), 300);
  };

  const handleLogout = async () => {
    onClose();
    setTimeout(async () => {
      await logoutUser();
      router.replace("/(auth)/login");
    }, 300);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.menuContainer}>
          {/* Header Profil */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <X size={24} color={COLORS.text} />
            </TouchableOpacity>
            <View style={styles.avatar}>
              {user?.photoURL ? (
                <Image
                  source={{ uri: user.photoURL }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={styles.avatarText}>
                  {user?.displayName?.charAt(0) || "P"}
                </Text>
              )}
            </View>
            <Text style={styles.name}>
              {user?.displayName || "Entrepreneur"}
            </Text>
            <Text style={styles.role}>Espace Entrepreneur</Text>
          </View>

          {/* Liens */}
          <View style={styles.links}>
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(entrepreneur)/dashboard")}
            >
              <LayoutDashboard size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Dashboard</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(entrepreneur)/profiles")}
            >
              <Store size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Mes Pages</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(entrepreneur)/offers")}
            >
              <ShoppingBag size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Mes Offres</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(entrepreneur)/orders")}
            >
              <FileText size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Commandes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(entrepreneur)/account")}
            >
              <User size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Mon Compte</Text>
            </TouchableOpacity>
          </View>

          {/* Déconnexion */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <LogOut size={22} color={COLORS.danger} />
            <Text style={styles.logoutText}>Déconnexion</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-start",
  },
  menuContainer: {
    width: "80%",
    height: "100%",
    backgroundColor: COLORS.surface,
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  closeBtn: { alignSelf: "flex-end", marginBottom: 20 },
  header: { alignItems: "flex-start", marginBottom: 30 },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarText: { fontSize: 28, color: COLORS.surface, fontFamily: FONTS.bold },
  name: { fontSize: 20, fontFamily: FONTS.bold, color: COLORS.text },
  role: {
    fontSize: 13,
    fontFamily: FONTS.medium,
    color: COLORS.secondary,
    marginTop: 2,
  },
  links: { gap: 8 },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    gap: 16,
  },
  linkText: { fontSize: 16, fontFamily: FONTS.medium, color: COLORS.text },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    gap: 16,
    marginTop: "auto",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: FONTS.semiBold,
    color: COLORS.danger,
  },
});
