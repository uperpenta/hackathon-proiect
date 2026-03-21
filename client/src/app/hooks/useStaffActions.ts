import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateBookingStatus } from '../api/bookings';
import { markAsPaid } from '../api/payments';
import type { Booking } from '../types';

export function useCheckIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => 
      updateBookingStatus(bookingId, 'confirmed'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useMarkComplete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => 
      updateBookingStatus(bookingId, 'completed'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => markAsPaid(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useUpdateStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Booking['status'] }) => 
      updateBookingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

// Main hook that exports all staff actions
export function useStaffActions() {
  const checkIn = useCheckIn();
  const markComplete = useMarkComplete();
  const confirmPayment = useConfirmPayment();
  const updateStatus = useUpdateStatus();

  return {
    checkIn,
    markComplete,
    confirmPayment,
    updateStatus,
  };
}
