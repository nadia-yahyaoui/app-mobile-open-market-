// review.ts
export interface Review {
  reviewId: string;
  orderId: string;
  clientId: string;
  businessProfileId: string;
  rating: number; // 1..5
  comment: string;
  createdAt: Date;
}
