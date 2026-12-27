export const ROLES = {
  CLIENT: "client",
  ENTREPRENEUR: "entrepreneur",
  ADMIN: "admin",
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];
