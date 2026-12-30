import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { BottomNav } from "../../components/common/BottomNav";
import { ROLES } from "../../constants/roles";
import { COLORS } from "../../constants/theme";
import { useAuth } from "../../hooks/use-auth";

export default function AdminLayout() {
  const { firebaseUser, user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!firebaseUser) return <Redirect href="/(auth)/login" />;
  if (user?.role !== ROLES.ADMIN) return <Redirect href="/home" />;

  return (
    <View style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="users" />
        <Stack.Screen name="business-pages" />
        <Stack.Screen name="history" />
        <Stack.Screen name="account" />
        <Stack.Screen name="user/[id]" />
      </Stack>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
});
