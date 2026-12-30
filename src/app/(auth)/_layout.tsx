import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { ROLES } from "../../constants/roles";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";

export default function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: COLORS.background,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (user) {
    return (
      <Redirect
        href={user.role === ROLES.ADMIN ? "/(admin)/dashboard" : "/home"}
      />
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
