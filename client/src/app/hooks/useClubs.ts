import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getClubs, getClubById } from '../api/clubs';

export function useClubs(filters?: { city?: string }) {
  return useQuery({
    queryKey: ['clubs', filters],
    queryFn: () => getClubs(filters),
  });
}

export function useClub(id: string) {
  return useQuery({
    queryKey: ['club', id],
    queryFn: () => getClubById(id),
    enabled: !!id,
  });
}
