import { useMutation, useQueryClient } from '@tanstack/react-query';
import { joinSplitBooking } from '../api/payments';
import { toast } from 'sonner';

export function useJoinGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ code }: { code: string; userId?: string }) =>
      joinSplitBooking(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Te-ai alăturat rezervării cu succes!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Eroare la alăturarea la grup');
    },
  });
}

// Handled inline in BookingFlow via createPaymentIntent
export function useCreateGroupBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (_: unknown) => ({ code: '', bookingId: '' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useGroupBookingByCode(_code: string) {
  return { data: null, isLoading: false, error: null };
}
