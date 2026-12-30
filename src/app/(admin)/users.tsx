import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { DeleteConfirmModal } from "../../components/admin/DeleteConfirmModal";
import { ReasonModal } from "../../components/admin/ReasonModal";
import { COLORS } from "../../constants/theme";
import { useAdminUsers } from "../../hooks/use-admin";
import { useAuth } from "../../hooks/use-auth";
import {
  blockUser,
  deleteUser,
  logAdminAction,
  unblockUser,
} from "../../services/admin.service";
import {
  buildBlockedEmail,
  buildDeletedEmail,
  buildUnblockedEmail,
  sendEmail,
} from "../../services/email.service";

type ActionState = {
  type: "block" | "unblock" | "delete" | null;
  user: any | null;
};

export default function AdminUsersScreen() {
  const router = useRouter();
  const { user: adminUser } = useAuth();
  const {
    users,
    loading,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    refresh,
  } = useAdminUsers();

  const [action, setAction] = useState<ActionState>({ type: null, user: null });
  const closeModal = () => setAction({ type: null, user: null });

  const handleBlock = async (reason: string) => {
    if (!action.user || !adminUser) return;
    await blockUser(action.user.uid, reason);
    await logAdminAction(adminUser.uid, "block_user", "user", action.user.uid, {
      targetRole: action.user.role,
      reason,
    });
    const mail = buildBlockedEmail(action.user.displayName, reason);
    await sendEmail({ ...mail, to: action.user.email });
    closeModal();
    refresh();
  };

  const handleUnblock = async (reason: string) => {
    if (!action.user || !adminUser) return;
    await unblockUser(action.user.uid, reason);
    await logAdminAction(
      adminUser.uid,
      "unblock_user",
      "user",
      action.user.uid,
      {
        targetRole: action.user.role,
        reason,
      },
    );
    const mail = buildUnblockedEmail(action.user.displayName, reason);
    await sendEmail({ ...mail, to: action.user.email });
    closeModal();
    refresh();
  };

  const handleDelete = async (reason: string) => {
    if (!action.user || !adminUser) return;
    await deleteUser(action.user.uid);
    await logAdminAction(
      adminUser.uid,
      "delete_user",
      "user",
      action.user.uid,
      {
        targetRole: action.user.role,
        reason,
      },
    );
    const mail = buildDeletedEmail(action.user.displayName, reason);
    await sendEmail({ ...mail, to: action.user.email });
    closeModal();
    refresh();
  };

  const roleFilters: {
    key: "all" | "client" | "entrepreneur";
    label: string;
  }[] = [
    { key: "all", label: "Tous" },
    { key: "client", label: "Clients" },
    { key: "entrepreneur", label: "Entrepreneurs" },
  ];
  const statusFilters: { key: "all" | "active" | "blocked"; label: string }[] =
    [
      { key: "all", label: "Tous" },
      { key: "active", label: "Actifs" },
      { key: "blocked", label: "Bloqués" },
    ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Utilisateurs</Text>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Nom, email ou UID..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View style={styles.filterRow}>
          {roleFilters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, roleFilter === f.key && styles.chipActive]}
              onPress={() => setRoleFilter(f.key)}
            >
              <Text
                style={[
                  styles.chipText,
                  roleFilter === f.key && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.filterRow}>
          {statusFilters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, statusFilter === f.key && styles.chipActive]}
              onPress={() => setStatusFilter(f.key)}
            >
              <Text
                style={[
                  styles.chipText,
                  statusFilter === f.key && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.uid}
          contentContainerStyle={{ padding: 24, paddingBottom: 90 }}
          ListEmptyComponent={
            <Text style={styles.empty}>Aucun utilisateur trouvé.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/(admin)/user/${item.uid}`)}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.displayName?.charAt(0) || "U"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {item.displayName || "Sans nom"}
                </Text>
                <Text style={styles.email}>{item.email}</Text>
                <Text style={styles.role}>Rôle : {item.role}</Text>
              </View>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      item.status === "active" ? "#D1FAE5" : "#FEE2E2",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    { color: item.status === "active" ? "#059669" : "#DC2626" },
                  ]}
                >
                  {item.status === "active" ? "Actif" : "Bloqué"}
                </Text>
              </View>
              <View style={styles.quickActions}>
                {item.status === "active" ? (
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#FEE2E2" }]}
                    onPress={() => setAction({ type: "block", user: item })}
                  >
                    <Text style={[styles.miniBtnText, { color: "#DC2626" }]}>
                      Bloquer
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#D1FAE5" }]}
                    onPress={() => setAction({ type: "unblock", user: item })}
                  >
                    <Text style={[styles.miniBtnText, { color: "#059669" }]}>
                      Débloquer
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.miniBtn, { backgroundColor: "#F3F4F6" }]}
                  onPress={() => setAction({ type: "delete", user: item })}
                >
                  <Text style={[styles.miniBtnText, { color: COLORS.text }]}>
                    Suppr.
                  </Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <ReasonModal
        visible={action.type === "block"}
        title="Bloquer l'utilisateur"
        description={`Blocage de ${action.user?.displayName || ""}`}
        placeholder="Raison du blocage..."
        confirmLabel="Bloquer"
        danger
        onCancel={closeModal}
        onConfirm={handleBlock}
      />
      <ReasonModal
        visible={action.type === "unblock"}
        title="Débloquer l'utilisateur"
        description={`Déblocage de ${action.user?.displayName || ""}`}
        placeholder="Raison du déblocage..."
        confirmLabel="Débloquer"
        onCancel={closeModal}
        onConfirm={handleUnblock}
      />
      <DeleteConfirmModal
        visible={action.type === "delete"}
        title="Supprimer définitivement"
        description={`Suppression de ${action.user?.displayName || ""}`}
        onCancel={closeModal}
        onConfirm={handleDelete}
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
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  filterRow: { flexDirection: "row", gap: 8, marginTop: 12, flexWrap: "wrap" },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "600", color: COLORS.textMuted },
  chipTextActive: { color: COLORS.surface },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
    flexWrap: "wrap",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarText: { fontSize: 20, color: COLORS.surface, fontWeight: "700" },
  name: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  email: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  role: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: "800" },
  quickActions: { flexDirection: "row", gap: 8, marginTop: 10, width: "100%" },
  miniBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  miniBtnText: { fontSize: 11, fontWeight: "700" },
  empty: { textAlign: "center", marginTop: 40, color: COLORS.textMuted },
});
