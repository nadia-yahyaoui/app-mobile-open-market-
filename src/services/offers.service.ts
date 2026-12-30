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
  updateDoc,
  where,
} from "firebase/firestore";
import { Offer } from "../types/offer";
import { db } from "./firebase";

const sub = (pageId: string) =>
  collection(db, "businessPages", pageId, "offers");

export async function getOffersByPage(pageId: string): Promise<Offer[]> {
  const q = query(sub(pageId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(
    (d) =>
      ({
        offerId: d.id,
        businessPageId: pageId,
        ...d.data(),
      }) as Offer,
  );
}

export async function getOffer(
  pageId: string,
  offerId: string,
): Promise<Offer | null> {
  const snap = await getDoc(doc(sub(pageId), offerId));
  return snap.exists()
    ? ({
        offerId: snap.id,
        businessPageId: pageId,
        ...snap.data(),
      } as Offer)
    : null;
}

/**
 * Récupère une offre par son ID, où qu'elle soit dans les sous-collections
 * "businessPages/{pageId}/offers/{offerId}".
 */
export async function getOfferById(id: string): Promise<Offer | null> {
  const q = query(
    collectionGroup(db, "offers"),
    where("__name__", "==", doc(db, "offers", id)),
  );
  // Note: "__name__" n'est pas fiable sur collectionGroup avec un path complet.
  // On utilise donc une recherche par ID sur le collectionGroup.
  const snap = await getDocs(collectionGroup(db, "offers"));
  const found = snap.docs.find((d) => d.id === id);
  if (!found) return null;
  const data = found.data();
  return {
    offerId: found.id,
    businessPageId: found.ref.parent.parent?.id || data.businessPageId,
    ...data,
  } as Offer;
}

/**
 * Alias utilisé par l'écran (visitor)/business-page/[pageId].tsx
 */
export const getOffersByBusinessPage = getOffersByPage;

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
  const q = query(collectionGroup(db, "offers"));
  const snap = await getDocs(q);

  const allOffers = snap.docs
    .map((d) => {
      const data = d.data();
      return {
        offerId: d.id,
        businessPageId: d.ref.parent.parent?.id || data.businessPageId,
        ...data,
      } as Offer;
    })
    .filter((offer) => offer.isAvailable !== false);

  return allOffers.slice(0, max);
}
