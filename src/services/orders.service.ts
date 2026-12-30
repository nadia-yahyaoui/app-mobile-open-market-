import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { Order, OrderStatus } from "../types/order";
import { db } from "./firebase";

const COL = "orders";

export async function createOrder(
  data: Omit<Order, "orderId" | "createdAt" | "updatedAt">,
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getOrder(orderId: string): Promise<Order | null> {
  const snap = await getDoc(doc(db, COL, orderId));
  return snap.exists() ? ({ orderId: snap.id, ...snap.data() } as Order) : null;
}

export const getOrderById = async (id: string) => {
  const snap = await getDoc(doc(db, "orders", id));
  return { orderId: snap.id, ...snap.data() } as Order;
};

export async function getClientOrders(clientId: string): Promise<Order[]> {
  const q = query(
    collection(db, COL),
    where("clientId", "==", clientId),
    orderBy("createdAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ orderId: d.id, ...d.data() }) as Order);
}

export async function getPageOrders(
  pageId: string,
  ownerUserId: string,
): Promise<Order[]> {
  const q = query(
    collection(db, COL),
    where("ownerUserId", "==", ownerUserId),
    orderBy("createdAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ orderId: d.id, ...d.data() }) as Order)
    .filter(
      (o) =>
        o.businessPageId === pageId || (o as any).businessPageId === pageId,
    );
}

export async function getOwnerOrders(ownerUserId: string): Promise<Order[]> {
  const q = query(
    collection(db, COL),
    where("ownerUserId", "==", ownerUserId),
    orderBy("createdAt", "desc"),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ orderId: d.id, ...d.data() }) as Order);
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  changedBy: string,
  note?: string,
) {
  const batch = writeBatch(db);
  batch.update(doc(db, COL, orderId), {
    status,
    updatedAt: serverTimestamp(),
    ...(status === "accepted" ? { acceptedAt: serverTimestamp() } : {}),
    ...(status === "completed" ? { completedAt: serverTimestamp() } : {}),
  });

  const historyRef = doc(collection(db, COL, orderId, "statusHistory"));
  batch.set(historyRef, {
    status,
    changedBy,
    note: note ?? null,
    timestamp: serverTimestamp(),
  });

  await batch.commit();
}

export async function updatePayment(
  orderId: string,
  paymentStatus: Order["paymentStatus"],
  paymentReference?: string,
) {
  await updateDoc(doc(db, COL, orderId), {
    paymentStatus,
    ...(paymentReference ? { paymentReference } : {}),
    updatedAt: serverTimestamp(),
  });
}
