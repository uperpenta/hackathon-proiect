import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPublicClubs,
  getAdminClubs,
  createClub,
  type CreateClubInput,
  type ApiClub,
  type PublicClub,
} from '../api/clubs';
import { createCourt } from '../api/courts';
import type { Club } from '../types';

function mapToClub(api: ApiClub | PublicClub): Club {
  const isFull = 'basePricePerHour' in api;
  const full = isFull ? (api as ApiClub) : null;
  return {
    id: api.id.toString(),
    name: api.name,
    city: api.city,
    address: full?.address ?? '',
    description: full?.description ?? '',
    imageUrl: undefined,
    rating: 0,
    reviewCount: 0,
    pricePerHour: full ? parseFloat(full.basePricePerHour) : 0,
    latitude: (api as PublicClub).latitude,
    longitude: (api as PublicClub).longitude,
  };
}

export function useClubs(filters?: { city?: string }) {
  return useQuery({
    queryKey: ['clubs', filters],
    queryFn: async () => {
      const clubs = await getPublicClubs();
      const filtered = filters?.city
        ? clubs.filter((c) =>
            c.city.toLowerCase().includes(filters.city!.toLowerCase()),
          )
        : clubs;
      return filtered.map(mapToClub);
    },
  });
}

export function useClub(id: string) {
  return useQuery({
    queryKey: ['club', id],
    queryFn: async () => {
      // Admin clubs have more detail; try those first
      const adminClubs = await getAdminClubs().catch(() => [] as ApiClub[]);
      const found = adminClubs.find((c) => c.id.toString() === id);
      if (found) return mapToClub(found);

      // Fall back to public map endpoint
      const publicClubs = await getPublicClubs();
      const pub = publicClubs.find((c) => c.id.toString() === id);
      if (pub) return mapToClub(pub);

      throw new Error('Club not found');
    },
    enabled: !!id,
  });
}

export function useAdminClubs() {
  return useQuery({
    queryKey: ['adminClubs'],
    queryFn: () => getAdminClubs(),
  });
}

export function useCreateClubWithCourts() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      club,
      courts,
    }: {
      club: CreateClubInput;
      courts: Array<{ indoor: boolean }>;
    }) => {
      const createdClub = await createClub(club);
      const createdCourts = await Promise.all(
        courts.map((court) => createCourt(createdClub.id, court)),
      );
      return { club: createdClub, courts: createdCourts };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clubs'] });
      queryClient.invalidateQueries({ queryKey: ['adminClubs'] });
      queryClient.invalidateQueries({ queryKey: ['adminStats'] });
    },
  });
}
