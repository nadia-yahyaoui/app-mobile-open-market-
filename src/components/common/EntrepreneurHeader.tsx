import { ArrowLeft, Menu } from "lucide-react-native";
import { ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { COLORS, FONTS } from "../../constants/theme";
import { useEntrepreneurMenu } from "../../context/entrepreneur-menu-context";

interface EntrepreneurHeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  right?: ReactNode;
}

export function EntrepreneurHeader({
  title,
  showBack = false,
  onBack,
  right,
}: EntrepreneurHeaderProps) {
  const { openMenu } = useEntrepreneurMenu();

  return (
    <View style={styles.header}>
      <View style={styles.left}>
        {showBack ? (
          <TouchableOpacity onPress={onBack} style={styles.iconBtn}>
            <ArrowLeft size={24} color={COLORS.text} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={openMenu} style={styles.iconBtn}>
            <Menu size={26} color={COLORS.text} />
          </TouchableOpacity>
        )}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      {right ? <View>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12,
  },
  iconBtn: { padding: 4 },
  title: {
    fontSize: 20,
    fontFamily: FONTS.bold,
    color: COLORS.text,
    flex: 1,
  },
});
