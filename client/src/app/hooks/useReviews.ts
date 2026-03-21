import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReviews, submitReview } from '../api/reviews';
import type { Review } from '../types';

type CreateReviewInput = Omit<Review, 'id' | 'createdAt'> & {
  createdAt?: Date;
};

export function useReviews(clubId: string) {
  return useQuery({
    queryKey: ['reviews', clubId],
    queryFn: () => getReviews(clubId),
    enabled: !!clubId,
  });
}

export function useSubmitReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (review: CreateReviewInput) => submitReview(review),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.clubId] });
      queryClient.invalidateQueries({ queryKey: ['club', variables.clubId] });
    },
  });
}
