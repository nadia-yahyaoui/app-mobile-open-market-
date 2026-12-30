export type AdminAction =
  | "block_user"
  | "unblock_user"
  | "delete_user"
  | "block_business_page"
  | "unblock_business_page"
  | "delete_business_page"
  | "resolve_claim_accept"
  | "resolve_claim_refuse"
  | "login";

export interface AdminLog {
  logId: string;
  adminId: string;
  action: AdminAction;
  targetType: "user" | "businessPage" | "claim" | "order";
  targetId: string;
  targetRole?: "client" | "entrepreneur" | "admin";
  businessPageType?: "service_provider" | "product_seller";
  reason?: string;
  details?: Record<string, unknown>;
  timestamp: Date;
}
