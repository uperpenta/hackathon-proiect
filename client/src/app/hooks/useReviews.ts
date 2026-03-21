import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getReviews, submitReview } from '../api/reviews';
import type { Review } from '../types';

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
    mutationFn: (review: Pick<Review, 'clubId' | 'rating' | 'comment'>) =>
      submitReview(review),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.clubId] });
      queryClient.invalidateQueries({ queryKey: ['club', variables.clubId] });
    },
  });
}
