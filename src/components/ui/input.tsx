import { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { COLORS, FONTS } from "../../constants/theme";

interface Props extends TextInputProps {
  label: string;
  error?: string;
  icon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Input({
  label,
  error,
  icon,
  rightIcon,
  style,
  ...rest
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[styles.inputWrapper, error && { borderColor: COLORS.danger }]}
      >
        {icon && <View style={styles.iconLeft}>{icon}</View>}
        <TextInput
          style={[styles.textInput, style]}
          placeholderTextColor={COLORS.textMuted}
          {...rest}
        />
        {rightIcon && <View style={styles.iconRight}>{rightIcon}</View>}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: {
    fontSize: 14,
    fontFamily: FONTS.medium,
    marginBottom: 8,
    color: COLORS.text,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    minHeight: 56, // Utiliser minHeight au lieu de height
  },
  iconLeft: { marginRight: 10 },
  iconRight: { marginLeft: 10, padding: 4 },
  textInput: {
    flex: 1,
    paddingVertical: 14, // Le padding se fait ici
    fontSize: 15,
    fontFamily: FONTS.regular,
    color: COLORS.text,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 12,
    fontFamily: FONTS.medium,
    marginTop: 4,
  },
});
