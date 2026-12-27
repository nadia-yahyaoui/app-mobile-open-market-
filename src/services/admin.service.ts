import {
    addDoc,
    collection,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc
} from "firebase/firestore";
import { AdminAction, AdminLog } from "../types/admin-log";
import { User } from "../types/user";
import { db } from "./firebase";

export async function getAllUsers(): Promise<User[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }) as User);
}

export async function blockUser(uid: string, reason?: string) {
  await updateDoc(doc(db, "users", uid), {
    status: "blocked",
    blockedAt: serverTimestamp(),
    blockedReason: reason ?? null,
    updatedAt: serverTimestamp(),
  });
}

export async function unblockUser(uid: string) {
  await updateDoc(doc(db, "users", uid), {
    status: "active",
    blockedAt: null,
    blockedReason: null,
    updatedAt: serverTimestamp(),
  });
}

export async function logAdminAction(
  adminId: string,
  action: AdminAction,
  targetType: AdminLog["targetType"],
  targetId: string,
  details?: Record<string, unknown>,
) {
  await addDoc(collection(db, "adminLogs"), {
    adminId,
    action,
    targetType,
    targetId,
    details: details ?? {},
    timestamp: serverTimestamp(),
  });
}

export async function getAdminLogs(): Promise<AdminLog[]> {
  const snap = await getDocs(
    query(collection(db, "adminLogs"), orderBy("timestamp", "desc")),
  );
  return snap.docs.map((d) => ({ logId: d.id, ...d.data() }) as AdminLog);
}
