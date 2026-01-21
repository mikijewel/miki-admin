import type { User } from './user';

export interface Review {
  _id: string;
  productId: { _id: string; name: string ,productId: string};
  userId: User;
  orderId: {
    _id: string;
    orderId: string;
  };
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReviewRequest {
  productId: string;
  userId: string;
  orderId: string;
  rating: number;
  comment: string;
}

export interface GetReviewsResponse {
  success: boolean;
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
