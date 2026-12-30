export type ClaimStatus = "pending" | "accepted" | "refused";

export interface Claim {
  id: string;
  userId: string; // ID du doc users concerné (ex: "client_1")
  userName?: string;
  userEmail?: string;
  subject: string;
  reason: string;
  status: ClaimStatus;
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string; // adminId
  decisionReason?: string;
}
