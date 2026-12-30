import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { AdminAction, AdminLog } from "../types/admin-log";
import { BusinessPage } from "../types/business-page";
import { Claim } from "../types/claim";
import { User } from "../types/user";
import { db } from "./firebase";

// ---------- Users ----------

export async function getAllUsers(): Promise<User[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as User);
}

export async function findUserDocId(
  firebaseUid: string,
): Promise<string | null> {
  const direct = await getDoc(doc(db, "users", firebaseUid));
  if (direct.exists()) return direct.id;
  const q = query(collection(db, "users"), where("uid", "==", firebaseUid));
  const snap = await getDocs(q);
  return snap.empty ? null : snap.docs[0].id;
}

export async function blockUser(uid: string, reason: string) {
  await updateDoc(doc(db, "users", uid), {
    status: "blocked",
    blockedAt: serverTimestamp(),
    blockedReason: reason,
    updatedAt: serverTimestamp(),
  });
}

export async function unblockUser(uid: string, reason: string) {
  await updateDoc(doc(db, "users", uid), {
    status: "active",
    blockedAt: null,
    blockedReason: null,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteUser(uid: string) {
  await deleteDoc(doc(db, "users", uid));
}

// ---------- Business pages ----------

export async function getAllBusinessPages(): Promise<BusinessPage[]> {
  const snap = await getDocs(collection(db, "businessPages"));
  return snap.docs.map(
    (d) => ({ businessPageId: d.id, ...d.data() }) as BusinessPage,
  );
}

export async function blockBusinessPage(id: string, reason: string) {
  await updateDoc(doc(db, "businessPages", id), {
    status: "blocked",
    blockedAt: serverTimestamp(),
    blockedReason: reason,
    updatedAt: serverTimestamp(),
  });
}

export async function unblockBusinessPage(id: string, reason: string) {
  await updateDoc(doc(db, "businessPages", id), {
    status: "active",
    blockedAt: null,
    blockedReason: null,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBusinessPage(id: string) {
  await updateDoc(doc(db, "businessPages", id), {
    status: "deleted",
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// ---------- Claims ----------

export async function getClaimsByUser(userDocId: string): Promise<Claim[]> {
  const q = query(
    collection(db, "claims"),
    where("userId", "==", userDocId),
    orderBy("createdAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Claim);
}

export async function getAllClaims(): Promise<Claim[]> {
  const snap = await getDocs(
    query(collection(db, "claims"), orderBy("createdAt", "desc")),
  );
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Claim);
}

export async function resolveClaim(
  claimId: string,
  status: "accepted" | "refused",
  adminId: string,
  decisionReason?: string,
) {
  await updateDoc(doc(db, "claims", claimId), {
    status,
    resolvedAt: serverTimestamp(),
    resolvedBy: adminId,
    decisionReason: decisionReason ?? null,
  });
}

// ---------- Logs ----------

export async function logAdminAction(
  adminId: string,
  action: AdminAction,
  targetType: AdminLog["targetType"],
  targetId: string,
  extra?: {
    targetRole?: AdminLog["targetRole"];
    businessPageType?: AdminLog["businessPageType"];
    reason?: string;
    details?: Record<string, unknown>;
  },
) {
  await addDoc(collection(db, "adminLogs"), {
    adminId,
    action,
    targetType,
    targetId,
    targetRole: extra?.targetRole ?? null,
    businessPageType: extra?.businessPageType ?? null,
    reason: extra?.reason ?? null,
    details: extra?.details ?? {},
    timestamp: serverTimestamp(),
  });
}

export async function getAdminLogs(): Promise<AdminLog[]> {
  const snap = await getDocs(
    query(collection(db, "adminLogs"), orderBy("timestamp", "desc")),
  );
  return snap.docs.map((d) => ({ logId: d.id, ...d.data() }) as AdminLog);
}
