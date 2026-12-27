import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { COLORS } from "../../constants/theme";
import { useAdminLogs } from "../../hooks/use-admin";

export default function AdminLogsScreen() {
  const { logs, loading } = useAdminLogs();

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Historique des actions</Text>
      </View>
      <FlatList
        data={logs}
        keyExtractor={(item) => item.logId}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucune action enregistrée.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.action}>
              {item.action.replace(/_/g, " ").toUpperCase()}
            </Text>
            <Text style={styles.target}>
              Cible: {item.targetType} #{item.targetId.slice(0, 6)}
            </Text>
            <Text style={styles.date}>
              {item.timestamp
                ? new Date(
                    (item.timestamp as any).toDate?.() || item.timestamp,
                  ).toLocaleString()
                : "Date inconnue"}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },
  action: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.danger,
    marginBottom: 4,
  },
  target: { fontSize: 13, color: COLORS.text },
  date: { fontSize: 12, color: COLORS.textMuted, marginTop: 8 },
  empty: { textAlign: "center", marginTop: 40, color: COLORS.textMuted },
});
