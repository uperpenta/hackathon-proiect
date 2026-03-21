import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getBookings, 
  getBookingById, 
  createBooking, 
  cancelBooking, 
  updateBookingStatus 
} from '../api/bookings';
import { mockPay } from '../api/payments';
import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import type { Booking } from '../types';

export function useBookings(userId?: string) {
  return useQuery({
    queryKey: ['bookings', userId],
    queryFn: () => getBookings(userId),
  });
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => getBookingById(id),
    enabled: !!id,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<Booking, 'id'>) => createBooking(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => cancelBooking(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Booking['status'] }) => 
      updateBookingStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useProcessPayment() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ bookingId, amount, method }: { bookingId: string; amount: number; method: string }) =>
      mockPay(bookingId, amount),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Plata a fost procesată cu succes!');
      
      // Navigate to profile to see the booking
      setTimeout(() => {
        navigate('/profile');
      }, 1000);
    },
    onError: () => {
      toast.error('Eroare la procesarea plății');
    },
  });
}