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
  where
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
