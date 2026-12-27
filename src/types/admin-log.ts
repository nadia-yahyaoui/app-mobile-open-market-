// admin-log.ts
export type AdminAction =
  | "block_user"
  | "unblock_user"
  | "block_business_profile"
  | "unblock_business_profile"
  | "login"
  | "delete_content";

export interface AdminLog {
  logId: string;
  adminId: string;
  action: AdminAction;
  targetType: "user" | "businessProfile" | "order";
  targetId: string;
  details?: Record<string, unknown>;
  timestamp: Date;
}
