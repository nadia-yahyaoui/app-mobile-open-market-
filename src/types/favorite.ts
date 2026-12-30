export type FavoriteType = "business_page" | "product" | "service";

export interface Favorite {
  favoriteId: string;
  clientId: string;
  type: FavoriteType;
  businessPageId: string;
  offerId?: string;
  createdAt: Date;
}
