import {
    DrawerContentScrollView
} from "@react-navigation/drawer";
import { useRouter } from "expo-router";
import {
    Heart,
    Home,
    LogOut,
    Settings,
    ShoppingBag,
    Store
} from "lucide-react-native";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";
import { logoutUser } from "../../services/auth.service";

export function SideMenu(props: any) {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/(auth)/login");
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{ paddingTop: 0 }}
      >
        {/* En-tête du menu (Profil) */}
        <View style={styles.header}>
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
          <Text style={styles.email}>{user?.email || "Mode visiteur"}</Text>
        </View>

        {/* Liens de navigation */}
        <View style={styles.links}>
          {/* Liens communs */}
          <TouchableOpacity
            style={styles.linkItem}
            onPress={() => router.push("/(visitor)/home")}
          >
            <Home size={20} color={COLORS.text} />
            <Text style={styles.linkText}>Accueil</Text>
          </TouchableOpacity>

          {user?.role === "client" && (
            <>
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => router.push("/(client)/favorites")}
              >
                <Heart size={20} color={COLORS.text} />
                <Text style={styles.linkText}>Mes Favoris</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.linkItem}
                onPress={() => router.push("/(client)/orders")}
              >
                <ShoppingBag size={20} color={COLORS.text} />
                <Text style={styles.linkText}>Mes Commandes</Text>
              </TouchableOpacity>
            </>
          )}

          {user?.role === "entrepreneur" && (
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => router.push("/(entrepreneur)/dashboard")}
            >
              <Store size={20} color={COLORS.text} />
              <Text style={styles.linkText}>Mon Dashboard</Text>
            </TouchableOpacity>
          )}

          {user?.role === "admin" && (
            <TouchableOpacity
              style={styles.linkItem}
              onPress={() => router.push("/(admin)/dashboard")}
            >
              <Settings size={20} color={COLORS.text} />
              <Text style={styles.linkText}>Administration</Text>
            </TouchableOpacity>
          )}
        </View>
      </DrawerContentScrollView>

      {/* Pied du menu (Déconnexion) */}
      {user && (
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color={COLORS.danger} />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 24,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarText: { fontSize: 24, color: COLORS.surface, fontFamily: FONTS.bold },
  name: { fontSize: 18, fontFamily: FONTS.bold, color: COLORS.text },
  email: { fontSize: 13, fontFamily: FONTS.regular, color: COLORS.textMuted },
  links: { paddingHorizontal: 16 },
  linkItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
    gap: 12,
  },
  linkText: { fontSize: 15, fontFamily: FONTS.medium, color: COLORS.text },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 24,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logoutText: {
    fontSize: 15,
    fontFamily: FONTS.semiBold,
    color: COLORS.danger,
  },
});
