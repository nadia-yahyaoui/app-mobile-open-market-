import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { DeleteConfirmModal } from "../../../components/admin/DeleteConfirmModal";
import { ReasonModal } from "../../../components/admin/ReasonModal";
import { COLORS } from "../../../constants/theme";
import { useUserClaims } from "../../../hooks/use-admin";
import { useAuth } from "../../../hooks/use-auth";
import {
  blockUser,
  deleteUser,
  logAdminAction,
  resolveClaim,
  unblockUser,
} from "../../../services/admin.service";
import {
  buildBlockedEmail,
  buildClaimDecisionEmail,
  buildDeletedEmail,
  buildUnblockedEmail,
  sendEmail,
} from "../../../services/email.service";
import { db } from "../../../services/firebase";
import { Claim } from "../../../types/claim";
import { User } from "../../../types/user";

type ActionState =
  | { type: "block" | "unblock" | "delete"; user: User | null }
  | { type: "claim_accept" | "claim_refuse"; claim: Claim | null }
  | { type: null; user: null };

export default function AdminUserDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user: adminUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<ActionState>({ type: null, user: null });

  const {
    claims,
    loading: claimsLoading,
    refresh: refreshClaims,
  } = useUserClaims(id);

  useEffect(() => {
    const fetchUser = async () => {
      const snap = await getDoc(doc(db, "users", id));
      if (snap.exists()) setUser({ uid: snap.id, ...snap.data() } as User);
      setLoading(false);
    };
    fetchUser();
  }, [id]);

  const closeModal = () => setAction({ type: null, user: null });

  const refreshUser = async () => {
    const snap = await getDoc(doc(db, "users", id));
    if (snap.exists()) setUser({ uid: snap.id, ...snap.data() } as User);
  };

  const handleBlock = async (reason: string) => {
    if (!user || !adminUser) return;
    await blockUser(user.uid, reason);
    await logAdminAction(adminUser.uid, "block_user", "user", user.uid, {
      targetRole: user.role,
      reason,
    });
    const mail = buildBlockedEmail(user.displayName, reason);
    await sendEmail({ ...mail, to: user.email });
    await refreshUser();
    closeModal();
  };

  const handleUnblock = async (reason: string) => {
    if (!user || !adminUser) return;
    await unblockUser(user.uid, reason);
    await logAdminAction(adminUser.uid, "unblock_user", "user", user.uid, {
      targetRole: user.role,
      reason,
    });
    const mail = buildUnblockedEmail(user.displayName, reason);
    await sendEmail({ ...mail, to: user.email });
    await refreshUser();
    closeModal();
  };

  const handleDelete = async (reason: string) => {
    if (!user || !adminUser) return;
    await deleteUser(user.uid);
    await logAdminAction(adminUser.uid, "delete_user", "user", user.uid, {
      targetRole: user.role,
      reason,
    });
    const mail = buildDeletedEmail(user.displayName, reason);
    await sendEmail({ ...mail, to: user.email });
    closeModal();
    router.back();
  };

  const handleClaimDecision = async (
    claim: Claim,
    accepted: boolean,
    reason: string,
  ) => {
    if (!adminUser || !user) return;
    await resolveClaim(
      claim.id,
      accepted ? "accepted" : "refused",
      adminUser.uid,
      reason,
    );
    await logAdminAction(
      adminUser.uid,
      accepted ? "resolve_claim_accept" : "resolve_claim_refuse",
      "claim",
      claim.id,
      { targetRole: user.role, reason },
    );
    const mail = buildClaimDecisionEmail(user.displayName, accepted, reason);
    await sendEmail({ ...mail, to: user.email });
    refreshClaims();
    closeModal();
  };

  if (loading || !user) {
    return (
      <ActivityIndicator
        size="large"
        color={COLORS.primary}
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 90 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Fiche Utilisateur</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.displayName?.charAt(0) || "U"}
          </Text>
        </View>
        <Text style={styles.name}>{user.displayName}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.meta}>Rôle : {user.role}</Text>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: user.status === "active" ? "#D1FAE5" : "#FEE2E2",
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: user.status === "active" ? "#059669" : "#DC2626" },
            ]}
          >
            {user.status === "active" ? "ACTIF" : "BLOQUÉ"}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        {user.status === "active" ? (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.danger }]}
            onPress={() => setAction({ type: "block", user })}
          >
            <Text style={styles.actionText}>Bloquer</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: COLORS.primary }]}
            onPress={() => setAction({ type: "unblock", user })}
          >
            <Text style={styles.actionText}>Débloquer</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: "#374151" }]}
          onPress={() => setAction({ type: "delete", user })}
        >
          <Text style={styles.actionText}>Supprimer</Text>
        </TouchableOpacity>
      </View>

      {/* Réclamations */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Réclamations</Text>
        {claimsLoading ? (
          <ActivityIndicator color={COLORS.primary} />
        ) : claims.length === 0 ? (
          <Text style={styles.empty}>Aucune réclamation.</Text>
        ) : (
          claims.map((c) => (
            <View key={c.id} style={styles.claimCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.claimSubject}>{c.subject}</Text>
                <Text style={styles.claimReason}>{c.reason}</Text>
                <Text style={styles.claimDate}>
                  {c.createdAt
                    ? new Date(
                        (c.createdAt as any).toDate?.() || c.createdAt,
                      ).toLocaleString()
                    : "Date inconnue"}
                </Text>
                <View
                  style={[
                    styles.claimBadge,
                    {
                      backgroundColor:
                        c.status === "pending"
                          ? "#FEF3C7"
                          : c.status === "accepted"
                            ? "#D1FAE5"
                            : "#FEE2E2",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.claimBadgeText,
                      {
                        color:
                          c.status === "pending"
                            ? "#B45309"
                            : c.status === "accepted"
                              ? "#059669"
                              : "#DC2626",
                      },
                    ]}
                  >
                    {c.status === "pending"
                      ? "En attente"
                      : c.status === "accepted"
                        ? "Acceptée"
                        : "Refusée"}
                  </Text>
                </View>
              </View>

              {c.status === "pending" && (
                <View style={styles.claimActions}>
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#D1FAE5" }]}
                    onPress={() =>
                      setAction({ type: "claim_accept", claim: c })
                    }
                  >
                    <Text style={[styles.miniBtnText, { color: "#059669" }]}>
                      Accepter
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.miniBtn, { backgroundColor: "#FEE2E2" }]}
                    onPress={() =>
                      setAction({ type: "claim_refuse", claim: c })
                    }
                  >
                    <Text style={[styles.miniBtnText, { color: "#DC2626" }]}>
                      Refuser
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </View>

      {/* Modals user */}
      <ReasonModal
        visible={action.type === "block"}
        title="Bloquer l'utilisateur"
        description={`Blocage de ${user.displayName}`}
        placeholder="Raison du blocage..."
        confirmLabel="Bloquer"
        danger
        onCancel={closeModal}
        onConfirm={handleBlock}
      />
      <ReasonModal
        visible={action.type === "unblock"}
        title="Débloquer l'utilisateur"
        description={`Déblocage de ${user.displayName}`}
        placeholder="Raison du déblocage..."
        confirmLabel="Débloquer"
        onCancel={closeModal}
        onConfirm={handleUnblock}
      />
      <DeleteConfirmModal
        visible={action.type === "delete"}
        title="Supprimer définitivement"
        description={`Suppression de ${user.displayName}`}
        onCancel={closeModal}
        onConfirm={handleDelete}
      />

      {/* Modals claim */}
      <ReasonModal
        visible={action.type === "claim_accept"}
        title="Accepter la réclamation"
        description="Un email sera envoyé à l'utilisateur."
        placeholder="Message / raison (optionnel)..."
        confirmLabel="Accepter"
        onCancel={closeModal}
        onConfirm={(reason) =>
          action.type === "claim_accept" && action.claim
            ? handleClaimDecision(action.claim, true, reason)
            : undefined
        }
      />
      <ReasonModal
        visible={action.type === "claim_refuse"}
        title="Refuser la réclamation"
        description="Un email sera envoyé à l'utilisateur avec la raison."
        placeholder="Raison du refus..."
        confirmLabel="Refuser"
        danger
        onCancel={closeModal}
        onConfirm={(reason) =>
          action.type === "claim_refuse" && action.claim
            ? handleClaimDecision(action.claim, false, reason)
            : undefined
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    paddingTop: 60,
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  backBtn: { marginRight: 16, padding: 8 },
  backIcon: { fontSize: 24, color: COLORS.text },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.text },
  card: {
    backgroundColor: COLORS.surface,
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 24,
    elevation: 3,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarText: { fontSize: 32, color: COLORS.surface, fontWeight: "700" },
  name: { fontSize: 22, fontWeight: "800", color: COLORS.text },
  email: { fontSize: 14, color: COLORS.textMuted, marginBottom: 6 },
  meta: { fontSize: 12, color: COLORS.textMuted, marginBottom: 12 },
  badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  badgeText: { fontSize: 12, fontWeight: "800" },
  actionsRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  actionBtn: { flex: 1, padding: 14, borderRadius: 12, alignItems: "center" },
  actionText: { color: COLORS.surface, fontSize: 14, fontWeight: "700" },
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 12,
  },
  claimCard: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
    gap: 12,
  },
  claimSubject: { fontSize: 15, fontWeight: "700", color: COLORS.text },
  claimReason: { fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  claimDate: { fontSize: 11, color: COLORS.textMuted, marginTop: 6 },
  claimBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  claimBadgeText: { fontSize: 11, fontWeight: "800" },
  claimActions: { gap: 8, justifyContent: "center" },
  miniBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  miniBtnText: { fontSize: 11, fontWeight: "700" },
  empty: { color: COLORS.textMuted, textAlign: "center", marginTop: 12 },
});
