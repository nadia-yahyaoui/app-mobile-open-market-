import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { BusinessPage } from "../types/business-page";
import { db } from "./firebase";

const COL = "businessPages";

export async function getUserBusinessPages(
  userId: string,
): Promise<BusinessPage[]> {
  // 1. Requête sans orderBy pour éviter l'index Firestore
  const q = query(collection(db, COL), where("ownerUserId", "==", userId));

  const snap = await getDocs(q);
  const pages = snap.docs.map(
    (d) => ({ businessPageId: d.id, ...d.data() }) as BusinessPage,
  );

  // 2. Tri côté client (du plus récent au plus ancien)
  return pages.sort((a, b) => {
    const dateA = a.createdAt
      ? new Date((a.createdAt as any).toDate?.() || a.createdAt).getTime()
      : 0;
    const dateB = b.createdAt
      ? new Date((b.createdAt as any).toDate?.() || b.createdAt).getTime()
      : 0;
    return dateB - dateA;
  });
}

export async function getBusinessPage(
  id: string,
): Promise<BusinessPage | null> {
  const snap = await getDoc(doc(db, COL, id));
  return snap.exists()
    ? ({ businessPageId: snap.id, ...snap.data() } as BusinessPage)
    : null;
}

export async function createBusinessPage(
  data: Omit<
    BusinessPage,
    "businessPageId" | "createdAt" | "updatedAt" | "invoiceSequence"
  >,
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    invoiceSequence: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateBusinessPage(
  id: string,
  data: Partial<BusinessPage>,
) {
  await updateDoc(doc(db, COL, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBusinessPage(id: string) {
  await deleteDoc(doc(db, COL, id));
}

export async function getTopBusinessPages(
  type: "product_seller" | "service_provider",
  max = 10,
): Promise<BusinessPage[]> {
  // Requête sans orderBy pour éviter l'index
  const q = query(
    collection(db, COL),
    where("type", "==", type),
    where("status", "==", "active"),
  );

  const snap = await getDocs(q);
  const pages = snap.docs.map(
    (d) => ({ businessPageId: d.id, ...d.data() }) as BusinessPage,
  );

  // Tri côté client par rating décroissant
  return pages.sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, max);
}

/** Soft delete : place la page dans la corbeille pendant 30 jours */
export async function softDeleteBusinessPage(pageId: string) {
  await updateDoc(doc(db, COL, pageId), {
    status: "deleted",
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Restaure une page depuis la corbeille (avant 30 jours) */
export async function restoreBusinessPage(pageId: string) {
  await updateDoc(doc(db, COL, pageId), {
    status: "active",
    deletedAt: null,
    updatedAt: serverTimestamp(),
  });
}

/** Suppression définitive (manuelle ou après 30 jours) */
export async function hardDeleteBusinessPage(pageId: string) {
  // 1. Supprimer toutes les offres de la page
  const offersSnap = await getDocs(collection(db, COL, pageId, "offers"));
  const batch = writeBatch(db);
  offersSnap.docs.forEach((d) => batch.delete(d.ref));
  await batch.commit();

  // 2. Supprimer la page elle-même
  await deleteDoc(doc(db, COL, pageId));
}

/**
 * Purge les pages supprimées depuis plus de 30 jours.
 * À appeler au chargement de la liste des pages (fallback si pas de Cloud Function).
 */
export async function purgeExpiredDeletedPages(ownerUserId: string) {
  const q = query(
    collection(db, COL),
    where("ownerUserId", "==", ownerUserId),
    where("status", "==", "deleted"),
  );
  const snap = await getDocs(q);
  const now = Date.now();
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

  for (const d of snap.docs) {
    const data = d.data() as any;
    const deletedAt = data.deletedAt?.toDate?.() ?? data.deletedAt;
    if (deletedAt && now - new Date(deletedAt).getTime() > THIRTY_DAYS) {
      await hardDeleteBusinessPage(d.id);
    }
  }
}

export const getBusinessPageById = getBusinessPage;
