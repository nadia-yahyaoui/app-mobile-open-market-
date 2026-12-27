import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    increment,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from "firebase/firestore";
import { Invoice } from "../types/invoice";
import { db } from "./firebase";

const COL = "invoices";

export async function createInvoice(
  profileId: string,
  data: Omit<Invoice, "invoiceId" | "invoiceNumber" | "issuedAt">,
): Promise<Invoice> {
  const profileRef = doc(db, "businessProfiles", profileId);
  const profileSnap = await getDoc(profileRef);
  if (!profileSnap.exists()) throw new Error("Profil introuvable");

  const seq = (profileSnap.data().invoiceSequence ?? 0) + 1;
  await updateDoc(profileRef, { invoiceSequence: increment(1) });

  const year = new Date().getFullYear();
  const invoiceNumber = `INV-${profileId.slice(0, 6)}-${year}-${String(seq).padStart(6, "0")}`;

  const ref = await addDoc(collection(db, COL), {
    ...data,
    invoiceNumber,
    issuedAt: serverTimestamp(),
  });

  return {
    invoiceId: ref.id,
    invoiceNumber,
    issuedAt: new Date(),
    ...data,
  } as Invoice;
}

export async function getClientInvoices(clientId: string): Promise<Invoice[]> {
  const q = query(
    collection(db, COL),
    where("clientId", "==", clientId),
    orderBy("issuedAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ invoiceId: d.id, ...d.data() }) as Invoice);
}

export async function getProfileInvoices(
  profileId: string,
): Promise<Invoice[]> {
  const q = query(
    collection(db, COL),
    where("businessProfileId", "==", profileId),
    orderBy("issuedAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ invoiceId: d.id, ...d.data() }) as Invoice);
}

export async function markInvoiceSent(invoiceId: string) {
  await updateDoc(doc(db, COL, invoiceId), {
    sentToClient: true,
    sentAt: serverTimestamp(),
  });
}
