export type BusinessPageType = "service_provider" | "product_seller";
export type BusinessPageStatus = "active" | "blocked" | "deleted";

export interface BusinessPage {
  businessPageId: string;
  ownerUserId: string;
  type: BusinessPageType;
  businessName: string;
  description: string;
  logoURL?: string;
  coverURL?: string;
  categories: string[];
  city: string;
  phone: string;
  email: string;
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    whatsapp?: string;
  };
  isVerified: boolean;
  rating: number;
  reviewCount: number;
  orderCount: number;
  status: BusinessPageStatus;
  isDefault: boolean;
  invoiceSequence: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}
