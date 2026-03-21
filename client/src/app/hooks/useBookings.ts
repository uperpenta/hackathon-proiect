import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getMyBookings,
  getBookingById,
  cancelBooking,
  mapApiBookingToBooking,
} from '../api/bookings';

export function useBookings(_userId?: string) {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: async () => {
      const apiBookings = await getMyBookings();
      return apiBookings.map(mapApiBookingToBooking);
    },
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: async () => {
      const apiBooking = await getBookingById(id);
      return mapApiBookingToBooking(apiBooking);
    },
    enabled: !!id,
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

// Kept for compatibility — booking creation is now handled via createPaymentIntent in BookingFlow
export function useCreateBooking() {
  return useMutation({ mutationFn: async () => ({ id: '' }) });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (_params: { id: string; status: string }) => {},
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useProcessPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (_params: { bookingId: string; amount: number; method: string }) => {},
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}
