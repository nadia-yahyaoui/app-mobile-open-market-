import { useRouter } from "expo-router";
import { useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../constants/theme";

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Rechercher</Text>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.input}
          placeholder="Que cherchez-vous ?"
          placeholderTextColor={COLORS.textMuted}
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
      </View>

      {query === "" && (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 40, marginBottom: 16 }}>🔎</Text>
          <Text style={styles.emptyText}>
            Tapez un mot-clé pour trouver des produits ou services.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: { marginRight: 16, padding: 8 },
  backIcon: { fontSize: 24, color: COLORS.text },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    margin: 24,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: { fontSize: 20, marginRight: 12 },
  input: { flex: 1, paddingVertical: 16, fontSize: 16, color: COLORS.text },
  emptyState: { alignItems: "center", marginTop: 40, paddingHorizontal: 40 },
  emptyText: {
    fontSize: 15,
    color: COLORS.textMuted,
    textAlign: "center",
    lineHeight: 22,
  },
});
