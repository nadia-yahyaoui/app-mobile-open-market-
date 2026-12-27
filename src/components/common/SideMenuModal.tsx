import { useRouter } from "expo-router";
import {
    Heart,
    Home,
    LogOut,
    Settings,
    ShoppingBag,
    Store,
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

export function SideMenuModal({ visible, onClose }: Props) {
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
                  {user?.displayName?.charAt(0) || "U"}
                </Text>
              )}
            </View>
            <Text style={styles.name}>{user?.displayName || "Visiteur"}</Text>
            <Text style={styles.email}>{user?.email || "Non connecté"}</Text>
          </View>

          {/* Menu */}
          <View style={styles.links}>
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(visitor)/home")}
            >
              <Home size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Accueil</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => navigate("/(visitor)/catalog")}
            >
              <ShoppingBag size={22} color={COLORS.text} />
              <Text style={styles.linkText}>Catalogue</Text>
            </TouchableOpacity>

            {user?.role === "client" && (
              <>
                <TouchableOpacity
                  style={styles.linkItem}
                  onPress={() => navigate("/(client)/favorites")}
                >
                  <Heart size={22} color={COLORS.text} />
                  <Text style={styles.linkText}>Mes Favoris</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.linkItem}
                  onPress={() => navigate("/(client)/orders")}
                >
                  <ShoppingBag size={22} color={COLORS.text} />
                  <Text style={styles.linkText}>Mes Commandes</Text>
                </TouchableOpacity>
              </>
            )}

            {user?.role === "entrepreneur" && (
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => navigate("/(entrepreneur)/dashboard")}
              >
                <Store size={22} color={COLORS.text} />
                <Text style={styles.linkText}>Mon Dashboard</Text>
              </TouchableOpacity>
            )}

            {user?.role === "admin" && (
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => navigate("/(admin)/dashboard")}
              >
                <Settings size={22} color={COLORS.text} />
                <Text style={styles.linkText}>Administration</Text>
              </TouchableOpacity>
            )}

            {!user && (
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => navigate("/(auth)/login")}
              >
                <LogOut size={22} color={COLORS.primary} />
                <Text style={[styles.linkText, { color: COLORS.primary }]}>
                  Connexion / S'inscrire
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Déconnexion */}
          {user && (
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <LogOut size={22} color={COLORS.danger} />
              <Text style={styles.logoutText}>Déconnexion</Text>
            </TouchableOpacity>
          )}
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
  email: {
    fontSize: 14,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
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
