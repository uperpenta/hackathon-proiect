import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createClub, getClubs, getClubById, type CreateClubInput } from '../api/clubs';
import { createCourtsForClub, type CreateCourtInput } from '../api/courts';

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

interface CreateClubWithCourtsInput {
  club: CreateClubInput;
  courts: CreateCourtInput[];
}

export function useCreateClubWithCourts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ club, courts }: CreateClubWithCourtsInput) => {
      const createdClub = await createClub(club);
      const createdCourts = await createCourtsForClub(createdClub.id, courts);

      return { club: createdClub, courts: createdCourts };
    },
    onSuccess: ({ club }) => {
      queryClient.invalidateQueries({ queryKey: ['clubs'] });
      queryClient.invalidateQueries({ queryKey: ['club', club.id] });
      queryClient.invalidateQueries({ queryKey: ['courts', club.id] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
    },
  });
}
