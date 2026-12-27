import { useRouter } from "expo-router";
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../../../constants/theme";
import { useAuth } from "../../../hooks/use-auth";
import { useClientOrders } from "../../../hooks/use-orders";

export default function ClientOrdersScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { orders, loading } = useClientOrders(user?.uid);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Commandes</Text>
      </View>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.orderId}
        contentContainerStyle={{ padding: 24 }}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Vous n'avez aucune commande pour le moment.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/(client)/orders/${item.orderId}`)}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <Text style={styles.orderId}>
                Commande #{item.orderId.slice(0, 6)}
              </Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.total}>{item.totalAmount.toFixed(2)} €</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { padding: 24, paddingTop: 60, backgroundColor: COLORS.surface },
  title: { fontSize: 28, fontWeight: "800", color: COLORS.text },
  card: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
  },
  orderId: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  total: { fontSize: 18, fontWeight: "800", color: COLORS.primary },
  badge: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: { fontSize: 10, fontWeight: "700", color: COLORS.textMuted },
  empty: { textAlign: "center", color: COLORS.textMuted, marginTop: 40 },
});
