export type UserRole = "client" | "entrepreneur" | "admin";
export type UserStatus = "active" | "blocked";

export interface UserAddress {
  city: string;
  street: string;
  zipCode: string;
  country: string;
}

export interface User {
  uid: string;
  email: string;
  phone: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
  blockedAt?: Date;
  blockedReason?: string;
  fcmToken?: string;
  address?: UserAddress;
}
