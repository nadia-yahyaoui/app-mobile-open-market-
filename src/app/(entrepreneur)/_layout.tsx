import { Stack } from "expo-router";
import { StyleSheet, View } from "react-native";

import { BottomNav } from "../../components/common/BottomNav";
import { EntrepreneurSideMenuModal } from "../../components/common/EntrepreneurSideMenuModal";
import { EntrepreneurMenuProvider } from "../../context/entrepreneur-menu-context";

export default function EntrepreneurLayout() {
  return (
    <EntrepreneurMenuProvider>
      <View style={styles.container}>
        <View style={styles.stack}>
          <Stack screenOptions={{ headerShown: false }} />
        </View>
        <BottomNav />
      </View>
      <EntrepreneurSideMenuModal />
    </EntrepreneurMenuProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stack: { flex: 1, marginBottom: 72 },
});
