import { useRouter } from "expo-router";
import {
  Heart,
  Home,
  LayoutDashboard,
  LogIn,
  ScrollText,
  Settings,
  ShoppingBag,
  Store,
  User,
  Users,
} from "lucide-react-native";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ROLES } from "../../constants/roles";
import { COLORS, FONTS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";

type NavItem = {
  key: string;
  label: string;
  icon: any;
  path: string;
};

export function BottomNav() {
  const router = useRouter();
  const { user } = useAuth();

  const isClient = user?.role === ROLES.CLIENT;
  const isEntrepreneur = user?.role === ROLES.ENTREPRENEUR;
  const isAdmin = user?.role === ROLES.ADMIN;

  let items: NavItem[] = [];

  if (isAdmin) {
    items = [
      {
        key: "admin-dashboard",
        label: "dashboard",
        icon: LayoutDashboard,
        path: "/(admin)/dashboard",
      },
      {
        key: "admin-users",
        label: "Users",
        icon: Users,
        path: "/(admin)/users",
      },
      {
        key: "admin-pages",
        label: "Pages",
        icon: Store,
        path: "/(admin)/business-pages",
      },
      {
        key: "admin-history",
        label: "Historique",
        icon: ScrollText,
        path: "/(admin)/history",
      },
      {
        key: "admin-account",
        label: "Compte",
        icon: Settings,
        path: "/(admin)/account",
      },
    ];
  } else if (isEntrepreneur) {
    items = [
      { key: "home", label: "Accueil", icon: Home, path: "/home" },
      {
        key: "catalog",
        label: "Catalogue",
        icon: ShoppingBag,
        path: "/catalog",
      },
      {
        key: "dashboard",
        label: "Dashboard",
        icon: Store,
        path: "/(entrepreneur)/dashboard",
      },
    ];
  } else if (isClient) {
    items = [
      { key: "home", label: "Accueil", icon: Home, path: "/home" },
      {
        key: "catalog",
        label: "Catalogue",
        icon: ShoppingBag,
        path: "/catalog",
      },
      {
        key: "favorites",
        label: "Favoris",
        icon: Heart,
        path: "/(client)/favorites",
      },
      {
        key: "orders",
        label: "Commandes",
        icon: ShoppingBag,
        path: "/(client)/orders",
      },
      {
        key: "account",
        label: "Compte",
        icon: User,
        path: "/(client)/account",
      },
    ];
  } else {
    items = [
      { key: "home", label: "Accueil", icon: Home, path: "/home" },
      {
        key: "catalog",
        label: "Catalogue",
        icon: ShoppingBag,
        path: "/catalog",
      },
      {
        key: "login",
        label: "Connexion",
        icon: LogIn,
        path: "/(auth)/login",
      },
    ];
  }

  return (
    <View style={styles.bar}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <TouchableOpacity
            key={item.key}
            style={styles.item}
            onPress={() => router.push(item.path as any)}
          >
            <Icon size={22} color={COLORS.text} />
            <Text style={styles.label}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  item: {
    flex: 1,
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
  },
  label: {
    fontSize: 11,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
});
