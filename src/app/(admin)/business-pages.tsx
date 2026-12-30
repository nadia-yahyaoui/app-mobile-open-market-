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
import { useAdminBusinessPages } from "../../hooks/use-admin";
import { useAuth } from "../../hooks/use-auth";
import {
  blockBusinessPage,
  deleteBusinessPage,
  logAdminAction,
  unblockBusinessPage,
} from "../../services/admin.service";
import {
  buildBusinessPageBlockedEmail,
  buildBusinessPageDeletedEmail,
  buildBusinessPageUnblockedEmail,
  sendEmail,
} from "../../services/email.service";
import { BusinessPage } from "../../types/business-page";

type ActionState = {
  type: "block" | "unblock" | "delete" | null;
  page: BusinessPage | null;
};

export default function AdminBusinessPagesScreen() {
  const { user: adminUser } = useAuth();
  const {
    pages,
    loading,
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    statusFilter,
    setStatusFilter,
    refresh,
  } = useAdminBusinessPages();

  const [action, setAction] = useState<ActionState>({ type: null, page: null });
  const closeModal = () => setAction({ type: null, page: null });

  const handleBlock = async (reason: string) => {
    if (!action.page || !adminUser) return;
    await blockBusinessPage(action.page.businessPageId, reason);
    await logAdminAction(
      adminUser.uid,
      "block_business_page",
      "businessPage",
      action.page.businessPageId,
      { businessPageType: action.page.type, reason },
    );
    const mail = buildBusinessPageBlockedEmail(
      action.page.businessName,
      reason,
    );
    await sendEmail({ ...mail, to: action.page.email });
    closeModal();
    refresh();
  };

  const handleUnblock = async (reason: string) => {
    if (!action.page || !adminUser) return;
    await unblockBusinessPage(action.page.businessPageId, reason);
    await logAdminAction(
      adminUser.uid,
      "unblock_business_page",
      "businessPage",
      action.page.businessPageId,
      { businessPageType: action.page.type, reason },
    );
    const mail = buildBusinessPageUnblockedEmail(
      action.page.businessName,
      reason,
    );
    await sendEmail({ ...mail, to: action.page.email });
    closeModal();
    refresh();
  };

  const handleDelete = async (reason: string) => {
    if (!action.page || !adminUser) return;
    await deleteBusinessPage(action.page.businessPageId);
    await logAdminAction(
      adminUser.uid,
      "delete_business_page",
      "businessPage",
      action.page.businessPageId,
      { businessPageType: action.page.type, reason },
    );
    const mail = buildBusinessPageDeletedEmail(
      action.page.businessName,
      reason,
    );
    await sendEmail({ ...mail, to: action.page.email });
    closeModal();
    refresh();
  };

  const typeFilters: { key: "all" | BusinessPage["type"]; label: string }[] = [
    { key: "all", label: "Tous" },
    { key: "service_provider", label: "Services" },
    { key: "product_seller", label: "Produits" },
  ];
  const statusFilters: {
    key: "all" | BusinessPage["status"];
    label: string;
  }[] = [
    { key: "all", label: "Tous" },
    { key: "active", label: "Actives" },
    { key: "blocked", label: "Bloquées" },
    { key: "deleted", label: "Supprimées" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Business Pages</Text>
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Nom, description ou owner..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <View style={styles.filterRow}>
          {typeFilters.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, typeFilter === f.key && styles.chipActive]}
              onPress={() => setTypeFilter(f.key)}
            >
              <Text
                style={[
                  styles.chipText,
                  typeFilter === f.key && styles.chipTextActive,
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
          data={pages}
          keyExtractor={(item) => item.businessPageId}
          contentContainerStyle={{ padding: 24, paddingBottom: 90 }}
          ListEmptyComponent={
            <Text style={styles.empty}>Aucune business page trouvée.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.businessName?.charAt(0) || "B"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.businessName}</Text>
                <Text style={styles.email}>
                  {item.city} ·{" "}
                  {item.type === "service_provider" ? "Service" : "Produit"}
                </Text>
                <Text style={styles.role}>
                  Owner : {item.ownerUserId.slice(0, 8)}…
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      item.status === "active"
                        ? "#D1FAE5"
                        : item.status === "blocked"
                          ? "#FEE2E2"
                          : "#E5E7EB",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color:
                        item.status === "active"
                          ? "#059669"
                          : item.status === "blocked"
                            ? "#DC2626"
                            : "#374151",
                    },
                  ]}
                >
                  {item.status === "active"
                    ? "Active"
                    : item.status === "blocked"
                      ? "Bloquée"
                      : "Supprimée"}
                </Text>
              </View>

              <View style={styles.quickActions}>
                {item.status === "active" && (
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#FEE2E2" }]}
                    onPress={() => setAction({ type: "block", page: item })}
                  >
                    <Text style={[styles.miniBtnText, { color: "#DC2626" }]}>
                      Bloquer
                    </Text>
                  </TouchableOpacity>
                )}
                {item.status === "blocked" && (
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#D1FAE5" }]}
                    onPress={() => setAction({ type: "unblock", page: item })}
                  >
                    <Text style={[styles.miniBtnText, { color: "#059669" }]}>
                      Débloquer
                    </Text>
                  </TouchableOpacity>
                )}
                {item.status !== "deleted" && (
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#F3F4F6" }]}
                    onPress={() => setAction({ type: "delete", page: item })}
                  >
                    <Text style={[styles.miniBtnText, { color: COLORS.text }]}>
                      Suppr.
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        />
      )}

      <ReasonModal
        visible={action.type === "block"}
        title="Bloquer la business page"
        description={`Blocage de ${action.page?.businessName || ""}`}
        placeholder="Raison du blocage..."
        confirmLabel="Bloquer"
        danger
        onCancel={closeModal}
        onConfirm={handleBlock}
      />
      <ReasonModal
        visible={action.type === "unblock"}
        title="Débloquer la business page"
        description={`Déblocage de ${action.page?.businessName || ""}`}
        placeholder="Raison du déblocage..."
        confirmLabel="Débloquer"
        onCancel={closeModal}
        onConfirm={handleUnblock}
      />
      <DeleteConfirmModal
        visible={action.type === "delete"}
        title="Supprimer la business page"
        description={`Suppression de ${action.page?.businessName || ""}`}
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
