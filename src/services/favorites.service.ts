import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";

import { Favorite, FavoriteType } from "../types/favorite";
import { db } from "./firebase";

const favoritesCol = collection(db, "favorites");

/**
 * Récupérer tous les favoris d'un client.
 * Les anciens favoris sans type sont considérés
 * comme des profils professionnels.
 */
export async function getFavoritesByClient(
  clientId: string,
): Promise<Favorite[]> {
  const q = query(favoritesCol, where("clientId", "==", clientId));

  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data();

    return {
      favoriteId: d.id,
      clientId: data.clientId,
      type: data.type || "business_page",
      businessPageId: data.businessPageId,
      offerId: data.offerId,
      createdAt: data.createdAt?.toDate?.() ?? new Date(),
    } as Favorite;
  });
}

/**
 * Ajouter un favori sans créer de doublon.
 */
export async function addFavorite(
  clientId: string,
  type: FavoriteType,
  businessPageId: string,
  offerId?: string,
): Promise<void> {
  if (!clientId || !businessPageId) {
    throw new Error("Informations du favori invalides.");
  }

  if (type !== "business_page" && !offerId) {
    throw new Error("L'identifiant de l'offre est obligatoire.");
  }

  const q = query(
    favoritesCol,
    where("clientId", "==", clientId),
    where("type", "==", type),
    where("businessPageId", "==", businessPageId),
    ...(offerId ? [where("offerId", "==", offerId)] : []),
  );

  const existing = await getDocs(q);

  if (!existing.empty) return;

  const favoriteId =
    type === "business_page"
      ? `${clientId}_${businessPageId}`
      : `${clientId}_${type}_${offerId}`;

  const favoriteRef = doc(favoritesCol, favoriteId);

  await setDoc(favoriteRef, {
    favoriteId,
    clientId,
    type,
    businessPageId,
    ...(offerId ? { offerId } : {}),
    createdAt: serverTimestamp(),
  });
}

/**
 * Supprimer un favori.
 */
export async function removeFavorite(
  clientId: string,
  type: FavoriteType,
  businessPageId: string,
  offerId?: string,
): Promise<void> {
  const conditions = [
    where("clientId", "==", clientId),
    where("businessPageId", "==", businessPageId),
  ];

  const q = query(favoritesCol, ...conditions);
  const snap = await getDocs(q);

  const matchingDocs = snap.docs.filter((d) => {
    const data = d.data();
    const favoriteType = data.type || "business_page";

    return (
      favoriteType === type &&
      (type === "business_page" || data.offerId === offerId)
    );
  });

  await Promise.all(matchingDocs.map((d) => deleteDoc(d.ref)));
}
