import { useQuery } from '@tanstack/react-query';
import { getCourtsByClub, getCourtById, getAvailability } from '../api/courts';

export function useCourts(clubId: string) {
  return useQuery({
    queryKey: ['courts', clubId],
    queryFn: () => getCourtsByClub(clubId),
    enabled: !!clubId,
  });
}

export function useCourt(id: string) {
  return useQuery({
    queryKey: ['court', id],
    queryFn: () => getCourtById(id),
    enabled: !!id,
  });
}

export function useAvailability(courtId: string, date: string) {
  return useQuery({
    queryKey: ['availability', courtId, date],
    queryFn: () => getAvailability(courtId, date),
    enabled: !!courtId && !!date,
  });
}
