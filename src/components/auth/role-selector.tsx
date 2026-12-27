import { ShoppingBag, Store } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, FONTS } from "../../constants/theme";
import { UserRole } from "../../types/user";

interface Props {
  value: UserRole;
  onChange: (role: UserRole) => void;
}

export function RoleSelector({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Pressable
        style={[styles.card, value === "client" && styles.cardActive]}
        onPress={() => onChange("client")}
      >
        <View
          style={[styles.iconWrapper, value === "client" && styles.iconActive]}
        >
          <ShoppingBag
            size={24}
            color={value === "client" ? COLORS.surface : COLORS.textMuted}
          />
        </View>
        <Text style={[styles.title, value === "client" && styles.titleActive]}>
          Client
        </Text>
        <Text style={styles.subtitle}>Je veux acheter</Text>
      </Pressable>

      <Pressable
        style={[styles.card, value === "entrepreneur" && styles.cardActive]}
        onPress={() => onChange("entrepreneur")}
      >
        <View
          style={[
            styles.iconWrapper,
            value === "entrepreneur" && styles.iconActive,
          ]}
        >
          <Store
            size={24}
            color={value === "entrepreneur" ? COLORS.surface : COLORS.textMuted}
          />
        </View>
        <Text
          style={[styles.title, value === "entrepreneur" && styles.titleActive]}
        >
          Pro
        </Text>
        <Text style={styles.subtitle}>Je veux vendre</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", gap: 12, marginBottom: 24 },
  card: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
  },
  cardActive: { backgroundColor: "#EEF2FF", borderColor: COLORS.primary },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  iconActive: { backgroundColor: COLORS.primary },
  title: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    marginBottom: 4,
  },
  titleActive: { color: COLORS.primary },
  subtitle: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: COLORS.textMuted,
  },
});
