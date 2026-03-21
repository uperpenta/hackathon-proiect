import { useQuery } from '@tanstack/react-query';
import { getAdminClubs, getClubCourts, type ApiCourt } from '../api/clubs';
import { apiGet } from '../lib/api-client';
import type { Court } from '../types';

export interface CourtAvailabilityEntry {
  courtId: number;
  bookedHours: number;
  availability: 'available' | 'busy' | 'unavailable';
}

function mapApiCourtToCourt(api: ApiCourt): Court {
  return {
    id: api.id.toString(),
    clubId: api.clubId.toString(),
    name: api.indoor ? 'Teren Indoor' : 'Teren Outdoor',
    type: api.indoor ? 'indoor' : 'outdoor',
    surface: 'glass',
    available: true,
  };
}

export function useCourts(clubId: string) {
  return useQuery({
    queryKey: ['courts', clubId],
    queryFn: async () => {
      const courts = await getClubCourts(clubId);
      return courts.map(mapApiCourtToCourt);
    },
    enabled: !!clubId,
  });
}

export function useCourt(id: string) {
  return useQuery({
    queryKey: ['court', id],
    queryFn: async () => {
      const clubs = await getAdminClubs();
      for (const club of clubs) {
        const found = club.courts?.find((c) => c.id.toString() === id);
        if (found) return mapApiCourtToCourt(found);
      }
      // Minimal fallback for public users (no public court endpoint)
      return {
        id,
        clubId: '',
        name: `Teren #${id}`,
        type: 'indoor' as const,
        surface: 'glass' as const,
        available: true,
      };
    },
    enabled: !!id,
  });
}

// No real availability endpoint — generate hourly slots for the UI
export function useAvailability(courtId: string, date: string) {
  return useQuery({
    queryKey: ['availability', courtId, date],
    queryFn: async () => {
      const hours = Array.from({ length: 15 }, (_, i) => i + 8); // 08:00–22:00
      return hours.map((hour) => ({
        time: `${hour.toString().padStart(2, '0')}:00`,
        available: Math.random() > 0.3,
        courtId,
      }));
    },
    enabled: !!courtId && !!date,
  });
}

export function useCourtAvailability(clubId: string, date: string) {
  return useQuery({
    queryKey: ['courtAvailability', clubId, date],
    queryFn: () =>
      apiGet<CourtAvailabilityEntry[]>(`/clubs/${clubId}/courts/availability?date=${date}`),
    enabled: !!clubId && !!date,
  });
}
