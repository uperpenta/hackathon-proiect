import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createGroupBooking, joinByCode, getGroupBooking } from '../api/groups';
import { toast } from 'sonner';
import type { Booking } from '../types';

interface CreateGroupBookingParams {
  bookingData: Omit<Booking, 'id' | 'groupCode'>;
  maxParticipants: number;
}

export function useCreateGroupBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: CreateGroupBookingParams) => createGroupBooking(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['availability'] });
      toast.success('Rezervare de grup creată cu succes!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Eroare la crearea rezervării de grup');
    },
  });
}

export function useJoinGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ code, userId }: { code: string; userId: string }) => 
      joinByCode(code, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      toast.success('Te-ai alăturat rezervării de grup cu succes!');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Eroare la alăturarea la grup');
    },
  });
}

export function useGroupBookingByCode(code: string) {
  return useQuery({
    queryKey: ['group', code],
    queryFn: () => getGroupBooking(code),
    enabled: !!code && code.length >= 6,
    retry: false,
  });
}
