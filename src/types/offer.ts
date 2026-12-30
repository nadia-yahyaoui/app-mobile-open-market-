export type OfferType = "product" | "service";

export interface Offer {
  offerId: string;
  businessPageId: string;
  offerType: OfferType;
  name: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  stock?: number; // produit
  duration?: number; // service (minutes)
  images?: string[];
  isAvailable?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
