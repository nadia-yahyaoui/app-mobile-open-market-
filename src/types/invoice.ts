export interface Invoice {
  invoiceId: string;
  orderId: string;
  clientId: string;
  businessProfileId: string;
  ownerUserId: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  issuedAt: Date;
  sentToClient: boolean;
  sentAt?: Date;
}
