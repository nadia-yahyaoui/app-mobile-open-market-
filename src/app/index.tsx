import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuthContext } from "../context/auth-context";

export default function Index() {
  const { user, loading } = useAuthContext();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!user) return <Redirect href="/(visitor)/home" />;
  if (user.role === "client") return <Redirect href="/(client)/home" />;
  if (user.role === "entrepreneur")
    return <Redirect href="/(entrepreneur)/dashboard" />;
  if (user.role === "admin") return <Redirect href="/(admin)/dashboard" />;
  return <Redirect href="/(visitor)/home" />;
}
