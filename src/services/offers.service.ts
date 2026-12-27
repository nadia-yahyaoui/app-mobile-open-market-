import {
  addDoc,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { Offer } from "../types/offer";
import { db } from "./firebase";

const sub = (pageId: string) =>
  collection(db, "businessPages", pageId, "offers");

export async function getOffersByPage(pageId: string): Promise<Offer[]> {
  const q = query(sub(pageId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ offerId: d.id, ...d.data() }) as Offer);
}

export async function getOffer(
  pageId: string,
  offerId: string,
): Promise<Offer | null> {
  const snap = await getDoc(doc(sub(pageId), offerId));
  return snap.exists() ? ({ offerId: snap.id, ...snap.data() } as Offer) : null;
}

export async function createOffer(
  pageId: string,
  data: Omit<Offer, "offerId" | "createdAt" | "updatedAt" | "businessPageId">,
): Promise<string> {
  const ref = await addDoc(sub(pageId), {
    ...data,
    businessPageId: pageId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateOffer(
  pageId: string,
  offerId: string,
  data: Partial<Offer>,
) {
  await updateDoc(doc(sub(pageId), offerId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteOffer(pageId: string, offerId: string) {
  await deleteDoc(doc(sub(pageId), offerId));
}

// Catalogue public : toutes les offres disponibles
export async function getAvailableOffers(max = 50): Promise<Offer[]> {
  // 1. On récupère TOUTES les offres (sans filtre)
  const q = query(collectionGroup(db, "offers"));
  const snap = await getDocs(q);

  // 2. On filtre côté client
  const allOffers = snap.docs
    .map((d) => {
      const data = d.data();
      return {
        offerId: d.id,
        businessPageId: d.ref.parent.parent?.id || data.businessPageId,
        ...data,
      } as Offer;
    })
    .filter((offer) => offer.isAvailable === true); // <-- Filtre local

  // 3. On limite le nombre de résultats
  return allOffers.slice(0, max);
}
