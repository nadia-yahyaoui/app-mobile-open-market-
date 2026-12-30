import { useRouter } from "expo-router";
import { LayoutDashboard, LogOut, Store, User, X } from "lucide-react-native";
import { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { COLORS, FONTS } from "../../constants/theme";
import { useEntrepreneurMenu } from "../../context/entrepreneur-menu-context";
import { useAuth } from "../../hooks/use-auth";
import { logoutUser } from "../../services/auth.service";

// Largeur : 80% de l'écran, plafonnée à 360px (évite le 100% sur desktop)
const MENU_WIDTH = Math.min(Dimensions.get("window").width * 0.8, 360);

export function EntrepreneurSideMenuModal() {
  const { isOpen, closeMenu } = useEntrepreneurMenu();
  const router = useRouter();
  const { user } = useAuth();
  const translateX = useRef(new Animated.Value(-MENU_WIDTH)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: isOpen ? 0 : -MENU_WIDTH,
      duration: isOpen ? 300 : 250,
      useNativeDriver: true,
    }).start();
  }, [isOpen]);

  const closeWithAnimation = (callback?: () => void) => {
    Animated.timing(translateX, {
      toValue: -MENU_WIDTH,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      closeMenu();
      callback?.();
    });
  };

  const navigate = (path: string) => {
    closeWithAnimation(() => {
      setTimeout(() => router.push(path as any), 100);
    });
  };

  const handleLogout = async () => {
    closeWithAnimation(async () => {
      await logoutUser();
      router.replace("/(auth)/login");
    });
  };

  return (
    <Modal
      visible={isOpen}
      animationType="none"
      transparent
      onRequestClose={() => closeWithAnimation()}
    >
      <View style={styles.overlay}>
        {/* Backdrop : clic pour fermer */}
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={() => closeWithAnimation()}
        />

        {/* Drawer : largeur contrôlée, aligné à gauche */}
        <Animated.View
          style={[styles.menuContainer, { transform: [{ translateX }] }]}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header Profil */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => closeWithAnimation()}
              >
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

            {/* Section Gestion */}
            <Text style={styles.sectionLabel}>Gestion</Text>
            <View style={styles.links}>
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => navigate("/(entrepreneur)/dashboard")}
              >
                <LayoutDashboard size={22} color={COLORS.primary} />
                <Text style={[styles.linkText, { color: COLORS.primary }]}>
                  Dashboard
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => navigate("/(entrepreneur)/business-pages")}
              >
                <Store size={22} color={COLORS.text} />
                <Text style={styles.linkText}>Mes Business Pages</Text>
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
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row", // ⚠️ clé du fix web : le drawer n'est plus étiré
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-start",
    alignItems: "stretch",
    ...(Platform.OS === "web" ? ({ position: "fixed", inset: 0 } as any) : {}),
  },
  menuContainer: {
    width: MENU_WIDTH,
    maxWidth: 360, // sécurité web
    height: "100%",
    backgroundColor: COLORS.surface,
    paddingTop: 60,
    paddingHorizontal: 24,
    flexGrow: 0, // ⚠️ empêche l'étirement à 100%
    flexShrink: 0,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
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

  sectionLabel: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: COLORS.textMuted,
    textTransform: "uppercase",
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 12,
  },
  links: { gap: 4 },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 16,
  },
  linkText: { fontSize: 15, fontFamily: FONTS.medium, color: COLORS.text },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    gap: 16,
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logoutText: {
    fontSize: 16,
    fontFamily: FONTS.semiBold,
    color: COLORS.danger,
  },
});
