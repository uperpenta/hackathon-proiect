import type { Review } from '../types';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let mockReviews: Review[] = [
  {
    id: 'review-1',
    clubId: 'club-1',
    userId: '1',
    userName: 'Alex Popescu',
    rating: 5,
    comment: 'Terenuri excelente și personal foarte amabil. Recomand cu încredere!',
    createdAt: new Date('2026-03-15T14:30:00'),
    courtName: 'Teren 1',
  },
  {
    id: 'review-2',
    clubId: 'club-1',
    userId: '2',
    userName: 'Maria Ion',
    rating: 4,
    comment: 'Foarte bun, singura problemă e că uneori e foarte aglomerat.',
    createdAt: new Date('2026-03-10T11:20:00'),
  },
];

export const getReviews = async (clubId: string): Promise<Review[]> => {
  await delay(400);
  return mockReviews.filter(r => r.clubId === clubId);
};

export const submitReview = async (
  review: Omit<Review, 'id' | 'createdAt'> & { createdAt?: Date },
): Promise<Review> => {
  await delay(500);
  
  const newReview: Review = {
    ...review,
    id: `review-${Date.now()}`,
    createdAt: review.createdAt ?? new Date(),
  };
  
  mockReviews.push(newReview);
  return newReview;
};
