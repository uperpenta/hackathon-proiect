import { apiGet, apiPost, apiRequest } from '../lib/api-client';
import type { Review } from '../types';

interface ApiReview {
  id: number;
  userId: string;
  userName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

function toReview(r: ApiReview, clubId: string): Review {
  return {
    id: String(r.id),
    clubId,
    userId: r.userId,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment ?? '',
    createdAt: new Date(r.createdAt),
  };
}

export const getReviews = async (clubId: string): Promise<Review[]> => {
  const data = await apiGet<ApiReview[]>(`/reviews/clubs/${clubId}`);
  return data.map((r) => toReview(r, clubId));
};

export const submitReview = async (
  review: Pick<Review, 'clubId' | 'rating' | 'comment'>,
): Promise<Review> => {
  const data = await apiPost<ApiReview>('/reviews', {
    clubId: Number(review.clubId),
    rating: review.rating,
    comment: review.comment,
  });
  return toReview(data, review.clubId);
};

export const deleteReview = async (reviewId: string): Promise<void> => {
  await apiRequest(`/reviews/${reviewId}`, { method: 'DELETE' });
};
