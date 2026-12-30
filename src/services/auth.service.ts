//openmarket\src\services\auth.service.ts
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { UserAddress, UserRole } from "../types/user";
import { auth, db } from "./firebase";

interface RegisterPayload {
  email: string;
  password: string;
  displayName: string;
  phone: string;
  role: UserRole;
  address: UserAddress; // <-- Ajouté
  photoURL?: string;
}

export async function registerUser(payload: RegisterPayload) {
  const { email, password, displayName, phone, role, address, photoURL } =
    payload;
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });

  await setDoc(doc(db, "users", cred.user.uid), {
    uid: cred.user.uid,
    email,
    phone,
    displayName,
    photoURL: photoURL || null,
    role,
    status: "active",
    address,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return cred.user;
}

export async function loginUser(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}
