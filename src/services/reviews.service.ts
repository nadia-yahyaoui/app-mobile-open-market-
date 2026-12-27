import {
    addDoc,
    collection,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    where,
} from "firebase/firestore";
import { Review } from "../types/review";
import { db } from "./firebase";

export async function addReview(data: Omit<Review, "reviewId" | "createdAt">) {
  await addDoc(collection(db, "reviews"), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function getProfileReviews(profileId: string): Promise<Review[]> {
  const snap = await getDocs(
    query(
      collection(db, "reviews"),
      where("businessProfileId", "==", profileId),
      orderBy("createdAt", "desc"),
    ),
  );
  return snap.docs.map((d) => ({ reviewId: d.id, ...d.data() }) as Review);
}
