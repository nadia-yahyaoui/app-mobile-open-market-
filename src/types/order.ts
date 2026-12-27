export type OrderStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "in_progress"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "unpaid"
  | "pending_confirmation"
  | "paid"
  | "refunded";

export type PaymentMethod = "manual_cash" | "manual_transfer" | "manual_other";

export interface OrderItem {
  itemId: string;
  itemType: "product" | "service";
  name: string;
  unitPrice: number;
  quantity: number;
  imageURL?: string;
}

export interface Order {
  orderId: string;
  clientId: string;
  businessProfileId: string;
  ownerUserId: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  deliveryAddress?: { city: string; street: string; zipCode: string };
  clientNote?: string;
  businessNote?: string;
  invoiceId?: string;
  createdAt: Date;
  acceptedAt?: Date;
  completedAt?: Date;
  updatedAt: Date;
}

export interface StatusHistoryEntry {
  status: OrderStatus;
  changedBy: string;
  note?: string;
  timestamp: Date;
}
