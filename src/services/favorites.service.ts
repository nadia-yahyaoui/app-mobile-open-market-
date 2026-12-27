import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    query,
    serverTimestamp,
    where
} from "firebase/firestore";
import { Favorite } from "../types/favorite";
import { db } from "./firebase";

export async function addFavorite(clientId: string, businessProfileId: string) {
  // éviter les doublons
  const existing = await getDocs(
    query(
      collection(db, "favorites"),
      where("clientId", "==", clientId),
      where("businessProfileId", "==", businessProfileId),
    ),
  );
  if (!existing.empty) return;
  await addDoc(collection(db, "favorites"), {
    clientId,
    businessProfileId,
    createdAt: serverTimestamp(),
  });
}

export async function removeFavorite(
  clientId: string,
  businessProfileId: string,
) {
  const snap = await getDocs(
    query(
      collection(db, "favorites"),
      where("clientId", "==", clientId),
      where("businessProfileId", "==", businessProfileId),
    ),
  );
  for (const d of snap.docs) await deleteDoc(doc(db, "favorites", d.id));
}

export async function getClientFavorites(
  clientId: string,
): Promise<Favorite[]> {
  const snap = await getDocs(
    query(collection(db, "favorites"), where("clientId", "==", clientId)),
  );
  return snap.docs.map((d) => ({ favoriteId: d.id, ...d.data() }) as Favorite);
}
