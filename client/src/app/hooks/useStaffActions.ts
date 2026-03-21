import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Booking } from '../types';

// No real API endpoints exist for staff actions yet — these are no-op stubs.
const noop = async (..._args: unknown[]) => {};

export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (_bookingId: string) => noop(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useMarkComplete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (_bookingId: string) => noop(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (_bookingId: string) => noop(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useUpdateStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (_params: { id: string; status: Booking['status'] }) => noop(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useStaffActions() {
  return {
    checkIn: useCheckIn(),
    markComplete: useMarkComplete(),
    confirmPayment: useConfirmPayment(),
    updateStatus: useUpdateStatus(),
  };
}
